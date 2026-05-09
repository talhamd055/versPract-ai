/**
 * Speech Recognition, TTS, and evaluation wrappers.
 */

import {
  evaluateSpokenResponse as evaluateSpeaking,
  evaluateOpenResponse as evaluateOpen,
  type SpeakingScoreResult,
} from './scoring';

// ============== SPEECH RECOGNITION ==============

export function startListening(
  onResult: (text: string) => void,
  onEnd?: () => void,
  onError?: (err: string) => void,
): { stop: () => void } | null {
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SR) {
    onError?.('Speech recognition not supported. Use Chrome.');
    return null;
  }
  const recognition = new SR();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.continuous = false;

  recognition.onresult = (event: any) => onResult(event.results[0][0].transcript);
  recognition.onend = () => onEnd?.();
  recognition.onerror = (event: any) => onError?.(event.error);
  recognition.start();
  return { stop: () => recognition.stop() };
}

// ============== TEXT-TO-SPEECH ==============

export function speak(text: string, rate = 0.95, pitch = 1, onEnd?: () => void) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = rate;
  u.pitch = pitch;
  const voices = window.speechSynthesis.getVoices();
  const v =
    voices.find((v) => v.name.includes('Google') && v.lang.startsWith('en')) ||
    voices.find((v) => v.lang.startsWith('en-US')) ||
    voices.find((v) => v.lang.startsWith('en'));
  if (v) u.voice = v;
  u.onend = () => onEnd?.();
  window.speechSynthesis.speak(u);
}

export function stopSpeaking() {
  window.speechSynthesis?.cancel();
}

// ============== EVALUATION WRAPPERS ==============

/** Full result shape consumed by ScoreCard */
interface EvalResult {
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
  details: SpeakingScoreResult['details'];
}

function toEvalResult(r: SpeakingScoreResult): EvalResult {
  return {
    pronunciation: r.pronunciation,
    fluency: r.fluency,
    grammar: r.grammar,
    vocabulary: r.vocabulary,
    confidence: r.confidence,
    overall: r.overall,
    feedback: r.feedback,
    isExactMatch: r.isExactMatch,
    matchedWords: r.matchedWords,
    missedWords: r.missedWords,
    details: r.details,
  };
}

/**
 * Evaluate spoken response against an expected sentence.
 */
export function evaluateResponse(
  expected: string,
  spoken: string,
  _module = 'speaking',
): EvalResult {
  return toEvalResult(evaluateSpeaking(expected, spoken));
}

/**
 * Evaluate open-ended spoken response (no single correct answer).
 */
export function evaluateOpenResponse(
  spoken: string,
  minDuration = 30,
  keywords: string[] = [],
  _module = 'open-speaking',
): EvalResult & { wordCount: number; speakingTime: number } {
  const r = evaluateOpen(spoken, {
    minWords: Math.round(minDuration * 2),
    keywords,
  });
  const words = spoken.split(/\s+/).filter(Boolean);
  return {
    ...toEvalResult(r),
    wordCount: words.length,
    speakingTime: Math.round(words.length / 2.5),
  };
}
