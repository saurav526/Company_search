// Cleans queries, expands abbreviations like Pvt/Ltd, generates Indian phonetic keys, and fixes CIN OCR typos.
const MODIFIER_SYNONYMS: Record<string, string> = {
  pvt: 'private',
  pvte: 'private',
  priv: 'private',
  private: 'private',
  ltd: 'limited',
  lmtd: 'limited',
  lim: 'limited',
  limited: 'limited',
  ind: 'india',
  india: 'india',
  co: 'company',
  comp: 'company',
};

const MODIFIER_SET = new Set(['private', 'limited', 'india', 'company']);

const STOP_NOISE_WORDS = new Set([
  'the',
  'of',
  'and',
  'for',
  'in',
  'with',
  'to',
  'a',
  'an',
  'please',
  'find',
  'search',
  'check',
  'company',
  'cin',
  'number',
  'status',
  'details',
  'verify',
  'registered',
  'formerly',
  'old',
  'name',
  'located',
  'incorporated',
]);

/**
 * Normalizes punctuation, whitespace, "&", and common Indian corporate legal abbreviations.
 */
export function normalizeText(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['"`.,()/\\_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return '';

  return cleaned
    .split(' ')
    .map((tok) => MODIFIER_SYNONYMS[tok] ?? tok)
    .join(' ');
}

export interface TokenBreakdown {
  normalized: string;
  allTokens: string[];
  coreTokens: string[];
  modifiers: string[];
  compactCore: string;
}

export function tokenizeCompanyText(input: string): TokenBreakdown {
  const normalized = normalizeText(input);
  if (!normalized) {
    return {
      normalized: '',
      allTokens: [],
      coreTokens: [],
      modifiers: [],
      compactCore: '',
    };
  }

  const allTokens = normalized.split(' ').filter(Boolean);
  const coreTokens: string[] = [];
  const modifiers: string[] = [];

  for (const token of allTokens) {
    if (MODIFIER_SET.has(token)) {
      modifiers.push(token);
    } else if (token !== 'and') {
      coreTokens.push(token);
    }
  }

  return {
    normalized,
    allTokens,
    coreTokens,
    modifiers,
    compactCore: coreTokens.join(''),
  };
}

/**
 * Phonetic / transliteration key tuned for Indian corporate names and English sector words.
 * Examples:
 *  - "Vasundhara" and "Vasundhra" -> "vsndr"
 *  - "Westbrooke" and "Westbrook" -> "wstbrk"
 *  - "Harbourly" and "Harborly"   -> "hrbrli"
 *  - "Aarohan" and "Arohan"       -> "arhn"
 *  - "Sahyadriya" and "Sahyadri"  -> "shdri"
 *  - "Zephyrus" and "Zefirus"     -> "sfrs"
 */
export function indianPhoneticKey(word: string): string {
  let w = word.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!w) return '';
  if (/^\d+$/.test(w)) return w;

  // Common Indian & UK/US spelling variants before consonant skeleton reduction
  w = w
    .replace(/our/g, 'or')
    .replace(/ph/g, 'f')
    .replace(/qu/g, 'kw')
    .replace(/ck/g, 'k')
    .replace(/x/g, 'ks')
    .replace(/z/g, 's')
    .replace(/w/g, 'v')
    .replace(/c(?=[eiy])/g, 's')
    .replace(/c/g, 'k')
    .replace(/dh/g, 'd')
    .replace(/bh/g, 'b')
    .replace(/kh/g, 'k')
    .replace(/gh/g, 'g')
    .replace(/th/g, 't')
    .replace(/sh/g, 's')
    .replace(/iya$/g, 'i')
    .replace(/ia$/g, 'i')
    .replace(/ca$/g, 'k')
    .replace(/e$/g, '');

  // Collapse double vowels & letters
  w = w
    .replace(/aa+/g, 'a')
    .replace(/ee+/g, 'i')
    .replace(/oo+/g, 'u')
    .replace(/(.)\1+/g, '$1');

  if (w.length <= 2) return w;

  // Preserve leading vowel if present, preserve trailing 'i' (e.g. Sahyadri / Harbourly),
  // and drop medial vowels + medial 'y' so vowel omissions like Vasundhra/Vasundhara and Zefirus/Zephyrus unify cleanly.
  const first = w[0];
  const last = w[w.length - 1];
  const middle = w.slice(1, -1).replace(/[aeiouy]/g, '');
  const end = /[aeou]/.test(last) ? '' : last === 'y' ? 'i' : last;

  return `${first}${middle}${end}`.replace(/(.)\1+/g, '$1');
}

export function cleanCin(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/**
 * Normalizes common OCR / human lookalike characters inside a CIN query.
 */
export function ocrNormalizeCin(cin: string): string {
  const clean = cleanCin(cin);
  if (clean.length < 6) return clean;
  return clean
    .split('')
    .map((ch, idx) => {
      // Positions expecting digits in standard 21-char CIN: 1..5, 8..11, 15..20
      const expectsDigit =
        (idx >= 1 && idx <= 5) ||
        (idx >= 8 && idx <= 11) ||
        (idx >= 15 && idx <= 20);
      if (expectsDigit) {
        if (ch === 'O' || ch === 'Q') return '0';
        if (ch === 'I' || ch === 'L') return '1';
        if (ch === 'S') return '5';
        if (ch === 'B') return '8';
        if (ch === 'Z') return '2';
      } else {
        if (ch === '0') return 'O';
        if (ch === '1') return 'I';
      }
      return ch;
    })
    .join('');
}

const FULL_CIN_IN_TEXT_RE = /\b[LU]\d{5}[A-Z]{2}\d{4}P[LT]C\d{6}\b/i;
const REG_TAIL_IN_TEXT_RE = /\b1\d{5}\b/;

export function extractCinFromLongText(raw: string): string | null {
  const m = FULL_CIN_IN_TEXT_RE.exec(raw);
  if (m) return m[0].toUpperCase();
  const tail = REG_TAIL_IN_TEXT_RE.exec(raw);
  if (tail) return tail[0];
  return null;
}

/**
 * For very long pasted queries (e.g. an email or legal paragraph), strip English filler words
 * while preserving company-like tokens and numbers up to a bounded token cap.
 */
export function condenseLongQuery(raw: string, maxChars = 140, maxTokens = 10): string {
  const normalized = normalizeText(raw.slice(0, 1200));
  if (!normalized) return '';
  const tokens = normalized.split(' ').filter(Boolean);
  const meaningful = tokens.filter((t) => !STOP_NOISE_WORDS.has(t));
  const chosen = (meaningful.length > 0 ? meaningful : tokens).slice(0, maxTokens);
  return chosen.join(' ').slice(0, maxChars).trim();
}
