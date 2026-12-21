import type { ImeSettings, MacroEntry } from '../types/ime';
import { isValidVietnameseSyllable } from './spellCheck';
import { AUTO_ACCENT_SHORTHAND } from '../data/defaults';

// Vowel matrix: 12 base vowels x 6 tones [0:ngang, 1:sắc, 2:huyền, 3:hỏi, 4:ngã, 5:nặng]
const LOWER_ROWS = [
  'aáàảãạ',
  'ăắằẳẵặ',
  'âấầẩẫậ',
  'eéèẻẽẹ',
  'êếềểễệ',
  'iíìỉĩị',
  'oóòỏõọ',
  'ôốồổỗộ',
  'ơớờởỡợ',
  'uúùủũụ',
  'ưứừửữự',
  'yýỳỷỹỵ',
];

const UPPER_ROWS = LOWER_ROWS.map((row) => row.toLocaleUpperCase('vi-VN'));

interface VowelInfo {
  base: string; // one of a, ă, â, e, ê, i, o, ô, ơ, u, ư, y
  plain: string; // one of a, e, i, o, u, y
  tone: number; // 0..5
  upper: boolean;
}

const VOWEL_MAP = new Map<string, VowelInfo>();
const BASE_TO_ROW_LOWER = new Map<string, string>();
const BASE_TO_ROW_UPPER = new Map<string, string>();

const PLAIN_FOR_BASE: Record<string, string> = {
  a: 'a', ă: 'a', â: 'a',
  e: 'e', ê: 'e',
  i: 'i',
  o: 'o', ô: 'o', ơ: 'o',
  u: 'u', ư: 'u',
  y: 'y',
};

LOWER_ROWS.forEach((row, idx) => {
  const base = row[0];
  const upperRow = UPPER_ROWS[idx];
  BASE_TO_ROW_LOWER.set(base, row);
  BASE_TO_ROW_UPPER.set(base, upperRow);
  for (let tone = 0; tone < 6; tone++) {
    VOWEL_MAP.set(row[tone], { base, plain: PLAIN_FOR_BASE[base], tone, upper: false });
    VOWEL_MAP.set(upperRow[tone], { base, plain: PLAIN_FOR_BASE[base], tone, upper: true });
  }
});

function makeVowel(base: string, tone: number, upper: boolean): string {
  const row = upper ? BASE_TO_ROW_UPPER.get(base) : BASE_TO_ROW_LOWER.get(base);
  return row ? row[tone] : base;
}

function isVowelChar(ch: string): boolean {
  return VOWEL_MAP.has(ch);
}

// Find vowel indices that belong to the syllable nucleus (excluding 'u' in 'qu' and 'i' in 'gi' when followed by vowel)
function getNucleusVowelIndices(chars: string[]): { indices: number[]; hasCoda: boolean } {
  const lower = chars.map((c) => c.toLocaleLowerCase('vi-VN'));
  const allVowelIndices: number[] = [];

  for (let i = 0; i < chars.length; i++) {
    if (isVowelChar(chars[i])) {
      allVowelIndices.push(i);
    }
  }

  if (allVowelIndices.length === 0) {
    return { indices: [], hasCoda: false };
  }

  let startSlice = 0;
  // Special onset: 'qu' + another vowel -> 'u' is part of onset
  if (
    allVowelIndices.length >= 2 &&
    allVowelIndices[0] >= 1 &&
    lower[allVowelIndices[0] - 1] === 'q' &&
    VOWEL_MAP.get(chars[allVowelIndices[0]])?.plain === 'u'
  ) {
    startSlice = 1;
  }
  // Special onset: 'gi' + another vowel -> 'i' is part of onset
  else if (
    allVowelIndices.length >= 2 &&
    allVowelIndices[0] >= 1 &&
    lower[allVowelIndices[0] - 1] === 'g' &&
    VOWEL_MAP.get(chars[allVowelIndices[0]])?.plain === 'i' &&
    (allVowelIndices[0] === 1 || !isVowelChar(chars[allVowelIndices[0] - 2]))
  ) {
    startSlice = 1;
  }

  const nucleus = allVowelIndices.slice(startSlice);
  const lastVowelIdx = nucleus[nucleus.length - 1];
  const hasCoda = lastVowelIdx < chars.length - 1;

  return { indices: nucleus, hasCoda };
}

// Choose exact vowel index for placing a Vietnamese tone mark
function chooseToneTargetIndex(chars: string[], modernToneRule: boolean): number {
  const { indices, hasCoda } = getNucleusVowelIndices(chars);
  if (indices.length === 0) return -1;
  if (indices.length === 1) return indices[0];

  const bases = indices.map((idx) => VOWEL_MAP.get(chars[idx])!.base);

  // 1. Compound 'ươ' -> always on 'ơ'
  for (let i = 0; i < bases.length - 1; i++) {
    if (bases[i] === 'ư' && bases[i + 1] === 'ơ') {
      return indices[i + 1];
    }
  }

  // 2. Modified vowels (ê, ơ, ô, â, ă, ư) take priority
  for (let i = 0; i < bases.length; i++) {
    if (['ê', 'ơ', 'ô', 'â', 'ă'].includes(bases[i])) {
      return indices[i];
    }
  }

  // 3. Three vowels -> middle vowel (e.g. oai, oay, iêu, yêu, uôi, uyê, oeo, uya)
  if (indices.length >= 3) {
    return indices[1];
  }

  // 4. Two unmodified vowels
  const pair = bases[0] + bases[1];
  if (hasCoda) {
    // With final consonant (e.g. toán, hoàn, huỳnh, quyền, tiền) -> 2nd vowel
    return indices[1];
  }

  // Open two-vowel clusters: oa, oe, uy obey modernToneRule (oà/uý vs òa/úy)
  if (pair === 'oa' || pair === 'oe' || pair === 'uy') {
    return modernToneRule ? indices[1] : indices[0];
  }

  // All other open diphthongs (ai, ao, au, ay, eo, ia, iu, oi, ua, ui, ưu) -> 1st vowel
  return indices[0];
}

// Re-normalize tone placement whenever vowels change (e.g., typing 'hóa' then 'n' -> 'hoán', or 'hòa' + 'n' -> 'hoàn')
function repositionExistingTone(chars: string[], modernToneRule: boolean): string[] {
  let existingTone = 0;
  let existingIdx = -1;

  for (let i = 0; i < chars.length; i++) {
    const info = VOWEL_MAP.get(chars[i]);
    if (info && info.tone !== 0) {
      existingTone = info.tone;
      existingIdx = i;
      break;
    }
  }

  if (existingTone === 0 || existingIdx === -1) return chars;

  const targetIdx = chooseToneTargetIndex(chars, modernToneRule);
  if (targetIdx === -1 || targetIdx === existingIdx) return chars;

  const next = [...chars];
  const oldInfo = VOWEL_MAP.get(next[existingIdx])!;
  const newInfo = VOWEL_MAP.get(next[targetIdx])!;
  next[existingIdx] = makeVowel(oldInfo.base, 0, oldInfo.upper);
  next[targetIdx] = makeVowel(newInfo.base, existingTone, newInfo.upper);
  return next;
}

function applyTone(
  word: string,
  tone: number, // 1..5, or 0 for remove tone (z / 0)
  keyChar: string,
  settings: ImeSettings
): { nextWord: string; transformed: boolean; undone: boolean } {
  const chars = [...word];
  const targetIdx = chooseToneTargetIndex(chars, settings.modernToneRule);

  if (targetIdx === -1) {
    return { nextWord: word + keyChar, transformed: false, undone: false };
  }

  // Find current tone anywhere in word
  let currentToneIdx = -1;
  let currentTone = 0;
  for (let i = 0; i < chars.length; i++) {
    const info = VOWEL_MAP.get(chars[i]);
    if (info && info.tone !== 0) {
      currentToneIdx = i;
      currentTone = info.tone;
      break;
    }
  }

  // If freeToneMarking is OFF, require tone key immediately after vowel/coda end (still allow normal end-of-word)
  if (!settings.freeToneMarking) {
    const { indices } = getNucleusVowelIndices(chars);
    const lastV = indices[indices.length - 1];
    // Allow if no consonants after vowel or single valid coda
    if (chars.length - 1 - lastV > 2) {
      return { nextWord: word + keyChar, transformed: false, undone: false };
    }
  }

  // Remove tone (z / 0)
  if (tone === 0) {
    if (currentTone === 0) {
      return { nextWord: word + keyChar, transformed: false, undone: false };
    }
    const oldInfo = VOWEL_MAP.get(chars[currentToneIdx])!;
    chars[currentToneIdx] = makeVowel(oldInfo.base, 0, oldInfo.upper);
    return { nextWord: chars.join(''), transformed: true, undone: false };
  }

  // Double-tap undo: pressing the exact same tone key again removes tone and appends the raw key!
  if (currentTone === tone && currentToneIdx !== -1) {
    const oldInfo = VOWEL_MAP.get(chars[currentToneIdx])!;
    chars[currentToneIdx] = makeVowel(oldInfo.base, 0, oldInfo.upper);
    return { nextWord: chars.join('') + keyChar, transformed: false, undone: true };
  }

  // Clear old tone if on a different vowel
  if (currentToneIdx !== -1) {
    const oldInfo = VOWEL_MAP.get(chars[currentToneIdx])!;
    chars[currentToneIdx] = makeVowel(oldInfo.base, 0, oldInfo.upper);
  }

  const targetInfo = VOWEL_MAP.get(chars[targetIdx])!;
  chars[targetIdx] = makeVowel(targetInfo.base, tone, targetInfo.upper);

  return { nextWord: chars.join(''), transformed: true, undone: false };
}

function applyCircumflex(
  word: string,
  targetPlain: 'a' | 'e' | 'o' | 'any',
  keyChar: string,
  settings: ImeSettings
): { nextWord: string; transformed: boolean; undone: boolean } {
  const chars = [...word];
  const circumflexMap: Record<string, string> = { a: 'â', e: 'ê', o: 'ô' };
  const revertMap: Record<string, string> = { â: 'a', ê: 'e', ô: 'o' };

  for (let i = chars.length - 1; i >= 0; i--) {
    const info = VOWEL_MAP.get(chars[i]);
    if (!info) continue;
    if (targetPlain !== 'any' && info.plain !== targetPlain) continue;

    // Double-tap undo (e.g., â + a -> aa)
    if (revertMap[info.base]) {
      chars[i] = makeVowel(revertMap[info.base], info.tone, info.upper);
      return {
        nextWord: repositionExistingTone(chars, settings.modernToneRule).join('') + keyChar,
        transformed: false,
        undone: true,
      };
    }

    if (circumflexMap[info.plain]) {
      chars[i] = makeVowel(circumflexMap[info.plain], info.tone, info.upper);
      return {
        nextWord: repositionExistingTone(chars, settings.modernToneRule).join(''),
        transformed: true,
        undone: false,
      };
    }
  }

  return { nextWord: word + keyChar, transformed: false, undone: false };
}

function applyStrokeD(
  word: string,
  keyChar: string,
  freeTone: boolean
): { nextWord: string; transformed: boolean; undone: boolean } {
  const chars = [...word];
  const searchLimit = freeTone ? 0 : Math.max(0, chars.length - 1);

  for (let i = chars.length - 1; i >= searchLimit; i--) {
    const ch = chars[i];
    if (ch === 'd' || ch === 'D') {
      chars[i] = ch === 'D' ? 'Đ' : 'đ';
      return { nextWord: chars.join(''), transformed: true, undone: false };
    }
    if (ch === 'đ' || ch === 'Đ') {
      chars[i] = ch === 'Đ' ? 'D' : 'd';
      return { nextWord: chars.join('') + keyChar, transformed: false, undone: true };
    }
  }

  return { nextWord: word + keyChar, transformed: false, undone: false };
}

function applyHornOrBreve(
  word: string,
  mode: 'telex-w' | 'vni-7' | 'vni-8' | 'viqr-plus' | 'viqr-paren',
  keyChar: string,
  settings: ImeSettings
): { nextWord: string; transformed: boolean; undone: boolean } {
  const chars = [...word];

  // Breve only (VNI '8' or VIQR '(' -> a -> ă)
  if (mode === 'vni-8' || mode === 'viqr-paren') {
    for (let i = chars.length - 1; i >= 0; i--) {
      const info = VOWEL_MAP.get(chars[i]);
      if (!info || info.plain !== 'a') continue;
      if (info.base === 'ă') {
        chars[i] = makeVowel('a', info.tone, info.upper);
        return {
          nextWord: repositionExistingTone(chars, settings.modernToneRule).join('') + keyChar,
          transformed: false,
          undone: true,
        };
      }
      chars[i] = makeVowel('ă', info.tone, info.upper);
      return {
        nextWord: repositionExistingTone(chars, settings.modernToneRule).join(''),
        transformed: true,
        undone: false,
      };
    }
    return { nextWord: word + keyChar, transformed: false, undone: false };
  }

  // Check compound 'uo' -> 'ươ' (e.g. duocw -> đươc, nguoiw -> ngươi, thuongw -> thương, uow -> ươ)
  // Exclude 'quo' (where 'u' belongs to onset 'qu' -> quơ)
  for (let i = chars.length - 2; i >= 0; i--) {
    const info1 = VOWEL_MAP.get(chars[i]);
    const info2 = VOWEL_MAP.get(chars[i + 1]);
    if (!info1 || !info2) continue;

    const precededByQ = i > 0 && chars[i - 1].toLocaleLowerCase('vi-VN') === 'q';
    if (info1.plain === 'u' && info2.plain === 'o' && !precededByQ) {
      // Undo ươ + w -> uow
      if (info1.base === 'ư' && info2.base === 'ơ') {
        chars[i] = makeVowel('u', info1.tone, info1.upper);
        chars[i + 1] = makeVowel('o', info2.tone, info2.upper);
        return {
          nextWord: repositionExistingTone(chars, settings.modernToneRule).join('') + keyChar,
          transformed: false,
          undone: true,
        };
      }
      chars[i] = makeVowel('ư', info1.tone, info1.upper);
      chars[i + 1] = makeVowel('ơ', info2.tone, info2.upper);
      return {
        nextWord: repositionExistingTone(chars, settings.modernToneRule).join(''),
        transformed: true,
        undone: false,
      };
    }
  }

  // Single vowel horn / breve (o -> ơ, u -> ư, and for telex-w also a -> ă)
  for (let i = chars.length - 1; i >= 0; i--) {
    const info = VOWEL_MAP.get(chars[i]);
    if (!info) continue;

    // Skip 'u' in 'qu' when followed by another vowel
    if (
      info.plain === 'u' &&
      i > 0 &&
      chars[i - 1].toLocaleLowerCase('vi-VN') === 'q' &&
      i + 1 < chars.length &&
      isVowelChar(chars[i + 1])
    ) {
      continue;
    }

    if (info.plain === 'o') {
      if (info.base === 'ơ') {
        chars[i] = makeVowel('o', info.tone, info.upper);
        return {
          nextWord: repositionExistingTone(chars, settings.modernToneRule).join('') + keyChar,
          transformed: false,
          undone: true,
        };
      }
      chars[i] = makeVowel('ơ', info.tone, info.upper);
      return {
        nextWord: repositionExistingTone(chars, settings.modernToneRule).join(''),
        transformed: true,
        undone: false,
      };
    }

    if (info.plain === 'u') {
      if (info.base === 'ư') {
        chars[i] = makeVowel('u', info.tone, info.upper);
        return {
          nextWord: repositionExistingTone(chars, settings.modernToneRule).join('') + keyChar,
          transformed: false,
          undone: true,
        };
      }
      chars[i] = makeVowel('ư', info.tone, info.upper);
      return {
        nextWord: repositionExistingTone(chars, settings.modernToneRule).join(''),
        transformed: true,
        undone: false,
      };
    }

    if (mode === 'telex-w' && info.plain === 'a') {
      if (info.base === 'ă') {
        chars[i] = makeVowel('a', info.tone, info.upper);
        return {
          nextWord: repositionExistingTone(chars, settings.modernToneRule).join('') + keyChar,
          transformed: false,
          undone: true,
        };
      }
      chars[i] = makeVowel('ă', info.tone, info.upper);
      return {
        nextWord: repositionExistingTone(chars, settings.modernToneRule).join(''),
        transformed: true,
        undone: false,
      };
    }
  }

  // Standalone 'w' in full Telex -> 'ư' (or 'Ư'), and undo 'ư' + 'w' -> 'w' handled above
  if (mode === 'telex-w' && settings.inputMethod === 'Telex') {
    const isUpper = keyChar === 'W';
    const nextChar = isUpper ? 'Ư' : 'ư';
    return { nextWord: word + nextChar, transformed: true, undone: false };
  }

  return { nextWord: word + keyChar, transformed: false, undone: false };
}

export interface KeystrokeResult {
  word: string;
  transformed: boolean;
}

export function processImeKeystroke(
  currentWord: string,
  key: string,
  settings: ImeSettings
): KeystrokeResult {
  if (!settings.vietnameseMode || key.length !== 1) {
    return { word: currentWord + key, transformed: false };
  }

  const lowerKey = key.toLocaleLowerCase('vi-VN');
  const method = settings.inputMethod;

  // TELEX & SIMPLE TELEX
  if (method === 'Telex' || method === 'SimpleTelex') {
    const telexTones: Record<string, number> = { s: 1, f: 2, r: 3, x: 4, j: 5, z: 0 };
    if (lowerKey in telexTones && currentWord.length > 0) {
      const res = applyTone(currentWord, telexTones[lowerKey], key, settings);
      return { word: res.nextWord, transformed: res.transformed };
    }

    if (lowerKey === 'a' || lowerKey === 'e' || lowerKey === 'o') {
      // Only trigger circumflex if matching vowel already exists in currentWord
      const hasMatchingVowel = [...currentWord].some((ch) => VOWEL_MAP.get(ch)?.plain === lowerKey);
      if (hasMatchingVowel) {
        const res = applyCircumflex(currentWord, lowerKey as 'a' | 'e' | 'o', key, settings);
        return { word: res.nextWord, transformed: res.transformed };
      }
    }

    if (lowerKey === 'd' && currentWord.length > 0) {
      const hasD = /[dđ]/i.test(currentWord);
      if (hasD) {
        const res = applyStrokeD(currentWord, key, settings.freeToneMarking);
        return { word: res.nextWord, transformed: res.transformed };
      }
    }

    if (lowerKey === 'w') {
      const res = applyHornOrBreve(currentWord, 'telex-w', key, settings);
      return { word: res.nextWord, transformed: res.transformed };
    }

    // Handle '[' -> ơ and ']' -> ư in classic Telex
    if (method === 'Telex' && (key === '[' || key === ']')) {
      return { word: currentWord + (key === '[' ? 'ơ' : 'ư'), transformed: true };
    }
  }

  // VNI
  if (method === 'VNI') {
    const vniTones: Record<string, number> = { '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '0': 0 };
    if (key in vniTones && currentWord.length > 0) {
      const res = applyTone(currentWord, vniTones[key], key, settings);
      return { word: res.nextWord, transformed: res.transformed };
    }
    if (key === '6' && currentWord.length > 0) {
      const res = applyCircumflex(currentWord, 'any', key, settings);
      return { word: res.nextWord, transformed: res.transformed };
    }
    if (key === '7' && currentWord.length > 0) {
      const res = applyHornOrBreve(currentWord, 'vni-7', key, settings);
      return { word: res.nextWord, transformed: res.transformed };
    }
    if (key === '8' && currentWord.length > 0) {
      const res = applyHornOrBreve(currentWord, 'vni-8', key, settings);
      return { word: res.nextWord, transformed: res.transformed };
    }
    if (key === '9' && currentWord.length > 0) {
      const res = applyStrokeD(currentWord, key, settings.freeToneMarking);
      return { word: res.nextWord, transformed: res.transformed };
    }
  }

  // VIQR
  if (method === 'VIQR') {
    const viqrTones: Record<string, number> = { "'": 1, '`': 2, '?': 3, '~': 4, '.': 5 };
    if (key in viqrTones && currentWord.length > 0) {
      const res = applyTone(currentWord, viqrTones[key], key, settings);
      return { word: res.nextWord, transformed: res.transformed };
    }
    if (key === '^' && currentWord.length > 0) {
      const res = applyCircumflex(currentWord, 'any', key, settings);
      return { word: res.nextWord, transformed: res.transformed };
    }
    if ((key === '+' || key === '*') && currentWord.length > 0) {
      const res = applyHornOrBreve(currentWord, 'viqr-plus', key, settings);
      return { word: res.nextWord, transformed: res.transformed };
    }
    if (key === '(' && currentWord.length > 0) {
      const res = applyHornOrBreve(currentWord, 'viqr-paren', key, settings);
      return { word: res.nextWord, transformed: res.transformed };
    }
    if (lowerKey === 'd' && /[dđ]/i.test(currentWord)) {
      const res = applyStrokeD(currentWord, key, settings.freeToneMarking);
      return { word: res.nextWord, transformed: res.transformed };
    }
  }

  // Normal character append -> also auto-complete 'ưo' + coda/glide into 'ươ' (e.g. dduwocj -> được, nguwoif -> người)
  const appended = [...(currentWord + key)];
  if (appended.length >= 3) {
    const lastLower = key.toLocaleLowerCase('vi-VN');
    if (['c', 'm', 'n', 'p', 't', 'i', 'u'].includes(lastLower)) {
      const prev1 = VOWEL_MAP.get(appended[appended.length - 3]);
      const prev2 = VOWEL_MAP.get(appended[appended.length - 2]);
      if (prev1 && prev2 && prev1.base === 'ư' && prev2.base === 'o') {
        appended[appended.length - 2] = makeVowel('ơ', prev2.tone, prev2.upper);
      }
    }
  }
  const repositioned = repositionExistingTone(appended, settings.modernToneRule).join('');
  return {
    word: repositioned,
    transformed: repositioned !== currentWord + key,
  };
}

function matchReplacementCase(originalToken: string, replacement: string): string {
  if (!originalToken) return replacement;
  const isAllUpper =
    originalToken.length > 1 &&
    originalToken === originalToken.toLocaleUpperCase('vi-VN') &&
    originalToken !== originalToken.toLocaleLowerCase('vi-VN');
  if (isAllUpper) {
    return replacement.toLocaleUpperCase('vi-VN');
  }
  const isCapitalized =
    originalToken[0] === originalToken[0].toLocaleUpperCase('vi-VN') &&
    originalToken[0] !== originalToken[0].toLocaleLowerCase('vi-VN');
  if (isCapitalized && replacement.length > 0) {
    // Preserve proper nouns if replacement already starts with uppercase
    return replacement[0].toLocaleUpperCase('vi-VN') + replacement.slice(1);
  }
  return replacement;
}

export interface WordFinalizeResult {
  finalWord: string;
  action: 'none' | 'macro' | 'auto-accent' | 'restore';
  from?: string;
}

export function finalizeWordOnBoundary(
  currentWord: string,
  rawBuffer: string,
  settings: ImeSettings,
  macros: MacroEntry[]
): WordFinalizeResult {
  if (!currentWord) return { finalWord: '', action: 'none' };

  const allowMacro =
    settings.enableMacros && (settings.vietnameseMode || settings.enableMacrosInEnglish);

  // 1. Check user Macro Table first (match against currentWord OR rawBuffer, case-insensitive)
  if (allowMacro) {
    const lowerWord = currentWord.toLocaleLowerCase('vi-VN');
    const lowerRaw = rawBuffer.toLocaleLowerCase('vi-VN');

    const matchedMacro = macros.find(
      (m) =>
        m.enabled &&
        m.trigger.trim().length > 0 &&
        (m.trigger.toLocaleLowerCase('vi-VN') === lowerWord ||
          (rawBuffer.length > 0 && m.trigger.toLocaleLowerCase('vi-VN') === lowerRaw))
    );

    if (matchedMacro) {
      const sourceToken =
        matchedMacro.trigger.toLocaleLowerCase('vi-VN') === lowerRaw && rawBuffer
          ? rawBuffer
          : currentWord;
      return {
        finalWord: matchReplacementCase(sourceToken, matchedMacro.replacement),
        action: 'macro',
        from: sourceToken,
      };
    }
  }

  // 2. Auto-accent shorthand words (Tự động thêm dấu khi gõ tắt)
  if (settings.autoAccentShorthand && settings.vietnameseMode) {
    const lowerWord = currentWord.toLocaleLowerCase('vi-VN');
    const lowerRaw = rawBuffer.toLocaleLowerCase('vi-VN');

    const autoTarget =
      AUTO_ACCENT_SHORTHAND[lowerWord] ?? (lowerRaw ? AUTO_ACCENT_SHORTHAND[lowerRaw] : undefined);

    if (autoTarget && autoTarget.toLocaleLowerCase('vi-VN') !== lowerWord) {
      const sourceToken = AUTO_ACCENT_SHORTHAND[lowerRaw] ? rawBuffer : currentWord;
      return {
        finalWord: matchReplacementCase(sourceToken, autoTarget),
        action: 'auto-accent',
        from: sourceToken,
      };
    }
  }

  // 3. Auto-restore raw keys if spell check detects invalid Vietnamese syllable (e.g. software, windows, system)
  if (
    settings.vietnameseMode &&
    settings.spellCheck &&
    settings.autoRestoreWrongWord &&
    rawBuffer.length > 0 &&
    rawBuffer !== currentWord
  ) {
    if (!isValidVietnameseSyllable(currentWord)) {
      return {
        finalWord: rawBuffer,
        action: 'restore',
        from: currentWord,
      };
    }
  }

  return { finalWord: currentWord, action: 'none' };
}
