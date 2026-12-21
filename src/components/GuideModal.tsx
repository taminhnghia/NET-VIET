import React from 'react';
import { X } from 'lucide-react';

interface GuideModalProps {
  open: boolean;
  isVi: boolean;
  onClose: () => void;
}

const TONE_ROWS = [
  { mark: 'Sắc (á)', telex: 's', vni: '1', viqr: "'", example: 'as / a1 → á' },
  { mark: 'Huyền (à)', telex: 'f', vni: '2', viqr: '`', example: 'af / a2 → à' },
  { mark: 'Hỏi (ả)', telex: 'r', vni: '3', viqr: '?', example: 'ar / a3 → ả' },
  { mark: 'Ngã (ã)', telex: 'x', vni: '4', viqr: '~', example: 'ax / a4 → ã' },
  { mark: 'Nặng (ạ)', telex: 'j', vni: '5', viqr: '.', example: 'aj / a5 → ạ' },
  { mark: 'Xóa dấu', telex: 'z', vni: '0', viqr: '—', example: 'áz / á0 → a' },
];

const VOWEL_ROWS = [
  { char: 'â, ê, ô', telex: 'aa, ee, oo', vni: '6', viqr: '^', example: 'tieengs → tiếng' },
  { char: 'ă', telex: 'aw', vni: '8', viqr: '(', example: 'tawms → tắm' },
  { char: 'ơ, ư, ươ', telex: 'ow, uw, uow', vni: '7', viqr: '+', example: 'dduowcj → được' },
  { char: 'đ', telex: 'dd', vni: '9', viqr: 'dd', example: 'ddi → đi' },
];

export const GuideModal: React.FC<GuideModalProps> = ({ open, isVi, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-[#F8FAFC]">
          <h2 id="guide-modal-title" className="font-display text-sm font-semibold text-slate-900">
            {isVi ? 'Hướng dẫn gõ tiếng Việt nhanh' : 'Vietnamese Typing Quick Guide'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={isVi ? 'Đóng' : 'Close'}
            className="w-7 h-7 rounded-md flex items-center justify-center text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto text-xs text-slate-700">
          {/* Tone marks table */}
          <div>
            <h3 className="font-display text-xs font-semibold text-slate-900 mb-2">
              {isVi ? '1. Quy tắc bỏ dấu thanh' : '1. Tone Marks'}
            </h3>
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-3 font-semibold">{isVi ? 'Dấu thanh' : 'Tone'}</th>
                    <th className="py-2 px-3 font-semibold">Telex</th>
                    <th className="py-2 px-3 font-semibold">VNI</th>
                    <th className="py-2 px-3 font-semibold">VIQR</th>
                    <th className="py-2 px-3 font-semibold">{isVi ? 'Ví dụ' : 'Example'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {TONE_ROWS.map((row) => (
                    <tr key={row.mark} className="hover:bg-slate-50/70">
                      <td className="py-2 px-3 font-medium text-slate-900">{row.mark}</td>
                      <td className="py-2 px-3 font-mono font-semibold text-[#1D4ED8]">{row.telex}</td>
                      <td className="py-2 px-3 font-mono font-semibold text-slate-800">{row.vni}</td>
                      <td className="py-2 px-3 font-mono text-slate-600">{row.viqr}</td>
                      <td className="py-2 px-3 font-mono text-slate-600">{row.example}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Vowel & Consonant modifiers */}
          <div>
            <h3 className="font-display text-xs font-semibold text-slate-900 mb-2">
              {isVi ? '2. Quy tắc gõ chữ có mũ, móc, gạch ngang' : '2. Diacritics & Đ'}
            </h3>
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-3 font-semibold">{isVi ? 'Ký tự' : 'Character'}</th>
                    <th className="py-2 px-3 font-semibold">Telex</th>
                    <th className="py-2 px-3 font-semibold">VNI</th>
                    <th className="py-2 px-3 font-semibold">VIQR</th>
                    <th className="py-2 px-3 font-semibold">{isVi ? 'Ví dụ' : 'Example'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {VOWEL_ROWS.map((row) => (
                    <tr key={row.char} className="hover:bg-slate-50/70">
                      <td className="py-2 px-3 font-medium text-slate-900">{row.char}</td>
                      <td className="py-2 px-3 font-mono font-semibold text-[#1D4ED8]">{row.telex}</td>
                      <td className="py-2 px-3 font-mono font-semibold text-slate-800">{row.vni}</td>
                      <td className="py-2 px-3 font-mono text-slate-600">{row.viqr}</td>
                      <td className="py-2 px-3 font-mono text-slate-600">{row.example}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Smart features tips */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-semibold text-slate-900">
                {isVi ? 'Phím tắt & Hoàn tác dấu' : 'Shortcuts & Double-Tap Undo'}
              </div>
              <p className="text-slate-600 leading-relaxed">
                {isVi
                  ? 'Nhấn Ctrl + Shift (hoặc Alt + Z) để chuyển nhanh V / E. Gõ lặp phím dấu lần 2 (ví dụ: aaa → aa, ass → as) để hủy dấu và giữ chữ gốc.'
                  : 'Press Ctrl + Shift (or Alt + Z) to toggle V / E. Double-tap a modifier key (e.g. aaa → aa) to revert to raw letters.'}
              </p>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-semibold text-slate-900">
                {isVi ? 'Từ hay dùng & Gõ tắt tự thêm dấu' : 'Word Memory & Auto-Accent Shorthand'}
              </div>
              <p className="text-slate-600 leading-relaxed">
                {isVi
                  ? 'Gõ "ko", "dc", "vn", "camon", "xinchao" rồi nhấn Space để tự động bung từ có dấu. Nhấn Tab để chọn nhanh từ gợi ý hay dùng.'
                  : 'Type "ko", "dc", "vn", "camon", "xinchao" + Space for automatic accented expansion. Press Tab to accept frequent-word completions.'}
              </p>
            </div>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-slate-200 bg-[#F8FAFC] flex items-center justify-between gap-2">
          <span className="text-[11px] text-slate-500 font-mono tabular-nums">
            NétViệt v{__APP_VERSION__} · vinaoffice.asia
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] transition-colors cursor-pointer"
          >
            {isVi ? 'Đã hiểu' : 'Got it'}
          </button>
        </div>
      </div>
    </div>
  );
};
