import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2, RotateCcw } from 'lucide-react';
import type { MacroEntry } from '../types/ime';
import { AUTO_ACCENT_SHORTHAND } from '../data/defaults';

interface MacroManagerProps {
  macros: MacroEntry[];
  isVi: boolean;
  autoAccentEnabled: boolean;
  onAddMacro: (trigger: string, replacement: string) => void;
  onToggleMacro: (id: string) => void;
  onDeleteMacro: (id: string) => void;
  onResetMacros: () => void;
}

export const MacroManager: React.FC<MacroManagerProps> = ({
  macros,
  isVi,
  autoAccentEnabled,
  onAddMacro,
  onToggleMacro,
  onDeleteMacro,
  onResetMacros,
}) => {
  const [trigger, setTrigger] = useState('');
  const [replacement, setReplacement] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('vi-VN');
    if (!q) return macros;
    return macros.filter(
      (m) =>
        m.trigger.toLocaleLowerCase('vi-VN').includes(q) ||
        m.replacement.toLocaleLowerCase('vi-VN').includes(q)
    );
  }, [macros, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTrigger = trigger.trim();
    const cleanReplacement = replacement.trim();

    if (!cleanTrigger || !cleanReplacement) {
      setError(
        isVi
          ? 'Vui lòng nhập cả từ gõ tắt và nội dung thay thế.'
          : 'Please enter both shorthand trigger and replacement text.'
      );
      return;
    }

    if (cleanTrigger.includes(' ')) {
      setError(
        isVi ? 'Từ gõ tắt không được chứa khoảng trắng.' : 'Trigger cannot contain spaces.'
      );
      return;
    }

    onAddMacro(cleanTrigger, cleanReplacement);
    setTrigger('');
    setReplacement('');
    setError('');
  };

  const sampleAutoAccentEntries = Object.entries(AUTO_ACCENT_SHORTHAND).slice(0, 12);

  return (
    <div className="flex flex-col h-full">
      {/* Add Macro Form */}
      <form
        onSubmit={handleSubmit}
        className="p-4 border-b border-slate-200 bg-[#FAFBFC] space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xs font-semibold text-slate-900">
            {isVi ? 'Thêm quy tắc gõ tắt mới' : 'Add Shorthand Macro'}
          </h2>
          <button
            type="button"
            onClick={onResetMacros}
            className="text-xs font-medium text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isVi ? 'Khôi phục mặc định' : 'Reset defaults'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[130px_1fr_auto] gap-2">
          <input
            type="text"
            value={trigger}
            onChange={(e) => setTrigger(e.target.value)}
            placeholder={isVi ? 'Gõ tắt (vd: dc)' : 'Trigger (e.g. dc)'}
            className="h-9 px-3 rounded-lg bg-white border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-[#0F766E]"
          />
          <input
            type="text"
            value={replacement}
            onChange={(e) => setReplacement(e.target.value)}
            placeholder={isVi ? 'Thay thế bằng (vd: được)' : 'Replacement (e.g. được)'}
            className="h-9 px-3 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-[#0F766E]"
          />
          <button
            type="submit"
            className="h-9 px-4 rounded-lg bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#115E59] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isVi ? 'Thêm' : 'Add'}</span>
          </button>
        </div>
        {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
      </form>

      {/* Search Bar */}
      <div className="px-4 py-2.5 border-b border-slate-200/80 bg-white flex items-center justify-between gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isVi ? 'Tìm từ gõ tắt...' : 'Search macros...'}
            className="w-full h-8 pl-8 pr-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-[#0F766E]"
          />
        </div>
        <div className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
          {filtered.length} / {macros.length} {isVi ? 'mục' : 'rules'}
        </div>
      </div>

      {/* Macro Table */}
      <div className="flex-1 overflow-y-auto min-h-[220px] max-h-[340px]">
        {filtered.length === 0 ? (
          <div className="py-12 px-4 text-center text-xs text-slate-500">
            {isVi ? 'Không tìm thấy từ gõ tắt phù hợp.' : 'No matching macro rules found.'}
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-2 px-4 w-10 font-semibold">{isVi ? 'Bật' : 'On'}</th>
                <th className="py-2 px-3 w-28 font-semibold">{isVi ? 'Gõ tắt' : 'Trigger'}</th>
                <th className="py-2 px-3 font-semibold">{isVi ? 'Thay bằng' : 'Replacement'}</th>
                <th className="py-2 px-4 w-12 text-right font-semibold">{isVi ? 'Xóa' : 'Del'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2 px-4">
                    <input
                      type="checkbox"
                      checked={m.enabled}
                      onChange={() => onToggleMacro(m.id)}
                      className="w-3.5 h-3.5 accent-[#0F766E] cursor-pointer"
                    />
                  </td>
                  <td className="py-2 px-3 font-mono font-semibold text-[#0F766E]">{m.trigger}</td>
                  <td className={`py-2 px-3 ${m.enabled ? 'text-slate-900' : 'text-slate-400 line-through'}`}>
                    {m.replacement}
                  </td>
                  <td className="py-2 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onDeleteMacro(m.id)}
                      aria-label={isVi ? `Xóa ${m.trigger}` : `Delete ${m.trigger}`}
                      className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Auto-accent built-in reference strip */}
      <div className="px-4 py-3 border-t border-slate-200 bg-[#FAFBFC] text-xs space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-slate-800">
            {isVi
              ? 'Từ điển tự động thêm dấu khi gõ không dấu (tích hợp sẵn)'
              : 'Built-in Auto-Accent Shorthand Dictionary'}
          </span>
          <span className={`font-medium ${autoAccentEnabled ? 'text-emerald-700' : 'text-slate-400'}`}>
            {autoAccentEnabled ? (isVi ? 'Đang bật' : 'Active') : isVi ? 'Đang tắt' : 'Disabled'}
          </span>
        </div>
        <p className="text-[11px] text-slate-600 leading-relaxed">
          {sampleAutoAccentEntries.map(([k, v], i) => (
            <React.Fragment key={k}>
              <span className="font-mono text-slate-800">{k}</span>
              <span className="text-slate-400">→</span>
              <span className="text-slate-700">{v}</span>
              {i < sampleAutoAccentEntries.length - 1 && (
                <span className="text-slate-300 mx-1.5">·</span>
              )}
            </React.Fragment>
          ))}
        </p>
      </div>
    </div>
  );
};
