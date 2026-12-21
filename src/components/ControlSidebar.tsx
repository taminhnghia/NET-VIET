import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronRight, RotateCcw } from 'lucide-react';
import type { Charset, ImeSettings, InputMethod, SwitchKey, WorkspaceTab } from '../types/ime';
import { CHARSET_OPTIONS } from '../engine/charsets';
import { UI_COPY } from '../data/defaults';

interface ControlSidebarProps {
  settings: ImeSettings;
  onUpdateSettings: (patch: Partial<ImeSettings>) => void;
  onResetDefaults: () => void;
  onOpenTab: (tab: WorkspaceTab) => void;
  onOpenGuide: () => void;
}

const INPUT_METHODS: Array<{ value: InputMethod; label: string }> = [
  { value: 'Telex', label: 'Telex' },
  { value: 'VNI', label: 'VNI' },
  { value: 'SimpleTelex', label: 'Simple' },
  { value: 'VIQR', label: 'VIQR' },
];

export const ControlSidebar: React.FC<ControlSidebarProps> = ({
  settings,
  onUpdateSettings,
  onResetDefaults,
  onOpenTab,
  onOpenGuide,
}) => {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const t = settings.vietnameseInterface ? UI_COPY.vi : UI_COPY.en;
  const isVi = settings.vietnameseInterface;

  return (
    <aside
      aria-label={isVi ? 'Bảng điều khiển NétViệt' : 'NétViệt Controls'}
      className="w-full lg:w-[244px] shrink-0 bg-white border border-slate-200/90 rounded-xl overflow-hidden select-none"
    >
      {/* Compact VI / EN Toggle */}
      <div className="p-3 border-b border-slate-100 space-y-2">
        <div
          role="group"
          aria-label={t.controlGroup}
          className="grid grid-cols-2 p-0.5 rounded-lg bg-slate-100 gap-0.5"
        >
          <button
            type="button"
            onClick={() => onUpdateSettings({ vietnameseMode: true })}
            className={`h-7 rounded-md text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer ${
              settings.vietnameseMode
                ? 'bg-[#1D4ED8] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span className="font-mono text-[10px]">VI</span>
            <span>{t.vietnameseActive}</span>
          </button>
          <button
            type="button"
            onClick={() => onUpdateSettings({ vietnameseMode: false })}
            className={`h-7 rounded-md text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer ${
              !settings.vietnameseMode
                ? 'bg-slate-800 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span className="font-mono text-[10px]">EN</span>
            <span>{t.englishActive}</span>
          </button>
        </div>

        {/* Input Method Compact 2x2 */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-600">{t.inputMethod}</span>
            <button
              type="button"
              onClick={onOpenGuide}
              className="text-[11px] font-medium text-[#1D4ED8] hover:text-[#1E40AF] flex items-center gap-1 cursor-pointer"
            >
              <BookOpen className="w-3 h-3" />
              <span>{t.guideBtn}</span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1">
            {INPUT_METHODS.map((item) => {
              const active = settings.inputMethod === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => onUpdateSettings({ inputMethod: item.value })}
                  className={`h-7 px-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-[#1D4ED8] bg-blue-50/70 text-[#1D4ED8] font-semibold'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Charset Inline */}
        <div className="grid grid-cols-[58px_1fr] items-center gap-2 pt-0.5">
          <label htmlFor="nv-charset" className="text-[11px] font-semibold text-slate-600">
            {t.charset}
          </label>
          <select
            id="nv-charset"
            value={settings.charset}
            onChange={(e) => onUpdateSettings({ charset: e.target.value as Charset })}
            className="w-full h-7 px-2 text-xs font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#1D4ED8] cursor-pointer"
          >
            {CHARSET_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Compact Feature Switches */}
      <div className="p-3 border-b border-slate-100 space-y-2">
        <SwitchRow
          label={t.spellCheck}
          checked={settings.spellCheck}
          onChange={(v) => onUpdateSettings({ spellCheck: v })}
        />
        <SwitchRow
          label={t.autoRestore}
          checked={settings.autoRestoreWrongWord}
          disabled={!settings.spellCheck}
          onChange={(v) => onUpdateSettings({ autoRestoreWrongWord: v })}
        />
        <SwitchRow
          label={t.rememberWords}
          checked={settings.rememberFrequentWords}
          onChange={(v) => onUpdateSettings({ rememberFrequentWords: v })}
        />
        <SwitchRow
          label={t.autoAccent}
          checked={settings.autoAccentShorthand}
          onChange={(v) => onUpdateSettings({ autoAccentShorthand: v })}
        />
        <SwitchRow
          label={t.enableMacros}
          checked={settings.enableMacros}
          onChange={(v) => onUpdateSettings({ enableMacros: v })}
        />
        <SwitchRow
          label={t.modernTone}
          checked={settings.modernToneRule}
          onChange={(v) => onUpdateSettings({ modernToneRule: v })}
        />

        <button
          type="button"
          onClick={() => onOpenTab('macros')}
          className="w-full h-7 mt-1 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-[11px] font-semibold text-slate-800 transition-colors cursor-pointer"
        >
          {t.openMacroTable}
        </button>
      </div>

      {/* Collapsible Advanced Drawer */}
      <div className="p-3 space-y-2">
        <button
          type="button"
          onClick={() => setAdvancedOpen((o) => !o)}
          className="w-full flex items-center justify-between text-[11px] font-semibold text-slate-600 hover:text-slate-950 transition-colors cursor-pointer"
        >
          <span>
            {t.systemGroup} ({settings.switchKey === 'CTRL_SHIFT' ? 'Ctrl+Shift' : 'Alt+Z'})
          </span>
          {advancedOpen ? (
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          )}
        </button>

        {advancedOpen && (
          <div className="space-y-2 pt-1">
            <div className="grid grid-cols-2 gap-1 p-0.5 bg-slate-100 rounded-lg">
              {(
                [
                  { value: 'CTRL_SHIFT', label: 'Ctrl + Shift' },
                  { value: 'ALT_Z', label: 'Alt + Z' },
                ] as Array<{ value: SwitchKey; label: string }>
              ).map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => onUpdateSettings({ switchKey: item.value })}
                  className={`h-6 rounded-md text-[10px] font-mono font-semibold transition-colors cursor-pointer ${
                    settings.switchKey === item.value
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <SwitchRow
              label={t.freeTone}
              checked={settings.freeToneMarking}
              onChange={(v) => onUpdateSettings({ freeToneMarking: v })}
            />
            <SwitchRow
              label={t.enableMacrosEnglish}
              checked={settings.enableMacrosInEnglish}
              disabled={!settings.enableMacros}
              onChange={(v) => onUpdateSettings({ enableMacrosInEnglish: v })}
            />
            <SwitchRow
              label={t.showFeedback}
              checked={settings.showFeedbackToast}
              onChange={(v) => onUpdateSettings({ showFeedbackToast: v })}
            />
            <SwitchRow
              label={t.vietnameseUi}
              checked={settings.vietnameseInterface}
              onChange={(v) => onUpdateSettings({ vietnameseInterface: v })}
            />

            <button
              type="button"
              onClick={onResetDefaults}
              className="w-full h-7 rounded-lg border border-slate-200 hover:bg-slate-50 text-[11px] font-medium text-slate-600 hover:text-slate-900 transition-colors flex items-center justify-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{t.resetDefault}</span>
            </button>
          </div>
        )}

        <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 tabular-nums">
          <span>NétViệt · vinaoffice.asia</span>
          <span className="font-mono">v{__APP_VERSION__}</span>
        </div>
      </div>
    </aside>
  );
};

interface SwitchRowProps {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}

const SwitchRow: React.FC<SwitchRowProps> = ({ label, checked, onChange, disabled }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={`w-full flex items-center justify-between gap-2 text-left group ${
      disabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'
    }`}
  >
    <span className="text-[11.5px] text-slate-700 group-hover:text-slate-950 transition-colors leading-tight">
      {label}
    </span>
    <span
      className={`relative inline-flex h-4 w-7 shrink-0 rounded-full transition-colors duration-150 ${
        checked ? 'bg-[#1D4ED8]' : 'bg-slate-200'
      }`}
    >
      <span
        className={`inline-block h-3 w-3 rounded-full bg-white shadow-2xs transform transition-transform duration-150 mt-0.5 ${
          checked ? 'translate-x-3.5' : 'translate-x-0.5'
        }`}
      />
    </span>
  </button>
);
