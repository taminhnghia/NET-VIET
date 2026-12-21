import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  Check,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Play,
  CornerDownLeft,
} from 'lucide-react';
import type {
  ImeFeedback,
  ImeSettings,
  MacroEntry,
  SpellIssue,
  WordMemoryEntry,
} from '../types/ime';
import { finalizeWordOnBoundary, processImeKeystroke } from '../engine/vietnameseIme';
import { analyzeTextSpelling } from '../engine/spellCheck';
import { CHARSET_OPTIONS, fromUnicode, stripVietnameseDiacritics } from '../engine/charsets';

interface TypingPadProps {
  text: string;
  onChangeText: (next: string) => void;
  settings: ImeSettings;
  macros: MacroEntry[];
  wordMemory: WordMemoryEntry[];
  onLearnPhrase: (phrase: string) => void;
  onEmitFeedback: (feedback: Omit<ImeFeedback, 'id'>) => void;
  latestFeedback: ImeFeedback | null;
}

const WORD_CHAR_REGEX =
  /[a-zA-Z0-9àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴĐ]/;

const BOUNDARY_KEYS = new Set([' ', 'Enter', '.', ',', '!', '?', ';', ':', ')', ']', '"', "'", '/']);

function extractWordBeforeCaret(text: string, caret: number): { start: number; word: string } {
  let start = caret;
  while (start > 0 && WORD_CHAR_REGEX.test(text[start - 1])) {
    start--;
  }
  return { start, word: text.slice(start, caret) };
}

function extractPreviousWordBefore(text: string, wordStart: number): string {
  const before = text.slice(0, wordStart).trimEnd();
  const match = before.match(/([\p{L}]+)$/u);
  return match ? match[1] : '';
}

export const TypingPad: React.FC<TypingPadProps> = ({
  text,
  onChangeText,
  settings,
  macros,
  wordMemory,
  onLearnPhrase,
  onEmitFeedback,
  latestFeedback,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const rawBufferRef = useRef<string>('');
  const lastWordStartRef = useRef<number>(-1);
  const [caretPos, setCaretPos] = useState<number>(text.length);
  const [copiedMain, setCopiedMain] = useState(false);
  const [copiedEncoded, setCopiedEncoded] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const simTimerRef = useRef<number | null>(null);

  const isVi = settings.vietnameseInterface;

  // Cleanup simulation timer on unmount
  useEffect(() => {
    return () => {
      if (simTimerRef.current) window.clearTimeout(simTimerRef.current);
    };
  }, []);

  // Current prefix at caret for frequent-word suggestions
  const currentPrefix = useMemo(() => {
    const safeCaret = Math.min(caretPos, text.length);
    const { word } = extractWordBeforeCaret(text, safeCaret);
    return word;
  }, [text, caretPos]);

  // Rank top 4 frequent-word completions
  const suggestions = useMemo(() => {
    if (!settings.rememberFrequentWords || currentPrefix.length < 2) return [];
    const lowerPrefix = currentPrefix.toLocaleLowerCase('vi-VN');
    const strippedPrefix = stripVietnameseDiacritics(lowerPrefix);

    return wordMemory
      .filter((entry) => {
        const lowerPhrase = entry.phrase.toLocaleLowerCase('vi-VN');
        if (lowerPhrase === lowerPrefix) return false;
        const strippedPhrase = stripVietnameseDiacritics(lowerPhrase);
        return lowerPhrase.startsWith(lowerPrefix) || strippedPhrase.startsWith(strippedPrefix);
      })
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        if (b.count !== a.count) return b.count - a.count;
        return b.lastUsed - a.lastUsed;
      })
      .slice(0, 4);
  }, [currentPrefix, settings.rememberFrequentWords, wordMemory]);

  // Live spell-check issues
  const spellIssues: SpellIssue[] = useMemo(() => {
    if (!settings.spellCheck) return [];
    return analyzeTextSpelling(text);
  }, [text, settings.spellCheck]);

  // Live word & char stats
  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    return { words, chars: text.length };
  }, [text]);

  // Live encoded output when non-Unicode charset is selected
  const encodedPreview = useMemo(() => {
    if (settings.charset === 'Unicode') return '';
    return fromUnicode(text, settings.charset);
  }, [text, settings.charset]);

  const charsetLabel =
    CHARSET_OPTIONS.find((c) => c.value === settings.charset)?.label ?? settings.charset;

  const setCaretAsync = (pos: number) => {
    setCaretPos(pos);
    window.requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(pos, pos);
      }
    });
  };

  const applySuggestion = (phrase: string) => {
    const el = textareaRef.current;
    const selStart = el ? el.selectionStart : caretPos;
    const selEnd = el ? el.selectionEnd : caretPos;
    const { start } = extractWordBeforeCaret(text, selStart);

    // Match initial uppercase if user capitalized prefix
    let formatted = phrase;
    if (
      currentPrefix.length > 0 &&
      currentPrefix[0] === currentPrefix[0].toLocaleUpperCase('vi-VN') &&
      currentPrefix[0] !== currentPrefix[0].toLocaleLowerCase('vi-VN')
    ) {
      formatted = phrase[0].toLocaleUpperCase('vi-VN') + phrase.slice(1);
    }

    const nextText = text.slice(0, start) + formatted + ' ' + text.slice(selEnd);
    const nextCaret = start + formatted.length + 1;

    rawBufferRef.current = '';
    lastWordStartRef.current = -1;
    onChangeText(nextText);
    onLearnPhrase(phrase);
    setCaretAsync(nextCaret);
  };

  const applySpellFix = (issue: SpellIssue, replacement: string) => {
    const nextText = text.slice(0, issue.start) + replacement + text.slice(issue.end);
    onChangeText(nextText);
    if (settings.showFeedbackToast) {
      onEmitFeedback({
        kind: 'info',
        message: isVi
          ? `Đã sửa chính tả: ${issue.word} → ${replacement}`
          : `Fixed spelling: ${issue.word} → ${replacement}`,
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.nativeEvent.isComposing) return;

    const el = e.currentTarget;
    const selStart = el.selectionStart;
    const selEnd = el.selectionEnd;

    // Tab accepts top frequent-word suggestion
    if (e.key === 'Tab' && suggestions.length > 0) {
      e.preventDefault();
      applySuggestion(suggestions[0].phrase);
      return;
    }

    // Backspace updates raw buffer cleanly
    if (e.key === 'Backspace') {
      if (selStart === selEnd && rawBufferRef.current.length > 0) {
        rawBufferRef.current = rawBufferRef.current.slice(0, -1);
      } else {
        rawBufferRef.current = '';
      }
      return;
    }

    // Navigation keys reset raw buffer
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'Escape'].includes(e.key)) {
      rawBufferRef.current = '';
      lastWordStartRef.current = -1;
      return;
    }

    // Word boundary -> finalize macros, auto-accent shorthand, auto-restore wrong word, and learn frequent word
    if (BOUNDARY_KEYS.has(e.key)) {
      // For VIQR, punctuation like ' ` ? ~ . are tone marks inside a word if vietnameseMode is on!
      if (
        settings.vietnameseMode &&
        settings.inputMethod === 'VIQR' &&
        ["'", '`', '?', '~', '.'].includes(e.key)
      ) {
        // Fall through to character processor below
      } else {
        const { start, word } = extractWordBeforeCaret(text, selStart);
        if (word.length > 0 && selStart === selEnd) {
          const rawBuf = lastWordStartRef.current === start ? rawBufferRef.current : '';
          const finalized = finalizeWordOnBoundary(word, rawBuf, settings, macros);
          const insertedBoundary = e.key === 'Enter' ? '\n' : e.key;

          if (finalized.action !== 'none' && finalized.finalWord !== word) {
            e.preventDefault();
            const nextText =
              text.slice(0, start) + finalized.finalWord + insertedBoundary + text.slice(selEnd);
            const nextCaret = start + finalized.finalWord.length + insertedBoundary.length;
            onChangeText(nextText);
            setCaretAsync(nextCaret);

            if (settings.showFeedbackToast) {
              if (finalized.action === 'macro') {
                onEmitFeedback({
                  kind: 'macro',
                  message: `${isVi ? 'Gõ tắt' : 'Macro'}: ${finalized.from} → ${finalized.finalWord}`,
                });
              } else if (finalized.action === 'auto-accent') {
                onEmitFeedback({
                  kind: 'auto-accent',
                  message: `${isVi ? 'Tự thêm dấu' : 'Auto-accent'}: ${finalized.from} → ${finalized.finalWord}`,
                });
              } else if (finalized.action === 'restore') {
                onEmitFeedback({
                  kind: 'restore',
                  message: `${isVi ? 'Khôi phục phím' : 'Restored'}: ${finalized.finalWord}`,
                });
              }
            }
          }

          // Learn single words (>=3 chars) & 2-word Vietnamese phrases into Word Memory
          if (settings.rememberFrequentWords) {
            const committedWord = finalized.finalWord.trim();
            if (committedWord.length >= 3 && /[\p{L}]/u.test(committedWord)) {
              onLearnPhrase(committedWord);
              const prevWord = extractPreviousWordBefore(text, start);
              if (prevWord.length >= 2 && committedWord.length >= 2 && !committedWord.includes(' ')) {
                onLearnPhrase(`${prevWord} ${committedWord}`);
              }
            }
          }
        }

        rawBufferRef.current = '';
        lastWordStartRef.current = -1;
        return;
      }
    }

    // Printable single character -> run through Vietnamese IME engine
    if (e.key.length === 1) {
      const isSpecialBracket =
        settings.vietnameseMode &&
        settings.inputMethod === 'Telex' &&
        (e.key === '[' || e.key === ']');
      const isViqrSymbol =
        settings.vietnameseMode &&
        settings.inputMethod === 'VIQR' &&
        ["'", '`', '?', '~', '.', '^', '+', '*', '('].includes(e.key);

      if (!WORD_CHAR_REGEX.test(e.key) && !isSpecialBracket && !isViqrSymbol) {
        rawBufferRef.current = '';
        lastWordStartRef.current = -1;
        return;
      }

      e.preventDefault();

      const beforeSel = text.slice(0, selStart);
      const afterSel = text.slice(selEnd);
      const { start, word } = extractWordBeforeCaret(beforeSel, selStart);

      if (lastWordStartRef.current !== start) {
        rawBufferRef.current = word;
        lastWordStartRef.current = start;
      }

      rawBufferRef.current += e.key;

      const result = processImeKeystroke(word, e.key, settings);
      const nextText = beforeSel.slice(0, start) + result.word + afterSel;
      const nextCaret = start + result.word.length;

      onChangeText(nextText);
      setCaretAsync(nextCaret);
    }
  };

  // Interactive demo keystroke playback so users can watch Telex/VNI/Shorthand/Restore live!
  const runDemoTyping = (rawSequence: string, label: string) => {
    if (simTimerRef.current) window.clearTimeout(simTimerRef.current);
    setIsSimulating(true);

    let workingText = text.length > 0 && !text.endsWith('\n') ? text + '\n' : text;
    onChangeText(workingText);

    const keys = [...rawSequence];
    let idx = 0;
    let simRawBuf = '';

    const step = () => {
      if (idx >= keys.length) {
        setIsSimulating(false);
        if (settings.showFeedbackToast) {
          onEmitFeedback({ kind: 'info', message: label });
        }
        return;
      }

      const key = keys[idx++];
      if (key === ' ') {
        const { start, word } = extractWordBeforeCaret(workingText, workingText.length);
        const finalized = finalizeWordOnBoundary(word, simRawBuf, settings, macros);
        workingText = workingText.slice(0, start) + finalized.finalWord + ' ';
        if (finalized.finalWord.length >= 3 && settings.rememberFrequentWords) {
          onLearnPhrase(finalized.finalWord);
        }
        simRawBuf = '';
      } else {
        const { start, word } = extractWordBeforeCaret(workingText, workingText.length);
        simRawBuf += key;
        const res = processImeKeystroke(word, key, settings);
        workingText = workingText.slice(0, start) + res.word;
      }

      onChangeText(workingText);
      setCaretPos(workingText.length);
      simTimerRef.current = window.setTimeout(step, 42);
    };

    simTimerRef.current = window.setTimeout(step, 50);
  };

  const handleCopy = async (content: string, which: 'main' | 'encoded') => {
    try {
      await navigator.clipboard.writeText(content);
      if (which === 'main') {
        setCopiedMain(true);
        window.setTimeout(() => setCopiedMain(false), 1600);
      } else {
        setCopiedEncoded(true);
        window.setTimeout(() => setCopiedEncoded(false), 1600);
      }
    } catch {
      // Fallback silent ignore
    }
  };

  const demoSequence =
    settings.inputMethod === 'VNI'
      ? 'Toi6 go4 tie6ng1 Vie6t5 ba8ng2 VNI, ko bi5 lo6i4 va2 software va6n4 giu74 nguye6n '
      : 'Tooi gox tieengs Vieetj bawngf Telex, ko bij looix vaf software vaaxn giuw nguyeen ';

  return (
    <div className="flex flex-col h-full">
      {/* Editor Sub-toolbar */}
      <div className="px-3.5 py-2 border-b border-slate-200/80 bg-[#FAFBFC] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <span className="font-semibold text-slate-900">
            {isVi ? 'Vùng gõ trực tiếp' : 'Live Typing Canvas'}
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="tabular-nums">
            {stats.words} {isVi ? 'từ' : 'words'}
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="tabular-nums">
            {stats.chars} {isVi ? 'ký tự' : 'chars'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={isSimulating}
            onClick={() =>
              runDemoTyping(
                demoSequence,
                isVi
                  ? `Đã mô phỏng gõ ${settings.inputMethod} + gõ tắt + khôi phục từ`
                  : `Simulated ${settings.inputMethod} + macro + auto-restore`
              )
            }
            className="h-7 px-2.5 rounded-lg text-xs font-medium text-[#0F766E] bg-teal-50/80 hover:bg-teal-100/80 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50"
          >
            <Play className="w-3 h-3 shrink-0" />
            <span>{isVi ? 'Gõ thử tự động' : 'Demo typing'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleCopy(text, 'main')}
            className="h-7 px-2.5 rounded-md text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            {copiedMain ? (
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            )}
            <span>{copiedMain ? (isVi ? 'Đã chép' : 'Copied') : isVi ? 'Sao chép' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onChangeText('');
              rawBufferRef.current = '';
              setCaretAsync(0);
            }}
            title={isVi ? 'Xóa nội dung' : 'Clear text'}
            className="h-7 px-2 rounded-md text-xs font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Inline Frequent-Word Suggestion Bar & Real-time Feedback Line */}
      <div className="min-h-[32px] px-3.5 py-1 border-b border-slate-100 bg-white flex flex-wrap items-center justify-between gap-2 text-xs">
        {suggestions.length > 0 ? (
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-medium text-slate-500 mr-1">
              {isVi ? 'Gợi ý (Tab):' : 'Suggest (Tab):'}
            </span>
            {suggestions.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => applySuggestion(item.phrase)}
                className={`px-2.5 py-0.5 rounded-md text-xs transition-colors flex items-center gap-1 cursor-pointer ${
                  idx === 0
                    ? 'bg-[#0F766E] text-white font-medium hover:bg-[#115E59]'
                    : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                }`}
              >
                <span>{item.phrase}</span>
                {idx === 0 && <CornerDownLeft className="w-3 h-3 opacity-80" />}
              </button>
            ))}
          </div>
        ) : (
          <div className="text-[11px] text-slate-500">
            {settings.vietnameseMode
              ? isVi
                ? `Đang bật gõ ${settings.inputMethod} · Thử gõ "ko", "dc", "vn", "camon" + Space`
                : `${settings.inputMethod} active · Try typing "ko", "dc", "vn", "camon" + Space`
              : isVi
              ? 'Đang ở chế độ Tiếng Anh (E) · Nhấn phím chuyển để bật Tiếng Việt'
              : 'English mode (E) · Press switch key to enable Vietnamese'}
          </div>
        )}

        {latestFeedback && settings.showFeedbackToast && (
          <span className="text-[11px] font-medium text-[#0F766E] whitespace-nowrap">
            {latestFeedback.message}
          </span>
        )}
      </div>

      {/* Primary Textarea */}
      <div className="relative flex-1 flex flex-col">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => {
            onChangeText(e.target.value);
            setCaretPos(e.target.selectionStart);
          }}
          onKeyDown={handleKeyDown}
          onClick={(e) => {
            setCaretPos(e.currentTarget.selectionStart);
            rawBufferRef.current = '';
            lastWordStartRef.current = -1;
          }}
          onKeyUp={(e) => setCaretPos(e.currentTarget.selectionStart)}
          spellCheck={false}
          placeholder={
            isVi
              ? 'Bắt đầu gõ tiếng Việt tại đây (Telex / VNI)...'
              : 'Start typing Vietnamese here (Telex / VNI)...'
          }
          className="w-full flex-1 min-h-[210px] p-3.5 text-[14.5px] leading-[1.65] text-slate-900 bg-white resize-none focus:outline-none placeholder:text-slate-400"
        />
      </div>

      {/* Live Encoded Output Bar (appears whenever user picks TCVN3 / VNI Windows / NFD / VIQR) */}
      {settings.charset !== 'Unicode' && (
        <div className="px-4 py-3 border-t border-slate-200 bg-[#F8FAFC] space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700">
              {isVi ? `Mã đầu ra theo bảng mã ${charsetLabel}` : `Encoded output (${charsetLabel})`}
            </span>
            <button
              type="button"
              onClick={() => handleCopy(encodedPreview, 'encoded')}
              className="text-xs font-medium text-[#0F766E] hover:text-[#115E59] flex items-center gap-1 cursor-pointer"
            >
              {copiedEncoded ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>
                {copiedEncoded
                  ? isVi
                    ? 'Đã sao chép mã'
                    : 'Copied encoded'
                  : isVi
                  ? 'Chép chuỗi mã'
                  : 'Copy encoded'}
              </span>
            </button>
          </div>
          <div className="p-2.5 rounded-md bg-white border border-slate-200 font-mono text-xs text-slate-700 max-h-20 overflow-y-auto break-all">
            {encodedPreview || (isVi ? '(Trống)' : '(Empty)')}
          </div>
        </div>
      )}

      {/* Built-in Vietnamese Spell-Check Footer */}
      {settings.spellCheck && (
        <div className="px-3.5 py-2 border-t border-slate-200 bg-[#FAFBFC]">
          {spellIssues.length === 0 ? (
            <div className="flex items-center gap-2 text-xs text-emerald-700 font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {isVi
                  ? 'Kiểm tra chính tả: Không phát hiện âm tiết sai quy tắc tiếng Việt.'
                  : 'Spell check: All Vietnamese syllables are orthographically valid.'}
              </span>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span className="tabular-nums">
                  {isVi
                    ? `Phát hiện ${spellIssues.length} từ cần kiểm tra chính tả:`
                    : `Found ${spellIssues.length} spelling issue(s):`}
                </span>
              </div>
              <div className="flex flex-col gap-1.5 max-h-32 overflow-y-auto pr-1">
                {spellIssues.slice(0, 8).map((issue, idx) => (
                  <div
                    key={`${issue.word}-${issue.start}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 text-xs py-1 border-b border-slate-200/70 last:border-b-0"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-semibold text-red-700 spell-underline">
                        {issue.word}
                      </span>
                      <span className="text-slate-500 truncate">{issue.reason}</span>
                    </div>
                    {issue.suggestions.length > 0 && (
                      <div className="flex items-center gap-1 shrink-0">
                        <span className="text-[11px] text-slate-400">
                          {isVi ? 'Sửa:' : 'Fix:'}
                        </span>
                        {issue.suggestions.map((sug) => (
                          <button
                            key={sug}
                            type="button"
                            onClick={() => applySpellFix(issue, sug)}
                            className="px-2 py-0.5 rounded-md bg-white border border-slate-300 text-slate-800 font-medium hover:border-[#0F766E] hover:text-[#0F766E] transition-colors cursor-pointer"
                          >
                            {sug}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
