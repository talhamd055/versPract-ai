import { useState } from 'react';
import { useStore } from '../store/useStore';
import { ChevronDown, ChevronUp, AlertTriangle, CheckCircle, Info } from 'lucide-react';

interface Penalty {
  reason: string;
  points: number;
  category: string;
}

interface Props {
  pronunciation: number;
  fluency: number;
  grammar: number;
  vocabulary: number;
  confidence: number;
  overall: number;
  feedback: string;
  onContinue?: () => void;
  isExactMatch?: boolean;
  matchedWords?: string[];
  missedWords?: string[];
  details?: {
    comparison?: {
      wrong?: { expected: string; got: string; pos: number }[];
      missing?: string[];
      extra?: string[];
      accuracy?: number;
      orderScore?: number;
    };
    penalties?: Penalty[];
    fillerInfo?: { fillers: string[]; count: number; ratio: number };
    wordAccuracy?: number;
    charSim?: number;
  };
}

function ScoreRing({ value, label, color }: { value: number; label: string; color: string }) {
  const { darkMode } = useStore();
  const circumference = 2 * Math.PI * 36;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-20 h-20">
        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="36" fill="none" strokeWidth="5"
            className={darkMode ? 'stroke-white/10' : 'stroke-gray-200'} />
          <circle cx="40" cy="40" r="36" fill="none" strokeWidth="5"
            stroke={color} strokeLinecap="round"
            strokeDasharray={circumference} strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1s ease-out' }} />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-lg font-bold ${value >= 80 ? '' : value >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>{value}</span>
        </div>
      </div>
      <span className={`text-xs font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{label}</span>
    </div>
  );
}

function getGrade(score: number): { label: string; color: string; emoji: string } {
  if (score >= 95) return { label: 'Outstanding', color: 'text-neon-green', emoji: '🌟' };
  if (score >= 85) return { label: 'Excellent', color: 'text-neon-green', emoji: '👏' };
  if (score >= 75) return { label: 'Good', color: 'text-brand-400', emoji: '👍' };
  if (score >= 60) return { label: 'Fair', color: 'text-yellow-400', emoji: '📝' };
  if (score >= 40) return { label: 'Needs Work', color: 'text-neon-orange', emoji: '💪' };
  if (score >= 20) return { label: 'Poor', color: 'text-red-400', emoji: '📖' };
  return { label: 'Very Poor', color: 'text-red-500', emoji: '🔄' };
}

export default function ScoreCard({
  pronunciation, fluency, grammar, vocabulary, confidence, overall,
  feedback, onContinue, isExactMatch, missedWords, details,
}: Props) {
  const { darkMode } = useStore();
  const [showDetails, setShowDetails] = useState(false);

  const overallColor = overall >= 85 ? '#22d3ee' : overall >= 70 ? '#818cf8' : overall >= 50 ? '#fb923c' : '#f472b6';
  const bgCard = darkMode ? 'bg-surface-card border-glass-border' : 'bg-white border-gray-200';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';
  const grade = getGrade(overall);

  const penalties = details?.penalties || [];
  const wrongWords = details?.comparison?.wrong || [];
  const missingWordsFromDetails = details?.comparison?.missing || missedWords || [];

  return (
    <div className={`${bgCard} border rounded-2xl p-6 space-y-5`}>
      {/* Exact match badge */}
      {isExactMatch && (
        <div className={`flex items-center gap-2 px-4 py-2.5 rounded-xl ${darkMode ? 'bg-neon-green/10 border border-neon-green/30' : 'bg-green-50 border border-green-200'}`}>
          <CheckCircle size={18} className="text-neon-green" />
          <span className="text-sm font-semibold text-neon-green">Perfect Match — 100%</span>
        </div>
      )}

      {/* Overall Score */}
      <div className="text-center">
        <div className="relative w-32 h-32 mx-auto mb-2">
          <svg className="w-32 h-32 -rotate-90" viewBox="0 0 128 128">
            <circle cx="64" cy="64" r="56" fill="none" strokeWidth="8"
              className={darkMode ? 'stroke-white/10' : 'stroke-gray-200'} />
            <circle cx="64" cy="64" r="56" fill="none" strokeWidth="8"
              stroke={overallColor} strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 56}
              strokeDashoffset={2 * Math.PI * 56 - (overall / 100) * 2 * Math.PI * 56}
              style={{ transition: 'stroke-dashoffset 1.5s ease-out' }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold">{overall}</span>
            <span className={`text-[10px] ${muted}`}>/100</span>
          </div>
        </div>
        <p className={`text-lg font-bold ${grade.color}`}>{grade.emoji} {grade.label}</p>
      </div>

      {/* Individual Scores */}
      <div className="flex flex-wrap justify-center gap-3">
        <ScoreRing value={pronunciation} label="Pronunciation" color="#818cf8" />
        <ScoreRing value={fluency} label="Fluency" color="#22d3ee" />
        <ScoreRing value={grammar} label="Grammar" color="#a78bfa" />
        <ScoreRing value={vocabulary} label="Vocabulary" color="#fb923c" />
        <ScoreRing value={confidence} label="Confidence" color="#f472b6" />
      </div>

      {/* Feedback */}
      <div className={`p-4 rounded-xl text-sm ${darkMode ? 'bg-white/5 text-gray-300' : 'bg-gray-50 text-gray-600'}`}>
        {feedback}
      </div>

      {/* Quick error summary (always visible when there are errors) */}
      {wrongWords.length > 0 && (
        <div className={`p-3 rounded-xl ${darkMode ? 'bg-red-500/8 border border-red-500/20' : 'bg-red-50 border border-red-100'}`}>
          <p className={`text-xs font-semibold mb-1.5 ${darkMode ? 'text-red-400' : 'text-red-600'}`}>
            <AlertTriangle size={12} className="inline mr-1 mb-0.5" />
            Word Corrections:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {wrongWords.map((w, i) => (
              <span key={i} className={`text-xs px-2 py-0.5 rounded-md ${darkMode ? 'bg-white/5' : 'bg-white'}`}>
                <span className="text-red-400 line-through">{w.got}</span>
                <span className={muted}> → </span>
                <span className="text-neon-green">{w.expected}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {missingWordsFromDetails.length > 0 && !isExactMatch && (
        <div className={`p-3 rounded-xl ${darkMode ? 'bg-yellow-500/8 border border-yellow-500/20' : 'bg-yellow-50 border border-yellow-100'}`}>
          <p className={`text-xs font-semibold mb-1 ${darkMode ? 'text-yellow-400' : 'text-yellow-700'}`}>
            Missing Words:
          </p>
          <p className={`text-xs ${darkMode ? 'text-yellow-300/80' : 'text-yellow-600'}`}>
            {missingWordsFromDetails.join(', ')}
          </p>
        </div>
      )}

      {/* Expandable details */}
      {penalties.length > 0 && (
        <button
          onClick={() => setShowDetails(!showDetails)}
          className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium ${
            darkMode ? 'bg-white/5 hover:bg-white/8 text-gray-400' : 'bg-gray-100 hover:bg-gray-200 text-gray-500'
          } transition-colors`}
        >
          <Info size={14} />
          {showDetails ? 'Hide' : 'Show'} Score Breakdown ({penalties.length} deductions)
          {showDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      )}

      {showDetails && penalties.length > 0 && (
        <div className={`rounded-xl overflow-hidden border ${darkMode ? 'border-glass-border' : 'border-gray-200'}`}>
          <div className={`px-3 py-2 text-xs font-semibold ${darkMode ? 'bg-white/5 text-gray-400' : 'bg-gray-50 text-gray-500'}`}>
            Score Deductions
          </div>
          <div className="divide-y divide-white/5">
            {penalties.map((p, i) => (
              <div key={i} className={`px-3 py-2.5 flex items-start gap-2 text-xs ${darkMode ? '' : 'bg-white'}`}>
                <span className={`font-mono font-bold text-red-400 w-8 text-right flex-shrink-0`}>-{p.points}</span>
                <div className="flex-1">
                  <span className={`${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{p.reason}</span>
                  <span className={`ml-1.5 ${muted}`}>({p.category})</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Details row */}
      {details && (details.wordAccuracy !== undefined || details.charSim !== undefined) && !isExactMatch && (
        <div className={`flex gap-3 text-xs ${muted}`}>
          {details.wordAccuracy !== undefined && details.wordAccuracy > 0 && (
            <span>Word accuracy: {details.wordAccuracy}%</span>
          )}
          {details.charSim !== undefined && details.charSim > 0 && (
            <span>Char similarity: {details.charSim}%</span>
          )}
          {details.fillerInfo && details.fillerInfo.count > 0 && (
            <span>Fillers: {details.fillerInfo.count}</span>
          )}
        </div>
      )}

      {onContinue && (
        <button
          onClick={onContinue}
          className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-500 to-neon-green hover:opacity-90 transition-opacity"
        >
          Continue Practice →
        </button>
      )}
    </div>
  );
}
