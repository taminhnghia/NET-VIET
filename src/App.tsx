import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ImeFeedback,
  ImeSettings,
  MacroEntry,
  WordMemoryEntry,
  WorkspaceTab,
} from './types/ime';
import {
  DEFAULT_MACROS,
  DEFAULT_SETTINGS,
  DEFAULT_WORD_MEMORY,
  INITIAL_SAMPLE_TEXT,
  UI_COPY,
} from './data/defaults';
import { ControlSidebar } from './components/ControlSidebar';
import { TypingPad } from './components/TypingPad';
import { MacroManager } from './components/MacroManager';
import { WordMemoryPanel } from './components/WordMemoryPanel';
import { CharsetConverter } from './components/CharsetConverter';
import { Taskbar } from './components/Taskbar';
import { GuideModal } from './components/GuideModal';
import { BrandKitPanel } from './components/BrandKitPanel';
import { BrandMark } from './components/BrandMark';

const STORAGE_KEYS = {
  settings: 'netviet_settings_v1',
  macros: 'netviet_macros_v1',
  memory: 'netviet_memory_v1',
  text: 'netviet_text_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [settings, setSettings] = useState<ImeSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...loadJson<Partial<ImeSettings>>(STORAGE_KEYS.settings, {}),
  }));

  const [macros, setMacros] = useState<MacroEntry[]>(() =>
    loadJson<MacroEntry[]>(STORAGE_KEYS.macros, DEFAULT_MACROS)
  );

  const [wordMemory, setWordMemory] = useState<WordMemoryEntry[]>(() =>
    loadJson<WordMemoryEntry[]>(STORAGE_KEYS.memory, DEFAULT_WORD_MEMORY)
  );

  const [editorText, setEditorText] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEYS.text);
      return saved !== null ? saved : INITIAL_SAMPLE_TEXT;
    } catch {
      return INITIAL_SAMPLE_TEXT;
    }
  });

  const [panelVisible, setPanelVisible] = useState<boolean>(() => settings.openDialogOnStart);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('brand');
  const [guideOpen, setGuideOpen] = useState<boolean>(false);
  const [latestFeedback, setLatestFeedback] = useState<ImeFeedback | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.macros, JSON.stringify(macros));
    } catch {
      // Ignore quota errors
    }
  }, [macros]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.memory, JSON.stringify(wordMemory));
    } catch {
      // Ignore quota errors
    }
  }, [wordMemory]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.text, editorText);
    } catch {
      // Ignore quota errors
    }
  }, [editorText]);

  const emitFeedback = useCallback((feedback: Omit<ImeFeedback, 'id'>) => {
    const next: ImeFeedback = { ...feedback, id: Date.now() };
    setLatestFeedback(next);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => {
      setLatestFeedback(null);
    }, 3200);
  }, []);

  const updateSettings = useCallback(
    (patch: Partial<ImeSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...patch };
        if (
          typeof patch.vietnameseMode === 'boolean' &&
          patch.vietnameseMode !== prev.vietnameseMode &&
          next.showFeedbackToast
        ) {
          emitFeedback({
            kind: 'mode',
            message: patch.vietnameseMode
              ? next.vietnameseInterface
                ? 'Đã bật chế độ gõ Tiếng Việt (VI)'
                : 'Switched to Vietnamese mode (VI)'
              : next.vietnameseInterface
              ? 'Đã chuyển sang chế độ Tiếng Anh (EN)'
              : 'Switched to English mode (EN)',
          });
        }
        return next;
      });
    },
    [emitFeedback]
  );

  // Global switch key listener (CTRL + SHIFT or ALT + Z)
  useEffect(() => {
    let ctrlShiftComboPending = false;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (settings.switchKey === 'ALT_Z') {
        if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'z') {
          e.preventDefault();
          updateSettings({ vietnameseMode: !settings.vietnameseMode });
        }
        return;
      }

      if (settings.switchKey === 'CTRL_SHIFT') {
        if ((e.key === 'Shift' && e.ctrlKey) || (e.key === 'Control' && e.shiftKey)) {
          ctrlShiftComboPending = true;
        } else if (ctrlShiftComboPending) {
          ctrlShiftComboPending = false;
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (
        settings.switchKey === 'CTRL_SHIFT' &&
        ctrlShiftComboPending &&
        (e.key === 'Shift' || e.key === 'Control')
      ) {
        ctrlShiftComboPending = false;
        updateSettings({ vietnameseMode: !settings.vietnameseMode });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [settings.switchKey, settings.vietnameseMode, updateSettings]);

  const handleLearnPhrase = useCallback((phrase: string) => {
    const clean = phrase.trim();
    if (clean.length < 2) return;
    const lower = clean.toLocaleLowerCase('vi-VN');

    setWordMemory((prev) => {
      const idx = prev.findIndex((item) => item.phrase.toLocaleLowerCase('vi-VN') === lower);
      if (idx !== -1) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          count: updated[idx].count + 1,
          lastUsed: Date.now(),
        };
        return updated;
      }
      const nextList: WordMemoryEntry[] = [
        ...prev,
        {
          id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          phrase: clean,
          count: 1,
          lastUsed: Date.now(),
        },
      ];
      if (nextList.length > 150) {
        return nextList
          .sort((a, b) => {
            if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
            if (b.count !== a.count) return b.count - a.count;
            return b.lastUsed - a.lastUsed;
          })
          .slice(0, 150);
      }
      return nextList;
    });
  }, []);

  const handleAddMacro = (trigger: string, replacement: string) => {
    const lower = trigger.toLocaleLowerCase('vi-VN');
    setMacros((prev) => {
      const existing = prev.findIndex((m) => m.trigger.toLocaleLowerCase('vi-VN') === lower);
      if (existing !== -1) {
        const copy = [...prev];
        copy[existing] = { ...copy[existing], trigger, replacement, enabled: true };
        return copy;
      }
      return [
        {
          id: `m-${Date.now()}`,
          trigger,
          replacement,
          enabled: true,
        },
        ...prev,
      ];
    });
    emitFeedback({
      kind: 'macro',
      message: settings.vietnameseInterface
        ? `Đã lưu từ gõ tắt: ${trigger} → ${replacement}`
        : `Saved macro: ${trigger} → ${replacement}`,
    });
  };

  const handleToggleMacro = (id: string) => {
    setMacros((prev) => prev.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m)));
  };

  const handleDeleteMacro = (id: string) => {
    setMacros((prev) => prev.filter((m) => m.id !== id));
  };

  const handleResetMacros = () => {
    setMacros(DEFAULT_MACROS);
    emitFeedback({
      kind: 'info',
      message: settings.vietnameseInterface
        ? 'Đã khôi phục bảng gõ tắt mặc định'
        : 'Restored default macro table',
    });
  };

  const handleTogglePinWord = (id: string) => {
    setWordMemory((prev) =>
      prev.map((entry) => (entry.id === id ? { ...entry, pinned: !entry.pinned } : entry))
    );
  };

  const handleDeleteWord = (id: string) => {
    setWordMemory((prev) => prev.filter((entry) => entry.id !== id));
  };

  const handleClearUnpinnedWords = () => {
    setWordMemory((prev) => prev.filter((entry) => entry.pinned));
  };

  const handleResetDefaults = () => {
    setSettings(DEFAULT_SETTINGS);
    emitFeedback({
      kind: 'info',
      message: settings.vietnameseInterface
        ? 'Đã khôi phục thiết lập mặc định'
        : 'Restored default settings',
    });
  };

  const t = settings.vietnameseInterface ? UI_COPY.vi : UI_COPY.en;
  const isVi = settings.vietnameseInterface;

  const tabs: Array<{ id: WorkspaceTab; label: string }> = [
    { id: 'editor', label: t.tabEditor },
    { id: 'memory', label: t.tabMemory },
    { id: 'macros', label: t.tabMacros },
    { id: 'converter', label: t.tabConverter },
    { id: 'brand', label: t.tabBrand },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Compact 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 h-11 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 px-4 flex items-center justify-between gap-6">
        <span className="inline-flex items-center gap-2 font-display text-sm font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0">
          <BrandMark variant="logo" size={20} />
          <span>{t.appName}</span>
        </span>

        <nav
          aria-label={isVi ? 'Không gian làm việc' : 'Workspace navigation'}
          className="flex items-center gap-4 sm:gap-6 overflow-x-auto"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative h-11 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'text-[#1D4ED8] font-semibold' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {tab.label}
                {active && (
                  <span className="absolute bottom-0 inset-x-0 h-[2px] bg-[#1D4ED8] rounded-t-full" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={() => setPanelVisible((v) => !v)}
            className="h-7 px-3 rounded-lg text-[11px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {panelVisible
              ? isVi
                ? 'Thu gọn khay'
                : 'Hide Sidebar'
              : isVi
              ? 'Mở cấu hình'
              : 'Settings'}
          </button>
        </div>
      </header>

      {/* Compact Centered Utility Workspace */}
      <main className="flex-1 w-full max-w-[960px] mx-auto px-3 sm:px-4 pt-3.5 pb-16">
        <div
          className={
            panelVisible
              ? 'flex flex-col lg:flex-row gap-3.5 items-start'
              : 'max-w-[700px] mx-auto'
          }
        >
          {panelVisible && (
            <ControlSidebar
              settings={settings}
              onUpdateSettings={updateSettings}
              onResetDefaults={handleResetDefaults}
              onOpenTab={(tab) => setActiveTab(tab)}
              onOpenGuide={() => setGuideOpen(true)}
            />
          )}

          {/* Compact Main Studio Panel */}
          <section
            aria-label={tabs.find((x) => x.id === activeTab)?.label}
            className="flex-1 w-full bg-white border border-slate-200/90 rounded-xl overflow-hidden min-h-[430px] flex flex-col"
          >
            {activeTab === 'editor' && (
              <TypingPad
                text={editorText}
                onChangeText={setEditorText}
                settings={settings}
                macros={macros}
                wordMemory={wordMemory}
                onLearnPhrase={handleLearnPhrase}
                onEmitFeedback={emitFeedback}
                latestFeedback={latestFeedback}
              />
            )}

            {activeTab === 'memory' && (
              <WordMemoryPanel
                entries={wordMemory}
                isVi={isVi}
                enabled={settings.rememberFrequentWords}
                onAddPhrase={handleLearnPhrase}
                onTogglePin={handleTogglePinWord}
                onDeleteEntry={handleDeleteWord}
                onClearUnpinned={handleClearUnpinnedWords}
              />
            )}

            {activeTab === 'macros' && (
              <MacroManager
                macros={macros}
                isVi={isVi}
                autoAccentEnabled={settings.autoAccentShorthand}
                onAddMacro={handleAddMacro}
                onToggleMacro={handleToggleMacro}
                onDeleteMacro={handleDeleteMacro}
                onResetMacros={handleResetMacros}
              />
            )}

            {activeTab === 'converter' && (
              <CharsetConverter isVi={isVi} defaultSourceText={editorText} />
            )}

            {activeTab === 'brand' && <BrandKitPanel isVi={isVi} />}
          </section>
        </div>
      </main>

      {/* Lightweight Floating Bottom Taskbar Dock */}
      <Taskbar
        settings={settings}
        panelVisible={panelVisible}
        onTogglePanel={() => setPanelVisible((v) => !v)}
        onUpdateSettings={updateSettings}
        onOpenTab={(tab) => setActiveTab(tab)}
        onOpenGuide={() => setGuideOpen(true)}
      />

      {/* Quick Guide Modal */}
      <GuideModal open={guideOpen} isVi={isVi} onClose={() => setGuideOpen(false)} />
    </div>
  );
}
