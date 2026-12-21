import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronUp,
  Check,
  SlidersHorizontal,
  ArrowLeftRight,
  BookOpen,
} from 'lucide-react';
import type { Charset, ImeSettings, InputMethod, WorkspaceTab } from '../types/ime';
import { CHARSET_OPTIONS } from '../engine/charsets';
import { BrandMark } from './BrandMark';

interface TaskbarProps {
  settings: ImeSettings;
  panelVisible: boolean;
  onTogglePanel: () => void;
  onUpdateSettings: (patch: Partial<ImeSettings>) => void;
  onOpenTab: (tab: WorkspaceTab) => void;
  onOpenGuide: () => void;
}

export const Taskbar: React.FC<TaskbarProps> = ({
  settings,
  panelVisible,
  onTogglePanel,
  onUpdateSettings,
  onOpenTab,
  onOpenGuide,
}) => {
  const [trayMenuOpen, setTrayMenuOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!trayMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setTrayMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [trayMenuOpen]);

  const isVi = settings.vietnameseInterface;
  const timeStr = now.toLocaleTimeString(isVi ? 'vi-VN' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const charsetShort =
    CHARSET_OPTIONS.find((c) => c.value === settings.charset)?.shortLabel ?? settings.charset;

  return (
    <div className="fixed bottom-2.5 inset-x-0 z-40 pointer-events-none px-3 flex justify-center">
      <footer
        ref={menuRef}
        aria-label={isVi ? 'Khay tác vụ NétViệt' : 'NétViệt Taskbar Dock'}
        className="pointer-events-auto relative h-9 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-xl shadow-[0_8px_24px_-10px_rgba(15,23,42,0.18)] px-1.5 flex items-center gap-1 select-none"
      >
        {/* Toggle Control Sidebar Button */}
        <button
          type="button"
          onClick={onTogglePanel}
          title={
            panelVisible
              ? isVi
                ? 'Thu gọn bảng cấu hình NétViệt'
                : 'Hide NétViệt sidebar'
              : isVi
              ? 'Mở bảng cấu hình NétViệt'
              : 'Show NétViệt sidebar'
          }
          className={`h-6.5 px-2 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            panelVisible
              ? 'bg-slate-100 text-slate-900'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <BrandMark variant="favicon" size={16} className="shrink-0" />
          <span>NétViệt</span>
        </button>

        <div className="h-3.5 w-px bg-slate-200 mx-0.5" aria-hidden="true" />

        {/* Interactive VI / EN Language Switcher Tray Button */}
        <button
          type="button"
          onClick={() => onUpdateSettings({ vietnameseMode: !settings.vietnameseMode })}
          onContextMenu={(e) => {
            e.preventDefault();
            setTrayMenuOpen((prev) => !prev);
          }}
          title={
            isVi
              ? 'Nhấn trái để chuyển VI / EN · Nhấn phải để mở menu khay'
              : 'Left-click to switch VI / EN · Right-click for tray menu'
          }
          className={`h-6.5 px-2 rounded-lg text-[11px] font-bold tracking-tight transition-all active:scale-95 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
            settings.vietnameseMode
              ? 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
              : 'bg-slate-800 text-white hover:bg-slate-900'
          }`}
        >
          <span className="font-mono">{settings.vietnameseMode ? 'VI' : 'EN'}</span>
        </button>

        {/* Quiet Active Config Summary */}
        <div className="hidden sm:flex items-center gap-1.5 px-1.5 text-[11px] text-slate-600 whitespace-nowrap">
          <span className="font-medium text-slate-800">{settings.inputMethod}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span>{charsetShort}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="font-mono text-[10px] text-slate-500">
            {settings.switchKey === 'CTRL_SHIFT' ? 'Ctrl+Shift' : 'Alt+Z'}
          </span>
        </div>

        {/* Quick Tray Menu Trigger */}
        <button
          type="button"
          onClick={() => setTrayMenuOpen((prev) => !prev)}
          aria-expanded={trayMenuOpen}
          aria-label={isVi ? 'Mở menu khay tác vụ' : 'Open tray menu'}
          className={`h-6.5 w-6.5 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer shrink-0 ${
            trayMenuOpen ? 'bg-slate-100 text-slate-900' : ''
          }`}
        >
          <ChevronUp
            className={`w-3.5 h-3.5 transition-transform duration-150 ${
              trayMenuOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        <div className="h-3.5 w-px bg-slate-200 mx-0.5 hidden xs:block" aria-hidden="true" />

        {/* Minimal Clock */}
        <span className="px-1.5 text-[11px] font-mono font-medium text-slate-600 tabular-nums hidden xs:inline">
          {timeStr}
        </span>

        {/* Tray Popover Menu */}
        {trayMenuOpen && (
          <div
            role="menu"
            className="absolute right-0 bottom-13 w-64 bg-white border border-slate-200 rounded-2xl shadow-[0_18px_48px_-12px_rgba(15,23,42,0.22)] py-2 text-xs text-slate-800 z-50"
          >
            <div className="px-3.5 py-1 text-[11px] font-semibold text-slate-400">
              {isVi ? 'Kiểu gõ nhanh' : 'Input method'}
            </div>
            {(['Telex', 'VNI', 'SimpleTelex', 'VIQR'] as InputMethod[]).map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => {
                  onUpdateSettings({ inputMethod: method });
                  setTrayMenuOpen(false);
                }}
                className="w-full px-3.5 py-1.5 hover:bg-slate-50 flex items-center justify-between cursor-pointer"
              >
                <span>{method === 'SimpleTelex' ? 'Simple Telex' : method}</span>
                {settings.inputMethod === method && (
                  <Check className="w-3.5 h-3.5 text-[#1D4ED8]" />
                )}
              </button>
            ))}

            <div className="my-1.5 border-t border-slate-100" />

            <div className="px-3.5 py-1 text-[11px] font-semibold text-slate-400">
              {isVi ? 'Bảng mã' : 'Character set'}
            </div>
            {CHARSET_OPTIONS.slice(0, 4).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onUpdateSettings({ charset: opt.value as Charset });
                  setTrayMenuOpen(false);
                }}
                className="w-full px-3.5 py-1.5 hover:bg-slate-50 flex items-center justify-between cursor-pointer"
              >
                <span>{opt.label}</span>
                {settings.charset === opt.value && (
                  <Check className="w-3.5 h-3.5 text-[#1D4ED8]" />
                )}
              </button>
            ))}

            <div className="my-1.5 border-t border-slate-100" />

            <button
              type="button"
              onClick={() => onUpdateSettings({ spellCheck: !settings.spellCheck })}
              className="w-full px-3.5 py-1.5 hover:bg-slate-50 flex items-center justify-between cursor-pointer"
            >
              <span>{isVi ? 'Kiểm tra chính tả' : 'Spell check'}</span>
              {settings.spellCheck && <Check className="w-3.5 h-3.5 text-[#1D4ED8]" />}
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ autoAccentShorthand: !settings.autoAccentShorthand })
              }
              className="w-full px-3.5 py-1.5 hover:bg-slate-50 flex items-center justify-between cursor-pointer"
            >
              <span>{isVi ? 'Tự thêm dấu khi gõ tắt' : 'Auto-accent shorthand'}</span>
              {settings.autoAccentShorthand && <Check className="w-3.5 h-3.5 text-[#1D4ED8]" />}
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ rememberFrequentWords: !settings.rememberFrequentWords })
              }
              className="w-full px-3.5 py-1.5 hover:bg-slate-50 flex items-center justify-between cursor-pointer"
            >
              <span>{isVi ? 'Ghi nhớ từ hay dùng' : 'Word memory'}</span>
              {settings.rememberFrequentWords && <Check className="w-3.5 h-3.5 text-[#1D4ED8]" />}
            </button>

            <div className="my-1.5 border-t border-slate-100" />

            <button
              type="button"
              onClick={() => {
                onTogglePanel();
                setTrayMenuOpen(false);
              }}
              className="w-full px-3.5 py-1.5 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
              <span>
                {panelVisible
                  ? isVi
                    ? 'Thu gọn bảng cấu hình'
                    : 'Hide sidebar'
                  : isVi
                  ? 'Mở bảng cấu hình'
                  : 'Show sidebar'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenTab('converter');
                setTrayMenuOpen(false);
              }}
              className="w-full px-3.5 py-1.5 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-slate-500" />
              <span>{isVi ? 'Chuyển mã văn bản' : 'Charset converter'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenGuide();
                setTrayMenuOpen(false);
              }}
              className="w-full px-3.5 py-1.5 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-slate-500" />
              <span>{isVi ? 'Hướng dẫn gõ nhanh' : 'Quick typing guide'}</span>
            </button>

            <div className="mt-1.5 pt-1.5 px-3.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 tabular-nums">
              <span>NétViệt</span>
              <span className="font-mono">v{__APP_VERSION__}</span>
            </div>
          </div>
        )}
      </footer>
    </div>
  );
};
