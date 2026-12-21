import React, { useState } from 'react';
import { ArrowLeftRight, Check, Copy, Sparkles } from 'lucide-react';
import type { Charset } from '../types/ime';
import {
  CHARSET_OPTIONS,
  convertCharset,
  stripVietnameseDiacritics,
  toSentenceCase,
  toTitleCase,
} from '../engine/charsets';

interface CharsetConverterProps {
  isVi: boolean;
  defaultSourceText: string;
}

export const CharsetConverter: React.FC<CharsetConverterProps> = ({
  isVi,
  defaultSourceText,
}) => {
  const [sourceCharset, setSourceCharset] = useState<Charset>('Unicode');
  const [targetCharset, setTargetCharset] = useState<Charset>('TCVN3');
  const [inputText, setInputText] = useState<string>(
    defaultSourceText || 'Cộng hòa Xã hội Chủ nghĩa Việt Nam — Bộ gõ tiếng Việt gọn nhẹ.'
  );
  const [outputText, setOutputText] = useState<string>(() =>
    convertCharset(
      defaultSourceText || 'Cộng hòa Xã hội Chủ nghĩa Việt Nam — Bộ gõ tiếng Việt gọn nhẹ.',
      'Unicode',
      'TCVN3'
    )
  );
  const [stripAccents, setStripAccents] = useState(false);
  const [caseMode, setCaseMode] = useState<'keep' | 'upper' | 'lower' | 'sentence' | 'title'>('keep');
  const [copied, setCopied] = useState(false);

  const runConvert = (
    srcText = inputText,
    from = sourceCharset,
    to = targetCharset,
    removeMarks = stripAccents,
    casing = caseMode
  ) => {
    let result = convertCharset(srcText, from, to);
    if (removeMarks) {
      // Strip diacritics cleanly via Unicode intermediate
      const asUni = convertCharset(srcText, from, 'Unicode');
      result = stripVietnameseDiacritics(asUni);
    }
    if (casing === 'upper') result = result.toLocaleUpperCase('vi-VN');
    if (casing === 'lower') result = result.toLocaleLowerCase('vi-VN');
    if (casing === 'sentence') result = toSentenceCase(result);
    if (casing === 'title') result = toTitleCase(result);
    setOutputText(result);
  };

  const handleSwap = () => {
    const nextFrom = targetCharset;
    const nextTo = sourceCharset;
    setSourceCharset(nextFrom);
    setTargetCharset(nextTo);
    setInputText(outputText);
    runConvert(outputText, nextFrom, nextTo, stripAccents, caseMode);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="flex flex-col h-full p-4 space-y-4">
      {/* Controls Row */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-end gap-2.5">
        <div className="space-y-1">
          <label htmlFor="conv-from" className="block text-xs font-semibold text-slate-700">
            {isVi ? 'Bảng mã nguồn' : 'Source charset'}
          </label>
          <select
            id="conv-from"
            value={sourceCharset}
            onChange={(e) => {
              const next = e.target.value as Charset;
              setSourceCharset(next);
              runConvert(inputText, next, targetCharset, stripAccents, caseMode);
            }}
            className="w-full h-9 px-3 rounded-md bg-white border border-slate-300 text-xs font-medium text-slate-900 cursor-pointer focus:outline-none focus:border-blue-600"
          >
            {CHARSET_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleSwap}
          title={isVi ? 'Đảo chiều bảng mã' : 'Swap source and target'}
          className="h-9 px-3 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center justify-center cursor-pointer"
        >
          <ArrowLeftRight className="w-4 h-4" />
        </button>

        <div className="space-y-1">
          <label htmlFor="conv-to" className="block text-xs font-semibold text-slate-700">
            {isVi ? 'Bảng mã đích' : 'Target charset'}
          </label>
          <select
            id="conv-to"
            value={targetCharset}
            onChange={(e) => {
              const next = e.target.value as Charset;
              setTargetCharset(next);
              runConvert(inputText, sourceCharset, next, stripAccents, caseMode);
            }}
            className="w-full h-9 px-3 rounded-md bg-white border border-slate-300 text-xs font-medium text-slate-900 cursor-pointer focus:outline-none focus:border-blue-600"
          >
            {CHARSET_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Options Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-2 border-y border-slate-200/80 text-xs">
        <label className="inline-flex items-center gap-2 text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            checked={stripAccents}
            onChange={(e) => {
              const next = e.target.checked;
              setStripAccents(next);
              runConvert(inputText, sourceCharset, targetCharset, next, caseMode);
            }}
            className="w-3.5 h-3.5 accent-[#1D4ED8] cursor-pointer"
          />
          <span>{isVi ? 'Loại bỏ dấu tiếng Việt' : 'Remove Vietnamese diacritics'}</span>
        </label>

        <div className="flex items-center gap-2">
          <span className="text-slate-500">{isVi ? 'Kiểu chữ:' : 'Case:'}</span>
          <select
            value={caseMode}
            onChange={(e) => {
              const next = e.target.value as typeof caseMode;
              setCaseMode(next);
              runConvert(inputText, sourceCharset, targetCharset, stripAccents, next);
            }}
            className="h-8 px-2.5 rounded-md bg-white border border-slate-300 text-xs text-slate-800 cursor-pointer focus:outline-none focus:border-blue-600"
          >
            <option value="keep">{isVi ? 'Giữ nguyên' : 'Keep original'}</option>
            <option value="upper">{isVi ? 'SANG CHỮ HOA' : 'UPPERCASE'}</option>
            <option value="lower">{isVi ? 'sang chữ thường' : 'lowercase'}</option>
            <option value="sentence">{isVi ? 'Viết hoa đầu câu' : 'Sentence case'}</option>
            <option value="title">{isVi ? 'Viết Hoa Từng Từ' : 'Title Case'}</option>
          </select>
        </div>
      </div>

      {/* Input / Output Split */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 flex-1">
        <div className="flex flex-col space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">{isVi ? 'Văn bản gốc' : 'Input text'}</span>
            <button
              type="button"
              onClick={() => {
                setInputText(defaultSourceText);
                runConvert(defaultSourceText, sourceCharset, targetCharset, stripAccents, caseMode);
              }}
              className="text-[#1D4ED8] hover:text-[#1E40AF] font-medium cursor-pointer"
            >
              {isVi ? 'Lấy từ vùng soạn thảo' : 'Load from notepad'}
            </button>
          </div>
          <textarea
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value);
              runConvert(e.target.value, sourceCharset, targetCharset, stripAccents, caseMode);
            }}
            className="w-full flex-1 min-h-[160px] p-3 rounded-lg border border-slate-200 bg-white text-xs leading-relaxed text-slate-900 resize-none focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex flex-col space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">{isVi ? 'Kết quả chuyển mã' : 'Converted result'}</span>
            <button
              type="button"
              onClick={handleCopy}
              className="text-[#1D4ED8] hover:text-[#1E40AF] font-medium flex items-center gap-1 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? (isVi ? 'Đã chép' : 'Copied') : isVi ? 'Sao chép' : 'Copy'}</span>
            </button>
          </div>
          <textarea
            readOnly
            value={outputText}
            className="w-full flex-1 min-h-[160px] p-3 rounded-lg border border-slate-200 bg-slate-50 font-mono text-xs leading-relaxed text-slate-800 resize-none focus:outline-none"
          />
        </div>
      </div>

      {/* Primary Action */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => runConvert()}
          className="h-9 px-4 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{isVi ? 'Chuyển mã ngay' : 'Convert now'}</span>
        </button>
      </div>
    </div>
  );
};
