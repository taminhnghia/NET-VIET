import React, { useMemo, useState } from 'react';
import { Pin, Plus, Search, Trash2, Eraser } from 'lucide-react';
import type { WordMemoryEntry } from '../types/ime';

interface WordMemoryPanelProps {
  entries: WordMemoryEntry[];
  isVi: boolean;
  enabled: boolean;
  onAddPhrase: (phrase: string) => void;
  onTogglePin: (id: string) => void;
  onDeleteEntry: (id: string) => void;
  onClearUnpinned: () => void;
}

export const WordMemoryPanel: React.FC<WordMemoryPanelProps> = ({
  entries,
  isVi,
  enabled,
  onAddPhrase,
  onTogglePin,
  onDeleteEntry,
  onClearUnpinned,
}) => {
  const [newPhrase, setNewPhrase] = useState('');
  const [search, setSearch] = useState('');

  const sorted = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('vi-VN');
    return entries
      .filter((e) => !q || e.phrase.toLocaleLowerCase('vi-VN').includes(q))
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        if (b.count !== a.count) return b.count - a.count;
        return b.lastUsed - a.lastUsed;
      });
  }, [entries, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newPhrase.trim();
    if (!clean) return;
    onAddPhrase(clean);
    setNewPhrase('');
  };

  return (
    <div className="flex flex-col h-full">
      {/* Add Custom Phrase */}
      <form
        onSubmit={handleSubmit}
        className="p-4 border-b border-slate-200 bg-[#FAFBFC] space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xs font-semibold text-slate-900">
              {isVi ? 'Bộ nhớ từ & cụm từ hay dùng' : 'Frequent Word & Phrase Memory'}
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {isVi
                ? 'Tự động ghi nhận khi bạn gõ và gợi ý hoàn thiện nhanh bằng phím Tab.'
                : 'Automatically learns words as you type and suggests them on Tab.'}
            </p>
          </div>
          <span
            className={`text-xs font-medium whitespace-nowrap ${
              enabled ? 'text-emerald-700' : 'text-slate-400'
            }`}
          >
            {enabled ? (isVi ? 'Đang ghi nhớ' : 'Learning on') : isVi ? 'Đã tạm tắt' : 'Paused'}
          </span>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={newPhrase}
            onChange={(e) => setNewPhrase(e.target.value)}
            placeholder={
              isVi
                ? 'Thêm cụm từ hay dùng (vd: Trân trọng kính chào)...'
                : 'Add frequent phrase (e.g. Trân trọng kính chào)...'
            }
            className="flex-1 h-9 px-3 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-[#0F766E]"
          />
          <button
            type="submit"
            className="h-9 px-4 rounded-lg bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#115E59] transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isVi ? 'Lưu từ' : 'Save'}</span>
          </button>
        </div>
      </form>

      {/* Filter & Clear */}
      <div className="px-4 py-2.5 border-b border-slate-200/80 bg-white flex items-center justify-between gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isVi ? 'Lọc từ đã nhớ...' : 'Filter remembered words...'}
            className="w-full h-8 pl-8 pr-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-[#0F766E]"
          />
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="text-slate-500 tabular-nums whitespace-nowrap">
            {sorted.length} {isVi ? 'mục' : 'entries'}
          </span>
          <button
            type="button"
            onClick={onClearUnpinned}
            className="text-slate-600 hover:text-red-600 font-medium flex items-center gap-1 whitespace-nowrap cursor-pointer"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>{isVi ? 'Xóa mục chưa ghim' : 'Clear unpinned'}</span>
          </button>
        </div>
      </div>

      {/* Frequency Table */}
      <div className="flex-1 overflow-y-auto min-h-[240px] max-h-[380px]">
        {sorted.length === 0 ? (
          <div className="py-12 px-4 text-center text-xs text-slate-500">
            {isVi
              ? 'Chưa có từ nào trong bộ nhớ. Hãy gõ trong mục Soạn thảo hoặc thêm mới ở trên.'
              : 'No remembered words yet. Type in the notepad or add a phrase above.'}
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-2 px-4 w-10 font-semibold">{isVi ? 'Ghim' : 'Pin'}</th>
                <th className="py-2 px-3 font-semibold">{isVi ? 'Từ / Cụm từ' : 'Word / Phrase'}</th>
                <th className="py-2 px-3 w-24 text-right font-semibold">{isVi ? 'Số lần' : 'Uses'}</th>
                <th className="py-2 px-4 w-12 text-right font-semibold">{isVi ? 'Xóa' : 'Del'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sorted.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2 px-4">
                    <button
                      type="button"
                      onClick={() => onTogglePin(entry.id)}
                      title={entry.pinned ? (isVi ? 'Bỏ ghim' : 'Unpin') : isVi ? 'Ghim ưu tiên' : 'Pin'}
                      className={`p-1 rounded transition-colors cursor-pointer ${
                        entry.pinned
                          ? 'text-[#0F766E] bg-teal-50 hover:bg-teal-100'
                          : 'text-slate-300 hover:text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                  </td>
                  <td className="py-2 px-3 font-medium text-slate-900">{entry.phrase}</td>
                  <td className="py-2 px-3 text-right font-mono text-slate-600 tabular-nums">
                    {entry.count}
                  </td>
                  <td className="py-2 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      aria-label={isVi ? `Xóa ${entry.phrase}` : `Delete ${entry.phrase}`}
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
    </div>
  );
};
