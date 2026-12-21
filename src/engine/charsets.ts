import type { Charset } from '../types/ime';

// Canonical Unicode Vietnamese characters (lowercase + uppercase, 134 chars)
const UNICODE_CHARS = [
  'a', 'à', 'á', 'ả', 'ã', 'ạ',
  'ă', 'ằ', 'ắ', 'ẳ', 'ẵ', 'ặ',
  'â', 'ầ', 'ấ', 'ẩ', 'ẫ', 'ậ',
  'e', 'è', 'é', 'ẻ', 'ẽ', 'ẹ',
  'ê', 'ề', 'ế', 'ể', 'ễ', 'ệ',
  'i', 'ì', 'í', 'ỉ', 'ĩ', 'ị',
  'o', 'ò', 'ó', 'ỏ', 'õ', 'ọ',
  'ô', 'ồ', 'ố', 'ổ', 'ỗ', 'ộ',
  'ơ', 'ờ', 'ớ', 'ở', 'ỡ', 'ợ',
  'u', 'ù', 'ú', 'ủ', 'ũ', 'ụ',
  'ư', 'ừ', 'ứ', 'ử', 'ữ', 'ự',
  'y', 'ỳ', 'ý', 'ỷ', 'ỹ', 'ỵ',
  'đ',
  'A', 'À', 'Á', 'Ả', 'Ã', 'Ạ',
  'Ă', 'Ằ', 'Ắ', 'Ẳ', 'Ẵ', 'Ặ',
  'Â', 'Ầ', 'Ấ', 'Ẩ', 'Ẫ', 'Ậ',
  'E', 'È', 'É', 'Ẻ', 'Ẽ', 'Ẹ',
  'Ê', 'Ề', 'Ế', 'Ể', 'Ễ', 'Ệ',
  'I', 'Ì', 'Í', 'Ỉ', 'Ĩ', 'Ị',
  'O', 'Ò', 'Ó', 'Ỏ', 'Õ', 'Ọ',
  'Ô', 'Ồ', 'Ố', 'Ổ', 'Ỗ', 'Ộ',
  'Ơ', 'Ờ', 'Ớ', 'Ở', 'Ỡ', 'Ợ',
  'U', 'Ù', 'Ú', 'Ủ', 'Ũ', 'Ụ',
  'Ư', 'Ừ', 'Ứ', 'Ử', 'Ữ', 'Ự',
  'Y', 'Ỳ', 'Ý', 'Ỷ', 'Ỹ', 'Ỵ',
  'Đ',
];

// Authentic TCVN3 (ABC) 1-byte Windows-1252 glyph mapping
const TCVN3_CHARS = [
  'a', 'µ', '¸', '¶', '·', '¹',
  '¨', '»', '¾', '¼', '½', 'Æ',
  '©', 'Ç', 'Ê', 'È', 'É', 'Ë',
  'e', 'Ì', 'Ð', 'Î', 'Ï', 'Ñ',
  'ª', 'Ò', 'Õ', 'Ó', 'Ô', 'Ö',
  'i', '×', 'Ý', 'Ø', 'Ü', 'Þ',
  'o', 'ß', 'ã', 'á', 'â', 'ä',
  '«', 'å', 'è', 'æ', 'ç', 'é',
  '¬', 'ê', 'í', 'ë', 'ì', 'î',
  'u', 'ï', 'ó', 'ñ', 'ò', 'ô',
  '­', 'õ', 'ø', 'ö', '÷', 'ù',
  'y', 'ú', 'ý', 'û', 'ü', 'þ',
  '®',
  // Uppercase in TCVN3 only has base modified forms; accented capitals fall back to lowercase glyph positions
  'A', 'µ', '¸', '¶', '·', '¹',
  '¡', '»', '¾', '¼', '½', 'Æ',
  '¢', 'Ç', 'Ê', 'È', 'É', 'Ë',
  'E', 'Ì', 'Ð', 'Î', 'Ï', 'Ñ',
  '£', 'Ò', 'Õ', 'Ó', 'Ô', 'Ö',
  'I', '×', 'Ý', 'Ø', 'Ü', 'Þ',
  'O', 'ß', 'ã', 'á', 'â', 'ä',
  '¤', 'å', 'è', 'æ', 'ç', 'é',
  '¥', 'ê', 'í', 'ë', 'ì', 'î',
  'U', 'ï', 'ó', 'ñ', 'ò', 'ô',
  '¦', 'õ', 'ø', 'ö', '÷', 'ù',
  'Y', 'ú', 'ý', 'û', 'ü', 'þ',
  '§',
];

// Authentic VNI Windows 2-byte glyph mapping
const VNI_CHARS = [
  'a', 'aø', 'aù', 'aû', 'aõ', 'aï',
  'aê', 'aè', 'aé', 'aú', 'aü', 'aë',
  'aâ', 'aà', 'aá', 'aẩ', 'aã', 'aä',
  'e', 'eø', 'eù', 'eû', 'eõ', 'eï',
  'eâ', 'eà', 'eá', 'eẩ', 'eã', 'eä',
  'i', 'ì', 'í', 'æ', 'ó', 'ò',
  'o', 'oø', 'où', 'oû', 'oõ', 'oï',
  'oâ', 'oà', 'oá', 'oẩ', 'oã', 'oä',
  'ô', 'ôø', 'ôù', 'ôû', 'ôõ', 'ôï',
  'u', 'uø', 'uù', 'uû', 'uõ', 'uï',
  'ö', 'öø', 'öù', 'öû', 'öõ', 'öï',
  'y', 'yø', 'yù', 'yû', 'yõ', 'î',
  'ñ',
  'A', 'AØ', 'AÙ', 'AÛ', 'AÕ', 'AÏ',
  'AÊ', 'AÈ', 'AÉ', 'AÚ', 'AÜ', 'AË',
  'AÂ', 'AÀ', 'AÁ', 'AẨ', 'AÃ', 'AÄ',
  'E', 'EØ', 'EÙ', 'EÛ', 'EÕ', 'EÏ',
  'EÂ', 'EÀ', 'EÁ', 'EẨ', 'EÃ', 'EÄ',
  'I', 'Ì', 'Í', 'Æ', 'Ó', 'Ò',
  'O', 'OØ', 'OÙ', 'OÛ', 'OÕ', 'OÏ',
  'OÂ', 'OÀ', 'OÁ', 'OẨ', 'OÃ', 'OÄ',
  'Ô', 'ÔØ', 'ÔÙ', 'ÔÛ', 'ÔÕ', 'ÔÏ',
  'U', 'UØ', 'UÙ', 'UÛ', 'UÕ', 'UÏ',
  'Ö', 'ÖØ', 'ÖÙ', 'ÖÛ', 'ÖÕ', 'ÖÏ',
  'Y', 'YØ', 'YÙ', 'YÛ', 'YÕ', 'Î',
  'Ñ',
];

// Standard VIQR ASCII representation
const VIQR_CHARS = [
  'a', 'a`', "a'", 'a?', 'a~', 'a.',
  'a(', 'a(`', "a('", 'a(?', 'a(~', 'a(.',
  'a^', 'a^`', "a^'", 'a^?', 'a^~', 'a^.',
  'e', 'e`', "e'", 'e?', 'e~', 'e.',
  'e^', 'e^`', "e^'", 'e^?', 'e^~', 'e^.',
  'i', 'i`', "i'", 'i?', 'i~', 'i.',
  'o', 'o`', "o'", 'o?', 'o~', 'o.',
  'o^', 'o^`', "o^'", 'o^?', 'o^~', 'o^.',
  'o+', 'o+`', "o+'", 'o+?', 'o+~', 'o+.',
  'u', 'u`', "u'", 'u?', 'u~', 'u.',
  'u+', 'u+`', "u+'", 'u+?', 'u+~', 'u+.',
  'y', 'y`', "y'", 'y?', 'y~', 'y.',
  'dd',
  'A', 'A`', "A'", 'A?', 'A~', 'A.',
  'A(', 'A(`', "A('", 'A(?', 'A(~', 'A(.',
  'A^', 'A^`', "A^'", 'A^?', 'A^~', 'A^.',
  'E', 'E`', "E'", 'E?', 'E~', 'E.',
  'E^', 'E^`', "E^'", 'E^?', 'E^~', 'E^.',
  'I', 'I`', "I'", 'I?', 'I~', 'I.',
  'O', 'O`', "O'", 'O?', 'O~', 'O.',
  'O^', 'O^`', "O^'", 'O^?', 'O^~', 'O^.',
  'O+', 'O+`', "O+'", 'O+?', 'O+~', 'O+.',
  'U', 'U`', "U'", 'U?', 'U~', 'U.',
  'U+', 'U+`', "U+'", 'U+?', 'U+~', 'U+.',
  'Y', 'Y`', "Y'", 'Y?', 'Y~', 'Y.',
  'DD',
];

const uniToTcvn3 = new Map<string, string>();
const tcvn3ToUni = new Map<string, string>();
const uniToVni = new Map<string, string>();
const uniToViqr = new Map<string, string>();

// Build lookup maps
for (let i = 0; i < UNICODE_CHARS.length; i++) {
  const u = UNICODE_CHARS[i];
  const t = TCVN3_CHARS[i];
  const v = VNI_CHARS[i];
  const q = VIQR_CHARS[i];
  uniToTcvn3.set(u, t);
  if (!tcvn3ToUni.has(t)) {
    tcvn3ToUni.set(t, u);
  }
  uniToVni.set(u, v);
  uniToViqr.set(u, q);
}

// Sorted longest-first pairs for decoding multi-char encodings (VNI / VIQR)
const vniDecodePairs: Array<[string, string]> = UNICODE_CHARS.map((u, idx) => [VNI_CHARS[idx], u] as [string, string])
  .filter(([code, u]) => code !== u)
  .sort((a, b) => b[0].length - a[0].length);

const viqrDecodePairs: Array<[string, string]> = UNICODE_CHARS.map((u, idx) => [VIQR_CHARS[idx], u] as [string, string])
  .filter(([code, u]) => code !== u)
  .sort((a, b) => b[0].length - a[0].length);

export function toUnicode(text: string, from: Charset): string {
  if (!text) return '';
  if (from === 'Unicode') return text.normalize('NFC');
  if (from === 'UNICODE_NFD') return text.normalize('NFC');

  if (from === 'TCVN3') {
    let out = '';
    for (const ch of text) {
      out += tcvn3ToUni.get(ch) ?? ch;
    }
    return out;
  }

  if (from === 'VNI_WINDOWS') {
    let result = text;
    for (const [vniSeq, uniChar] of vniDecodePairs) {
      if (result.includes(vniSeq)) {
        result = result.split(vniSeq).join(uniChar);
      }
    }
    return result;
  }

  if (from === 'VIQR') {
    let result = text;
    for (const [viqrSeq, uniChar] of viqrDecodePairs) {
      if (result.includes(viqrSeq)) {
        result = result.split(viqrSeq).join(uniChar);
      }
    }
    return result;
  }

  return text;
}

export function fromUnicode(text: string, to: Charset): string {
  if (!text) return '';
  const nfc = text.normalize('NFC');
  if (to === 'Unicode') return nfc;
  if (to === 'UNICODE_NFD') return nfc.normalize('NFD');

  if (to === 'TCVN3') {
    let out = '';
    for (const ch of nfc) {
      out += uniToTcvn3.get(ch) ?? ch;
    }
    return out;
  }

  if (to === 'VNI_WINDOWS') {
    let out = '';
    for (const ch of nfc) {
      out += uniToVni.get(ch) ?? ch;
    }
    return out;
  }

  if (to === 'VIQR') {
    let out = '';
    for (const ch of nfc) {
      out += uniToViqr.get(ch) ?? ch;
    }
    return out;
  }

  return nfc;
}

export function convertCharset(text: string, from: Charset, to: Charset): string {
  if (from === to) return text;
  const uni = toUnicode(text, from);
  return fromUnicode(uni, to);
}

export function stripVietnameseDiacritics(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

export function toSentenceCase(text: string): string {
  const lower = text.toLocaleLowerCase('vi-VN');
  return lower.replace(/(^\s*|[.!?]\s+|\n\s*)(\p{L})/gu, (_, prefix: string, letter: string) => {
    return prefix + letter.toLocaleUpperCase('vi-VN');
  });
}

export function toTitleCase(text: string): string {
  return text
    .toLocaleLowerCase('vi-VN')
    .replace(/(^|\s)(\p{L})/gu, (_, prefix: string, letter: string) => {
      return prefix + letter.toLocaleUpperCase('vi-VN');
    });
}

export const CHARSET_OPTIONS: Array<{ value: Charset; label: string; shortLabel: string }> = [
  { value: 'Unicode', label: 'Unicode', shortLabel: 'Unicode' },
  { value: 'TCVN3', label: 'TCVN3 (ABC)', shortLabel: 'TCVN3' },
  { value: 'VNI_WINDOWS', label: 'VNI Windows', shortLabel: 'VNI Win' },
  { value: 'UNICODE_NFD', label: 'Unicode tổ hợp', shortLabel: 'NFD' },
  { value: 'VIQR', label: 'VIQR', shortLabel: 'VIQR' },
];
