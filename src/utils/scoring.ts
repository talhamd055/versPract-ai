/**
 * VersPract AI — Professional Scoring Engine v3
 *
 * Design principles:
 *   1. Exact match → 100%. Nothing else can reach 100 unless truly perfect.
 *   2. Wrong / random / empty answers → very low or 0.
 *   3. Partial credit proportional to measurable accuracy, never generous.
 *   4. Every score is traceable: every deduction has a named reason.
 *   5. No Math.random() anywhere. Fully deterministic.
 */

// ============== DEBUG ==============
const DEBUG = typeof window !== 'undefined' && (window as any).__VERSPRACT_DEBUG__;

function dbg(tag: string, data: Record<string, unknown>) {
  if (DEBUG) console.log(`%c[Score:${tag}]`, 'color:#818cf8;font-weight:bold', data);
}

// ============== TEXT HELPERS ==============

/** Strip to lower-case tokens, collapse spaces, optionally keep punctuation */
export function normalizeText(
  text: string,
  opts: { removePunctuation?: boolean; lowercase?: boolean; removeExtraSpaces?: boolean; keepApostrophes?: boolean } = {},
): string {
  const { removePunctuation = false, lowercase = true, removeExtraSpaces = true, keepApostrophes = true } = opts;
  let s = text.trim();
  if (removeExtraSpaces) s = s.replace(/\s+/g, ' ');
  if (removePunctuation) {
    s = keepApostrophes ? s.replace(/[^\w\s']/g, '') : s.replace(/[^\w\s]/g, '');
  }
  if (lowercase) s = s.toLowerCase();
  return s;
}

export function tokenize(text: string): string[] {
  return normalizeText(text, { removePunctuation: true }).split(/\s+/).filter(Boolean);
}

// ============== LEVENSHTEIN ==============

export function levenshteinDistance(a: string, b: string): number {
  const la = a.length, lb = b.length;
  if (la === 0) return lb;
  if (lb === 0) return la;
  const dp: number[] = Array.from({ length: lb + 1 }, (_, j) => j);
  for (let i = 1; i <= la; i++) {
    let prev = i;
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const val = Math.min(dp[j] + 1, prev + 1, dp[j - 1] + cost);
      dp[j - 1] = prev;
      prev = val;
    }
    dp[lb] = prev;
  }
  return dp[lb];
}

export function charSimilarity(a: string, b: string): number {
  const na = normalizeText(a, { removePunctuation: true });
  const nb = normalizeText(b, { removePunctuation: true });
  if (na === nb) return 100;
  if (!na.length || !nb.length) return 0;
  return Math.max(0, Math.round((1 - levenshteinDistance(na, nb) / Math.max(na.length, nb.length)) * 100));
}

// ============== FILLER / HESITATION ==============

const FILLERS = ['um', 'uh', 'uhh', 'umm', 'hmm', 'hm', 'er', 'err', 'ah', 'like', 'you know', 'basically', 'actually', 'so', 'well'];

export function detectFillers(text: string): { fillers: string[]; count: number; ratio: number } {
  const words = tokenize(text);
  const found: string[] = [];
  const lower = text.toLowerCase();
  FILLERS.forEach(f => {
    const regex = new RegExp(`\\b${f}\\b`, 'gi');
    const matches = lower.match(regex);
    if (matches) matches.forEach(() => found.push(f));
  });
  return { fillers: found, count: found.length, ratio: words.length > 0 ? found.length / words.length : 0 };
}

// ============== WORD-BY-WORD COMPARISON ==============

export interface WordComparison {
  expectedTokens: string[];
  actualTokens: string[];
  matched: string[];
  wrong: { pos: number; expected: string; got: string }[];
  missing: string[];
  extra: string[];
  accuracy: number;   // 0-100 matched / expected
  orderScore: number; // 0-100 longest ordered subsequence / expected
}

export function compareWords(expected: string, actual: string): WordComparison {
  const expTok = tokenize(expected);
  const actTok = tokenize(actual);

  // Build match map: for each expected word find best match in actual
  const usedActual = new Set<number>();
  const matched: string[] = [];
  const wrong: { pos: number; expected: string; got: string }[] = [];
  const missing: string[] = [];

  expTok.forEach((ew, i) => {
    const ai = actTok.indexOf(ew);
    if (actTok[i] === ew && !usedActual.has(i)) {
      // Same position → best case
      matched.push(ew);
      usedActual.add(i);
    } else if (ai !== -1 && !usedActual.has(ai)) {
      // Exists elsewhere (out of order)
      matched.push(ew);
      usedActual.add(ai);
    } else if (actTok[i] !== undefined) {
      // Position has a different word
      wrong.push({ pos: i, expected: ew, got: actTok[i] });
      usedActual.add(i);
    } else {
      missing.push(ew);
    }
  });

  const extra = actTok.filter((_, i) => !usedActual.has(i));

  // Accuracy: proportion of expected words that appeared
  const accuracy = expTok.length > 0 ? Math.round((matched.length / expTok.length) * 100) : (actTok.length === 0 ? 100 : 0);

  // Order score: length of longest common subsequence / expected length
  let orderScore = 100;
  if (expTok.length > 0 && actTok.length > 0) {
    // LCS length
    const m = expTok.length, n = actTok.length;
    const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 1; i <= m; i++)
      for (let j = 1; j <= n; j++)
        dp[i][j] = expTok[i - 1] === actTok[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    orderScore = Math.round((dp[m][n] / m) * 100);
  }

  return { expectedTokens: expTok, actualTokens: actTok, matched, wrong, missing, extra, accuracy, orderScore };
}

// ============== PENALTY HELPERS ==============

export interface Penalty { reason: string; points: number; category: string }

function pen(arr: Penalty[], reason: string, points: number, category: string) {
  if (points > 0) arr.push({ reason, points, category });
}

// ============== EXACT-MATCH SCORING (fill-blank, dictation, arrange) ==============

export interface ScoreResult {
  score: number;
  isCorrect: boolean;
  isExactMatch: boolean;
  feedback: string;
  details: {
    comparison: WordComparison;
    charSimilarity: number;
    penalties: Penalty[];
  };
}

export function isExactMatch(expected: string, actual: string): boolean {
  return normalizeText(expected, { removePunctuation: true }) === normalizeText(actual, { removePunctuation: true });
}

/**
 * Score for exercises with a single correct answer.
 * 100 ONLY when isExactMatch. Otherwise proportional to word accuracy, clamped.
 */
export function scoreExactMatch(expected: string, actual: string): ScoreResult {
  const penalties: Penalty[] = [];

  if (!actual || !actual.trim()) {
    return {
      score: 0, isCorrect: false, isExactMatch: false,
      feedback: 'No answer provided.',
      details: { comparison: compareWords(expected, ''), charSimilarity: 0, penalties: [{ reason: 'Empty answer', points: 100, category: 'content' }] },
    };
  }

  const exact = isExactMatch(expected, actual);
  if (exact) {
    const cmp = compareWords(expected, actual);
    return {
      score: 100, isCorrect: true, isExactMatch: true,
      feedback: 'Perfect! Exactly correct. 🎯',
      details: { comparison: cmp, charSimilarity: 100, penalties: [] },
    };
  }

  const cmp = compareWords(expected, actual);
  const cs = charSimilarity(expected, actual);

  // Start from word accuracy
  let score = cmp.accuracy;

  // Penalize order problems
  if (cmp.orderScore < 100) {
    const p = Math.round((100 - cmp.orderScore) * 0.35);
    score = Math.max(0, score - p);
    pen(penalties, `Word order issues (${cmp.orderScore}% correct order)`, p, 'grammar');
  }

  // Penalize wrong words
  if (cmp.wrong.length > 0) {
    const p = Math.min(cmp.wrong.length * 12, 40);
    score = Math.max(0, score - p);
    pen(penalties, `Incorrect words: ${cmp.wrong.map(w => `"${w.got}" → "${w.expected}"`).join(', ')}`, p, 'vocabulary');
  }

  // Penalize extra words
  if (cmp.extra.length > 0) {
    const p = Math.min(cmp.extra.length * 5, 15);
    score = Math.max(0, score - p);
    pen(penalties, `Extra words: ${cmp.extra.join(', ')}`, p, 'fluency');
  }

  // Penalize missing words
  if (cmp.missing.length > 0) {
    const p = Math.min(cmp.missing.length * 10, 40);
    score = Math.max(0, score - p);
    pen(penalties, `Missing words: ${cmp.missing.join(', ')}`, p, 'content');
  }

  // Ensure never 100 when not exact
  score = Math.min(score, 97);

  let feedback: string;
  if (score >= 90) feedback = 'Almost perfect — a tiny difference.';
  else if (score >= 75) feedback = 'Good — some words need correction.';
  else if (score >= 50) feedback = 'Partial match. Review the correct answer.';
  else if (score > 0) feedback = 'Many mistakes. Study the correct answer.';
  else feedback = 'Incorrect answer.';

  if (cmp.missing.length > 0 && cmp.missing.length <= 3)
    feedback += ` Missing: "${cmp.missing.join('", "')}"`;
  if (cmp.wrong.length > 0 && cmp.wrong.length <= 2)
    feedback += ` Fix: ${cmp.wrong.map(w => `"${w.got}" → "${w.expected}"`).join(', ')}`;

  const result: ScoreResult = { score: Math.round(score), isCorrect: score >= 90, isExactMatch: false, feedback, details: { comparison: cmp, charSimilarity: cs, penalties } };
  dbg('exactMatch', { expected, actual, result });
  return result;
}

// ============== FILL-IN-THE-BLANK ==============

export function scoreFillBlank(expected: string, actual: string): { score: number; isCorrect: boolean; feedback: string } {
  const ne = normalizeText(expected, { removePunctuation: true });
  const na = normalizeText(actual, { removePunctuation: true });
  if (!na) return { score: 0, isCorrect: false, feedback: 'No answer provided.' };
  if (ne === na) return { score: 100, isCorrect: true, feedback: 'Correct! ✓' };
  const sim = charSimilarity(expected, actual);
  if (sim >= 85) return { score: 75, isCorrect: false, feedback: `Almost — check spelling. Answer: "${expected}"` };
  if (sim >= 60) return { score: 40, isCorrect: false, feedback: `Close but not right. Answer: "${expected}"` };
  return { score: 0, isCorrect: false, feedback: `Incorrect. Answer: "${expected}"` };
}

// ============== SPEAKING EVALUATION ==============

export interface SpeakingScoreResult {
  pronunciation: number;
  fluency: number;
  grammar: number;
  vocabulary: number;
  confidence: number;
  overall: number;
  feedback: string;
  isExactMatch: boolean;
  matchedWords: string[];
  missedWords: string[];
  details: {
    comparison: WordComparison;
    penalties: Penalty[];
    fillerInfo: ReturnType<typeof detectFillers>;
    wordAccuracy: number;
    charSim: number;
  };
}

/**
 * Evaluate spoken response against an expected sentence.
 *
 * Scoring philosophy:
 *   – Pronunciation derived from word accuracy (the transcript IS the pronunciation).
 *   – Fluency: completeness + filler-word penalty.
 *   – Grammar: word-order (LCS).
 *   – Vocabulary: correct word usage, penalize wrong words.
 *   – Confidence: completeness + low filler usage.
 *   – Each dimension independently calculated; overall is weighted average.
 *   – Exact match → all 100. Wrong/random → each dimension low.
 */
export function evaluateSpokenResponse(expected: string, spoken: string): SpeakingScoreResult {
  const penalties: Penalty[] = [];

  // ---- empty ----
  if (!spoken || !spoken.trim()) {
    const cmp = compareWords(expected, '');
    return {
      pronunciation: 0, fluency: 0, grammar: 0, vocabulary: 0, confidence: 0, overall: 0,
      feedback: 'No speech detected. Please try again.',
      isExactMatch: false, matchedWords: [], missedWords: tokenize(expected),
      details: { comparison: cmp, penalties: [{ reason: 'No speech', points: 100, category: 'all' }], fillerInfo: { fillers: [], count: 0, ratio: 0 }, wordAccuracy: 0, charSim: 0 },
    };
  }

  const cmp = compareWords(expected, spoken);
  const exact = isExactMatch(expected, spoken);
  const cs = charSimilarity(expected, spoken);
  const fillerInfo = detectFillers(spoken);
  const expLen = cmp.expectedTokens.length;
  const actLen = cmp.actualTokens.length;

  // ===== PRONUNCIATION (30%) =====
  let pronunciation: number;
  if (exact) { pronunciation = 100; }
  else {
    // Core: word accuracy
    pronunciation = cmp.accuracy;
    // Wrong words are worse for pronunciation than missing words
    if (cmp.wrong.length > 0) {
      const p = Math.min(cmp.wrong.length * 8, 30);
      pronunciation = Math.max(0, pronunciation - p);
      pen(penalties, `Mispronounced/wrong words (${cmp.wrong.length})`, p, 'pronunciation');
    }
  }

  // ===== FLUENCY (20%) =====
  let fluency: number;
  if (exact) { fluency = 100; }
  else {
    // Completeness ratio
    const completeness = expLen > 0 ? Math.min(actLen / expLen, 1) : (actLen === 0 ? 1 : 0);
    fluency = Math.round(completeness * 90);

    // Too short
    if (completeness < 0.5) {
      pen(penalties, 'Response too short', Math.round((1 - completeness) * 40), 'fluency');
    }
    // Too long (lots of extra words)
    if (actLen > expLen * 1.5) {
      const p = Math.min(Math.round((actLen / expLen - 1) * 20), 20);
      fluency = Math.max(0, fluency - p);
      pen(penalties, 'Too many extra words', p, 'fluency');
    }
    // Filler penalty
    if (fillerInfo.count > 0) {
      const p = Math.min(fillerInfo.count * 5, 20);
      fluency = Math.max(0, fluency - p);
      pen(penalties, `Filler words detected: ${fillerInfo.fillers.slice(0, 4).join(', ')}`, p, 'fluency');
    }
  }

  // ===== GRAMMAR (20%) =====
  let grammar: number;
  if (exact) { grammar = 100; }
  else {
    grammar = cmp.orderScore;
    if (grammar < 70) {
      pen(penalties, `Word order significantly off (${grammar}%)`, 100 - grammar, 'grammar');
    }
  }

  // ===== VOCABULARY (20%) =====
  let vocabulary: number;
  if (exact) { vocabulary = 100; }
  else {
    vocabulary = cmp.accuracy;
    if (cmp.wrong.length > 0) {
      const p = Math.min(cmp.wrong.length * 10, 35);
      vocabulary = Math.max(0, vocabulary - p);
      pen(penalties, `Wrong word choices (${cmp.wrong.length})`, p, 'vocabulary');
    }
    if (cmp.missing.length > 0) {
      pen(penalties, `Missing words: ${cmp.missing.slice(0, 4).join(', ')}`, cmp.missing.length * 5, 'vocabulary');
    }
  }

  // ===== CONFIDENCE (10%) =====
  let confidence: number;
  if (exact) { confidence = 100; }
  else {
    const completeness = expLen > 0 ? Math.min(actLen / expLen, 1) : 0;
    confidence = Math.round(completeness * 80);
    // Filler words reduce confidence
    if (fillerInfo.ratio > 0.15) {
      const p = Math.min(Math.round(fillerInfo.ratio * 60), 25);
      confidence = Math.max(0, confidence - p);
      pen(penalties, 'High filler-word ratio → low confidence', p, 'confidence');
    }
    // Very short = very low confidence
    if (actLen < 3 && expLen > 5) {
      confidence = Math.min(confidence, 30);
      pen(penalties, 'Very short response', 40, 'confidence');
    }
  }

  // ===== OVERALL =====
  const overall = Math.round(
    pronunciation * 0.30 +
    fluency * 0.20 +
    grammar * 0.20 +
    vocabulary * 0.20 +
    confidence * 0.10,
  );

  // ===== FEEDBACK =====
  let feedback: string;
  if (exact) feedback = 'Excellent! Perfect match! 🌟';
  else if (overall >= 90) feedback = 'Great job! Nearly perfect. 👏';
  else if (overall >= 75) feedback = 'Good — a few words to improve.';
  else if (overall >= 55) feedback = 'Fair attempt. Practice the highlighted words.';
  else if (overall >= 30) feedback = 'Needs work. Listen carefully and try again.';
  else feedback = 'Incorrect — review the expected answer.';

  if (!exact && cmp.missing.length > 0 && cmp.missing.length <= 3)
    feedback += ` Missing: "${cmp.missing.join('", "')}"`;
  if (!exact && cmp.wrong.length > 0 && cmp.wrong.length <= 2)
    feedback += ` Fix: ${cmp.wrong.map(w => `"${w.got}"→"${w.expected}"`).join(', ')}`;

  const result: SpeakingScoreResult = {
    pronunciation, fluency, grammar, vocabulary, confidence, overall, feedback,
    isExactMatch: exact, matchedWords: cmp.matched, missedWords: cmp.missing,
    details: { comparison: cmp, penalties, fillerInfo, wordAccuracy: cmp.accuracy, charSim: cs },
  };
  dbg('speaking', { expected, spoken, result });
  return result;
}

// ============== OPEN-RESPONSE EVALUATION ==============

/**
 * Score an open-ended response (no single correct answer).
 * Focus: length, vocabulary diversity, keyword coverage, sentence quality, fillers.
 */
export function evaluateOpenResponse(
  spoken: string,
  opts: { minWords?: number; keywords?: string[] } = {},
): SpeakingScoreResult {
  const { minWords = 20, keywords = [] } = opts;
  const penalties: Penalty[] = [];

  if (!spoken || !spoken.trim()) {
    return {
      pronunciation: 0, fluency: 0, grammar: 0, vocabulary: 0, confidence: 0, overall: 0,
      feedback: 'No speech detected.',
      isExactMatch: false, matchedWords: [], missedWords: [],
      details: { comparison: compareWords('', ''), penalties: [{ reason: 'Empty', points: 100, category: 'all' }], fillerInfo: { fillers: [], count: 0, ratio: 0 }, wordAccuracy: 0, charSim: 0 },
    };
  }

  const words = tokenize(spoken);
  const wc = words.length;
  const uniq = new Set(words);
  const fillerInfo = detectFillers(spoken);
  const sentences = spoken.split(/[.!?]+/).filter(s => s.trim());

  // FLUENCY — primarily length-based
  let fluency: number;
  if (wc >= minWords * 1.5) fluency = 95;
  else if (wc >= minWords) fluency = 85;
  else if (wc >= minWords * 0.6) {
    fluency = Math.round((wc / minWords) * 75);
    pen(penalties, `Short response (${wc}/${minWords} words)`, Math.round((1 - wc / minWords) * 30), 'fluency');
  } else {
    fluency = Math.round((wc / minWords) * 50);
    pen(penalties, `Very short (${wc} words)`, 50, 'fluency');
  }
  // Filler penalty
  if (fillerInfo.count > 2) {
    const p = Math.min(fillerInfo.count * 4, 15);
    fluency = Math.max(0, fluency - p);
    pen(penalties, `Filler words: ${fillerInfo.fillers.slice(0, 3).join(', ')}`, p, 'fluency');
  }

  // VOCABULARY — diversity + keyword coverage
  const diversity = uniq.size / Math.max(wc, 1);
  let vocabulary = Math.min(100, Math.round(diversity * 80 + 35));
  if (keywords.length > 0) {
    const hits = keywords.filter(k => spoken.toLowerCase().includes(k.toLowerCase())).length;
    const kwScore = Math.round((hits / keywords.length) * 25);
    vocabulary = Math.min(100, vocabulary + kwScore);
    if (hits < keywords.length) pen(penalties, `Covered ${hits}/${keywords.length} key points`, Math.round((1 - hits / keywords.length) * 15), 'vocabulary');
  }

  // GRAMMAR — basic structural checks
  let grammar = 82;
  if (sentences.length === 0 && wc > 8) {
    grammar -= 15;
    pen(penalties, 'No complete sentences', 15, 'grammar');
  }
  const avgSentLen = wc / Math.max(sentences.length, 1);
  if (avgSentLen > 35) { grammar -= 8; pen(penalties, 'Very long sentences', 8, 'grammar'); }
  if (avgSentLen < 4 && sentences.length > 1) { grammar -= 10; pen(penalties, 'Very short sentences', 10, 'grammar'); }
  if (spoken.trim()[0] !== spoken.trim()[0].toUpperCase()) { grammar -= 3; }

  // PRONUNCIATION — proxy from word count (we have no audio features)
  const pronunciation = wc >= minWords ? 82 : Math.round((wc / minWords) * 70 + 10);

  // CONFIDENCE — completeness + filler ratio
  let confidence: number;
  if (wc >= minWords * 1.5) confidence = 92;
  else if (wc >= minWords) confidence = 82;
  else if (wc >= minWords * 0.5) confidence = 60;
  else confidence = 35;
  if (fillerInfo.ratio > 0.12) {
    confidence = Math.max(0, confidence - Math.round(fillerInfo.ratio * 50));
    pen(penalties, 'High hesitation / filler ratio', Math.round(fillerInfo.ratio * 50), 'confidence');
  }

  const overall = Math.round(
    pronunciation * 0.15 + fluency * 0.25 + grammar * 0.25 + vocabulary * 0.20 + confidence * 0.15,
  );

  let feedback: string;
  if (overall >= 85) feedback = 'Excellent response! Well expressed. 🌟';
  else if (overall >= 70) feedback = 'Good response. Elaborate a bit more.';
  else if (overall >= 50) feedback = 'Decent effort — add more detail & variety.';
  else feedback = 'Try to speak more and include more details.';

  return {
    pronunciation, fluency, grammar, vocabulary, confidence, overall, feedback,
    isExactMatch: false, matchedWords: words.slice(0, 10), missedWords: [],
    details: {
      comparison: { expectedTokens: [], actualTokens: words, matched: words, wrong: [], missing: [], extra: [], accuracy: Math.min(100, Math.round((wc / minWords) * 100)), orderScore: 100 },
      penalties, fillerInfo, wordAccuracy: 0, charSim: 0,
    },
  };
}

// ============== TYPING EVALUATION ==============

export interface TypingResult {
  wpm: number;
  accuracy: number;
  errors: number;
  correctChars: number;
  totalChars: number;
  errorDetails: { position: number; expected: string; actual: string }[];
}

export function evaluateTyping(expected: string, typed: string, durationSec: number): TypingResult {
  let correct = 0, errors = 0;
  const errDetails: { position: number; expected: string; actual: string }[] = [];
  const len = Math.max(expected.length, typed.length);
  for (let i = 0; i < len; i++) {
    if (typed[i] === expected[i]) correct++;
    else { errors++; if (errDetails.length < 20) errDetails.push({ position: i, expected: expected[i] || '⏎', actual: typed[i] || '∅' }); }
  }
  const minutes = Math.max(durationSec / 60, 0.1);
  return {
    wpm: Math.max(0, Math.round((correct / 5) / minutes)),
    accuracy: typed.length > 0 ? Math.round((correct / Math.max(typed.length, expected.length)) * 100) : 0,
    errors, correctChars: correct, totalChars: expected.length, errorDetails: errDetails,
  };
}

// ============== WRITING EVALUATION ==============

export interface WritingResult {
  grammar: number; vocabulary: number; structure: number; clarity: number; tone: number; overall: number;
  feedback: string;
  issues: { type: string; message: string; severity: 'low' | 'medium' | 'high' }[];
}

export function evaluateWriting(
  content: string,
  opts: { type?: 'email' | 'essay' | 'sentence'; minWords?: number; requiredElements?: string[] } = {},
): WritingResult {
  const { type = 'essay', minWords = 50, requiredElements = [] } = opts;
  const issues: WritingResult['issues'] = [];
  if (!content?.trim()) return { grammar: 0, vocabulary: 0, structure: 0, clarity: 0, tone: 0, overall: 0, feedback: 'No content.', issues: [{ type: 'content', message: 'Empty', severity: 'high' }] };

  const words = tokenize(content);
  const wc = words.length;
  const sentences = content.split(/[.!?]+/).filter(s => s.trim());
  const paragraphs = content.split(/\n\n+/).filter(p => p.trim());
  const uniq = new Set(words);

  // GRAMMAR
  let grammar = 88;
  if (content.trim()[0] !== content.trim()[0].toUpperCase()) { grammar -= 8; issues.push({ type: 'grammar', message: 'Start with a capital letter', severity: 'medium' }); }
  if (!/[.!?]\s*$/.test(content.trim())) { grammar -= 8; issues.push({ type: 'grammar', message: 'End with punctuation', severity: 'medium' }); }
  if (content.includes(' i ') || content.startsWith('i ')) { grammar -= 8; issues.push({ type: 'grammar', message: 'Capitalize "I"', severity: 'high' }); }
  if (/\s{3,}/.test(content)) { grammar -= 3; issues.push({ type: 'grammar', message: 'Extra spaces', severity: 'low' }); }

  // VOCABULARY
  const diversity = uniq.size / Math.max(wc, 1);
  let vocabulary = Math.min(100, Math.round(diversity * 85 + 35));
  if (requiredElements.length > 0) {
    const found = requiredElements.filter(e => content.toLowerCase().includes(e.toLowerCase()));
    if (found.length < requiredElements.length) {
      vocabulary -= Math.round((1 - found.length / requiredElements.length) * 20);
      issues.push({ type: 'content', message: `Cover all points (${found.length}/${requiredElements.length})`, severity: 'medium' });
    }
  }

  // STRUCTURE
  let structure = 85;
  if (type === 'email') {
    if (!/^(dear|hello|hi|good\s*(morning|afternoon|evening))/im.test(content)) { structure -= 18; issues.push({ type: 'structure', message: 'Add a greeting', severity: 'high' }); }
    if (!/(regards|sincerely|thank|best|warm)/im.test(content)) { structure -= 18; issues.push({ type: 'structure', message: 'Add a closing', severity: 'high' }); }
  }
  if (type === 'essay' && paragraphs.length < 2 && wc > 80) { structure -= 12; issues.push({ type: 'structure', message: 'Use paragraphs', severity: 'medium' }); }
  const avgSL = wc / Math.max(sentences.length, 1);
  if (avgSL < 5 && wc > 20) { structure -= 8; issues.push({ type: 'structure', message: 'Sentences too short', severity: 'low' }); }
  if (avgSL > 40) { structure -= 8; issues.push({ type: 'structure', message: 'Sentences too long', severity: 'low' }); }

  // CLARITY
  let clarity = 85;
  if (wc < minWords) { clarity -= Math.round((1 - wc / minWords) * 35); issues.push({ type: 'length', message: `Need ${minWords} words (have ${wc})`, severity: 'medium' }); }

  // TONE
  let tone = 90;
  const informalPatterns = ['u', 'ur', 'pls', 'plz', 'thx', 'gonna', 'wanna', 'gotta', 'lol', 'btw', 'omg', 'idk'];
  const foundInf = informalPatterns.filter(p => new RegExp(`\\b${p}\\b`, 'i').test(content));
  if (foundInf.length) { tone -= foundInf.length * 12; issues.push({ type: 'tone', message: `Informal: ${foundInf.join(', ')}`, severity: 'high' }); }
  if (/[!?]{2,}/.test(content)) { tone -= 8; issues.push({ type: 'tone', message: 'Excessive punctuation', severity: 'low' }); }

  const overall = Math.round(grammar * 0.25 + vocabulary * 0.20 + structure * 0.25 + clarity * 0.15 + tone * 0.15);
  let feedback: string;
  if (overall >= 85) feedback = 'Excellent writing! 🌟';
  else if (overall >= 70) feedback = 'Good — address highlighted issues.';
  else if (overall >= 50) feedback = 'Needs improvement.';
  else feedback = 'Significant work needed.';

  return {
    grammar: Math.max(0, Math.min(100, grammar)),
    vocabulary: Math.max(0, Math.min(100, vocabulary)),
    structure: Math.max(0, Math.min(100, structure)),
    clarity: Math.max(0, Math.min(100, clarity)),
    tone: Math.max(0, Math.min(100, tone)),
    overall: Math.max(0, Math.min(100, overall)),
    feedback, issues,
  };
}

// ============== WORD SIMILARITY EXPORT ==============

export function wordSimilarity(expected: string, actual: string) {
  const c = compareWords(expected, actual);
  return { similarity: c.accuracy, matchedWords: c.matched, missingWords: c.missing, extraWords: c.extra, wrongWords: c.wrong.map(w => ({ expected: w.expected, actual: w.got })) };
}
