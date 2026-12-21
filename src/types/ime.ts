export type Charset =
  | 'Unicode'
  | 'TCVN3'
  | 'VNI_WINDOWS'
  | 'UNICODE_NFD'
  | 'VIQR';

export type InputMethod = 'Telex' | 'VNI' | 'SimpleTelex' | 'VIQR';

export type SwitchKey = 'CTRL_SHIFT' | 'ALT_Z';

export type WorkspaceTab = 'editor' | 'memory' | 'macros' | 'converter' | 'brand';

export interface ImeSettings {
  vietnameseMode: boolean; // true = V, false = E
  charset: Charset;
  inputMethod: InputMethod;
  switchKey: SwitchKey;
  freeToneMarking: boolean; // Cho phép gõ tự do
  modernToneRule: boolean; // Đặt dấu oà, uý (thay vì òa, úy)
  useClipboardForUnicode: boolean; // Luôn sử dụng clipboard cho unicode
  spellCheck: boolean; // Bật kiểm tra chính tả
  autoRestoreWrongWord: boolean; // Tự động khôi phục phím với từ sai
  showFeedbackToast: boolean; // Hiện thông báo phản hồi
  enableMacros: boolean; // Cho phép gõ tắt
  enableMacrosInEnglish: boolean; // Cho phép gõ tắt cả khi tắt tiếng Việt
  autoAccentShorthand: boolean; // Tự động thêm dấu khi gõ tắt
  rememberFrequentWords: boolean; // Ghi nhớ từ hay dùng
  openDialogOnStart: boolean; // Bật hội thoại này khi khởi động
  vietnameseInterface: boolean; // Giao diện tiếng Việt
}

export interface MacroEntry {
  id: string;
  trigger: string;
  replacement: string;
  enabled: boolean;
  isDefault?: boolean;
}

export interface WordMemoryEntry {
  id: string;
  phrase: string;
  count: number;
  lastUsed: number;
  pinned?: boolean;
}

export interface ImeFeedback {
  id: number;
  kind: 'macro' | 'auto-accent' | 'restore' | 'mode' | 'info';
  message: string;
}

export interface SpellIssue {
  word: string;
  start: number;
  end: number;
  reason: string;
  suggestions: string[];
}
