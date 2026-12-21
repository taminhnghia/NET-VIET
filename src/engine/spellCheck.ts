import type { SpellIssue } from '../types/ime';
import { stripVietnameseDiacritics } from './charsets';

// Map every Vietnamese accented vowel to [baseVowelWithoutTone, toneIndex (0:ngang, 1:sắc, 2:huyền, 3:hỏi, 4:ngã, 5:nặng)]
const VOWEL_TONE_GROUPS: string[] = [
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

const CHAR_TO_UNTOLD = new Map<string, { base: string; tone: number }>();
for (const group of VOWEL_TONE_GROUPS) {
  const base = group[0];
  for (let tone = 0; tone < group.length; tone++) {
    CHAR_TO_UNTOLD.set(group[tone], { base, tone });
  }
}

// Valid Vietnamese initial consonants (ordered longest first for greedy match)
const VALID_ONSETS = [
  'ngh',
  'ch', 'gh', 'gi', 'kh', 'ng', 'nh', 'ph', 'qu', 'th', 'tr',
  'b', 'c', 'd', 'đ', 'g', 'h', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'x',
];

// Comprehensive set of legal Vietnamese rhymes (vần không dấu thanh)
const VALID_RHYMES = new Set<string>([
  // a
  'a', 'ac', 'ach', 'ai', 'am', 'an', 'ang', 'anh', 'ao', 'ap', 'at', 'au', 'ay',
  // ă
  'ăc', 'ăm', 'ăn', 'ăng', 'ăp', 'ăt',
  // â
  'âc', 'âm', 'ân', 'âng', 'âp', 'ât', 'âu', 'ây',
  // e
  'e', 'ec', 'em', 'en', 'eng', 'eo', 'ep', 'et',
  // ê
  'ê', 'êch', 'êm', 'ên', 'ênh', 'êp', 'êt', 'êu',
  // i
  'i', 'ia', 'ich', 'iêc', 'iêm', 'iên', 'iêng', 'iêp', 'iêt', 'iêu', 'im', 'in', 'inh', 'ip', 'it', 'iu',
  // o
  'o', 'oa', 'oac', 'oach', 'oai', 'oam', 'oan', 'oang', 'oanh', 'oao', 'oap', 'oat', 'oay',
  'oăc', 'oăm', 'oăn', 'oăng', 'oăt',
  'oc', 'oe', 'oen', 'oeo', 'oet', 'oi', 'om', 'on', 'ong', 'ooc', 'oong', 'op', 'ot',
  // ô
  'ô', 'ôc', 'ôi', 'ôm', 'ôn', 'ông', 'ôp', 'ôt',
  // ơ
  'ơ', 'ơi', 'ơm', 'ơn', 'ơp', 'ơt',
  // u
  'u', 'ua', 'uai', 'uan', 'uang', 'uat', 'uay',
  'uăc', 'uăn', 'uăng', 'uăt',
  'uâc', 'uân', 'uâng', 'uât', 'uây',
  'uc', 'uê', 'uêch', 'uên', 'uênh', 'uêt', 'uêu',
  'ui', 'um', 'un', 'ung',
  'uôc', 'uôi', 'uôm', 'uôn', 'uông', 'uôt',
  'uơ', 'up', 'ut',
  'uy', 'uya', 'uych', 'uyên', 'uyêt', 'uyn', 'uynh', 'uyp', 'uyt', 'uyu',
  // ư
  'ư', 'ưa', 'ưc', 'ươi', 'ươc', 'ươm', 'ươn', 'ương', 'ươp', 'ươt', 'ươu',
  'ưi', 'ưm', 'ưn', 'ưng', 'ưp', 'ưt', 'ưu',
  // y
  'y', 'yêm', 'yên', 'yêng', 'yêt', 'yêu',
]);

// Stop codas that can only take sắc (1) or nặng (5) tones
const STOP_CODAS = ['ch', 'c', 'p', 't'];

export interface SyllableValidation {
  valid: boolean;
  reason?: string;
}

export function validateVietnameseSyllable(rawWord: string): SyllableValidation {
  const word = rawWord.normalize('NFC').toLocaleLowerCase('vi-VN');
  if (!word) return { valid: true };

  // Pure numbers or symbols are not spelling errors
  if (/^[0-9]+$/.test(word)) return { valid: true };

  // Contains non-Vietnamese letters f, j, w, z
  if (/[fjwz]/.test(word)) {
    return { valid: false, reason: 'Chứa ký tự không thuộc bảng chữ cái tiếng Việt (f, j, w, z)' };
  }

  // Must contain only Vietnamese letters
  if (!/^[a-zàáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]+$/.test(word)) {
    return { valid: true };
  }

  // Strip tones while recording tone count and tone index
  let toneCount = 0;
  let detectedTone = 0;
  let toneless = '';

  for (const ch of word) {
    const info = CHAR_TO_UNTOLD.get(ch);
    if (info) {
      toneless += info.base;
      if (info.tone !== 0) {
        toneCount++;
        detectedTone = info.tone;
      }
    } else {
      toneless += ch;
    }
  }

  if (toneCount > 1) {
    return { valid: false, reason: 'Một âm tiết chỉ được mang tối đa một dấu thanh' };
  }

  // Handle onset extraction with special cases for 'gi' and 'qu'
  let onset = '';
  let rhyme = toneless;

  if (toneless.startsWith('gi')) {
    const afterGi = toneless.slice(2);
    if (afterGi.length > 0 && /^[aăâeêioôơuưy]/.test(afterGi)) {
      onset = 'gi';
      rhyme = afterGi;
    } else if (afterGi.length === 0 || /^[cmnpt]/.test(afterGi)) {
      // gì, gìn, gỉ, giết (already handled above because ê is vowel), gip...
      onset = 'g';
      rhyme = toneless.slice(1);
    }
  } else if (toneless.startsWith('qu')) {
    const afterQu = toneless.slice(2);
    if (afterQu.length > 0 && /^[aăâeêioôơuưy]/.test(afterQu)) {
      onset = 'qu';
      rhyme = afterQu;
    } else {
      return { valid: false, reason: 'Phụ âm đầu "qu" phải đi kèm nguyên âm phía sau' };
    }
  } else {
    for (const candidate of VALID_ONSETS) {
      if (toneless.startsWith(candidate)) {
        onset = candidate;
        rhyme = toneless.slice(candidate.length);
        break;
      }
    }
  }

  if (!rhyme) {
    return { valid: false, reason: 'Thiếu vần nguyên âm tiếng Việt' };
  }

  // Orthographic onset + vowel constraints
  const firstVowel = rhyme[0];
  if (onset === 'c' && ['i', 'e', 'ê', 'y'].includes(firstVowel)) {
    return { valid: false, reason: 'Trước e, ê, i cần dùng "k" thay vì "c"' };
  }
  if (onset === 'k' && !['i', 'e', 'ê', 'y'].includes(firstVowel)) {
    return { valid: false, reason: '"k" chỉ đứng trước e, ê, i, y' };
  }
  if ((onset === 'gh' || onset === 'ngh') && !['i', 'e', 'ê'].includes(firstVowel)) {
    return { valid: false, reason: `"${onset}" chỉ đứng trước e, ê, i` };
  }
  if ((onset === 'g' || onset === 'ng') && ['e', 'ê'].includes(firstVowel)) {
    return { valid: false, reason: `Trước e, ê cần dùng "${onset}h" thay vì "${onset}"` };
  }
  if (onset === 'g' && firstVowel === 'i' && rhyme !== 'i' && !/^i[mnptc]/.test(rhyme)) {
    return { valid: false, reason: 'Tổ hợp phụ âm đầu không hợp lệ' };
  }

  // Special valid loanword / common exception: 'giêng' (tháng giêng -> gi + êng)
  const effectiveRhyme = onset === 'gi' && rhyme === 'êng' ? 'iêng' : rhyme;

  if (!VALID_RHYMES.has(effectiveRhyme)) {
    return { valid: false, reason: `Vần "${rhyme}" không tồn tại trong tiếng Việt` };
  }

  // Tone restrictions for stop codas (c, ch, p, t) -> only sắc (1) or nặng (5)
  const hasStopCoda = STOP_CODAS.some((coda) => effectiveRhyme.endsWith(coda));
  if (hasStopCoda && detectedTone !== 1 && detectedTone !== 5) {
    return {
      valid: false,
      reason: 'Âm tiết kết thúc bằng c, ch, p, t chỉ nhận dấu sắc hoặc nặng',
    };
  }

  return { valid: true };
}

export function isValidVietnameseSyllable(word: string): boolean {
  return validateVietnameseSyllable(word).valid;
}

// Common English/tech whitelist so spell checker doesn't aggressively flag everyday borrowed terms
const COMMON_LOANWORDS = new Set([
  'unicode', 'telex', 'vni', 'viqr', 'tcvn', 'windows', 'unikey', 'vietkey', 'email',
  'excel', 'word', 'pdf', 'http', 'https', 'wifi', 'web', 'app', 'chat', 'ok', 'file',
  'copy', 'paste', 'ctrl', 'shift', 'alt', 'tab', 'enter', 'space', 'laptop', 'pc',
  'internet', 'online', 'offline', 'video', 'audio', 'design', 'code', 'software',
  'system', 'google', 'zalo', 'facebook', 'youtube', 'iphone', 'android', 'macos',
  'linux', 'office', 'gmail', 'zoom', 'meet', 'drive', 'cloud', 'server', 'data',
  'admin', 'user', 'login', 'menu', 'font', 'macro', 'shift', 'caps', 'lock', 'usb',
]);

// Generate practical spelling corrections for common mistakes
function buildSuggestions(word: string): string[] {
  const lower = word.toLocaleLowerCase('vi-VN');
  const suggestions: string[] = [];

  // 1. Orthographic onset fixes (c->k, k->c, g->gh, ng->ngh, gh->g, ngh->ng)
  if (/^c[eêi]/.test(lower)) suggestions.push('k' + lower.slice(1));
  if (/^k[^eêiy]/.test(lower)) suggestions.push('c' + lower.slice(1));
  if (/^g[eê]/.test(lower)) suggestions.push('gh' + lower.slice(1));
  if (/^ng[eê]/.test(lower)) suggestions.push('ngh' + lower.slice(2));
  if (/^gh[^eêi]/.test(lower)) suggestions.push('g' + lower.slice(2));
  if (/^ngh[^eêi]/.test(lower)) suggestions.push('ng' + lower.slice(3));

  // 2. Stop-coda wrong tone fix -> propose sắc and nặng variants
  const stripped = stripVietnameseDiacritics(lower);
  if (/(ch|c|p|t)$/.test(stripped)) {
    const withSac = applyQuickTone(lower, 1);
    const withNang = applyQuickTone(lower, 5);
    if (withSac && isValidVietnameseSyllable(withSac) && withSac !== lower) {
      suggestions.push(withSac);
    }
    if (withNang && isValidVietnameseSyllable(withNang) && withNang !== lower) {
      suggestions.push(withNang);
    }
  }

  // 3. Remove stray f/j/w/z
  if (/[fjwz]/.test(lower)) {
    const cleaned = lower.replace(/[fjwz]/g, '');
    if (cleaned && isValidVietnameseSyllable(cleaned)) {
      suggestions.push(cleaned);
    }
  }

  // Match original capitalization
  const isCapitalized = word[0] === word[0].toLocaleUpperCase('vi-VN') && word[0] !== word[0].toLocaleLowerCase('vi-VN');
  const isAllUpper = word === word.toLocaleUpperCase('vi-VN') && word !== word.toLocaleLowerCase('vi-VN');

  return Array.from(new Set(suggestions)).map((s) => {
    if (isAllUpper) return s.toLocaleUpperCase('vi-VN');
    if (isCapitalized) return s[0].toLocaleUpperCase('vi-VN') + s.slice(1);
    return s;
  }).slice(0, 3);
}

function applyQuickTone(word: string, targetTone: number): string | null {
  const chars = [...word];
  for (let i = chars.length - 1; i >= 0; i--) {
    const info = CHAR_TO_UNTOLD.get(chars[i]);
    if (info) {
      const group = VOWEL_TONE_GROUPS.find((g) => g[0] === info.base);
      if (group) {
        chars[i] = group[targetTone];
        return chars.join('');
      }
    }
  }
  return null;
}

export function analyzeTextSpelling(text: string): SpellIssue[] {
  const issues: SpellIssue[] = [];
  const tokenRegex = /[\p{L}]+/gu;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    const word = match[0];
    const lower = word.toLocaleLowerCase('vi-VN');

    // Skip single-letter abbreviations or known common loanwords / all-caps acronyms (e.g. TPHCM, VN, PDF)
    if (word.length <= 1) continue;
    if (COMMON_LOANWORDS.has(lower)) continue;
    if (word.length <= 5 && word === word.toLocaleUpperCase('vi-VN') && !/[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i.test(word)) {
      continue;
    }

    const check = validateVietnameseSyllable(word);
    if (!check.valid) {
      issues.push({
        word,
        start: match.index,
        end: match.index + word.length,
        reason: check.reason || 'Âm tiết tiếng Việt không hợp lệ',
        suggestions: buildSuggestions(word),
      });
    }
  }

  return issues;
}
