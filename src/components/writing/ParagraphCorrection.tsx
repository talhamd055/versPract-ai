import { useState, useEffect } from 'react';
import { useStore } from '../../store/useStore';
import { getCorrection, CorrectionQuestion, Difficulty } from '../../utils/questionBank';
import { wordSimilarity, normalizeText } from '../../utils/scoring';
import { CheckCircle, RefreshCw, Eye, Sparkles } from 'lucide-react';

const difficulties: Difficulty[] = ['beginner', 'intermediate', 'advanced'];

function evaluateCorrection(incorrect: string, userCorrected: string, correct: string) {
  // Normalize texts for comparison
  const normUser = normalizeText(userCorrected);
  const normCorrect = normalizeText(correct);
  
  // Check if user made the exact correct corrections
  if (normUser === normCorrect) {
    return { score: 100, isExact: true, feedback: 'Perfect! All errors corrected correctly. 🎯' };
  }
  
  // Calculate how many corrections were made correctly
  const wordSim = wordSimilarity(correct, userCorrected);
  
  // Also check similarity between user's correction and correct version
  const incorrectWords = normalizeText(incorrect, { removePunctuation: true }).split(/\s+/);
  const correctWords = normalizeText(correct, { removePunctuation: true }).split(/\s+/);
  const userWords = normalizeText(userCorrected, { removePunctuation: true }).split(/\s+/);
  
  // Count how many errors were fixed
  let errorsCaught = 0;
  let totalErrors = 0;
  
  correctWords.forEach((correctWord, i) => {
    const incorrectWord = incorrectWords[i] || '';
    const userWord = userWords[i] || '';
    
    if (correctWord !== incorrectWord) {
      // This position had an error in original
      totalErrors++;
      if (userWord === correctWord) {
        errorsCaught++;
      }
    }
  });
  
  const correctionRate = totalErrors > 0 ? (errorsCaught / totalErrors) * 100 : 100;
  const score = Math.round((correctionRate * 0.6) + (wordSim.similarity * 0.4));
  
  let feedback = '';
  if (score >= 90) {
    feedback = `Excellent! ${errorsCaught}/${totalErrors} errors fixed correctly.`;
  } else if (score >= 70) {
    feedback = `Good effort! ${errorsCaught}/${totalErrors} errors fixed. Review the missed ones.`;
  } else if (score >= 50) {
    feedback = `Partial success. ${errorsCaught}/${totalErrors} errors fixed. Keep practicing!`;
  } else {
    feedback = `${errorsCaught}/${totalErrors} errors fixed. Review the correct version carefully.`;
  }
  
  return { score, isExact: false, feedback, errorsCaught, totalErrors };
}

export default function ParagraphCorrection() {
  const { darkMode, addWritingScore } = useStore();
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner');
  const [question, setQuestion] = useState<CorrectionQuestion | null>(null);
  const [corrected, setCorrected] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [showCorrect, setShowCorrect] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof evaluateCorrection> | null>(null);

  const card = darkMode ? 'bg-surface-card/80 border-glass-border' : 'bg-white border-gray-200';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';

  const loadQuestion = () => {
    const q = getCorrection(difficulty) as CorrectionQuestion;
    setQuestion(q);
    setCorrected('');
    setSubmitted(false);
    setShowCorrect(false);
    setResult(null);
  };

  useEffect(() => {
    loadQuestion();
  }, [difficulty]);

  const startEditing = () => {
    if (question) {
      setCorrected(question.incorrect);
    }
  };

  const handleSubmit = () => {
    if (!corrected.trim() || !question) return;
    const res = evaluateCorrection(question.incorrect, corrected, question.correct);
    setResult(res);
    setSubmitted(true);
    addWritingScore({
      id: Date.now().toString(),
      type: 'Paragraph Correction',
      grammar: res.score,
      vocabulary: res.score,
      clarity: res.score,
      structure: res.score,
      overall: res.score,
      date: new Date().toISOString(),
    });
  };

  const nextParagraph = () => {
    loadQuestion();
  };

  if (!question) {
    return <div className={`text-center p-8 ${muted}`}>Loading...</div>;
  }

  // Render errors list
  const renderErrors = () => (
    <div className="space-y-2">
      <p className="font-semibold text-sm">Errors to fix:</p>
      <div className="flex flex-wrap gap-2">
        {question.errors.map((err, i) => {
          const [wrong, right] = err.split('→').map(s => s.trim());
          return (
            <span key={i} className={`text-xs px-2 py-1 rounded-lg ${darkMode ? 'bg-white/5' : 'bg-gray-100'}`}>
              <span className="text-red-400 line-through">{wrong}</span>
              {' → '}
              <span className="text-neon-green">{right}</span>
            </span>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Difficulty selector */}
      <div className={`${card} border rounded-xl p-4`}>
        <p className={`text-sm font-medium mb-3 ${muted}`}>Difficulty</p>
        <div className="flex gap-2">
          {difficulties.map(d => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={`flex-1 py-2 rounded-xl text-sm font-semibold capitalize transition-all ${
                difficulty === d
                  ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-lg'
                  : darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className={`${card} border rounded-2xl p-6 space-y-5`}>
        {/* Header */}
        <div className="flex items-center justify-between">
          <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${
            question.difficulty === 'beginner' ? 'bg-green-500/15 text-green-400' :
            question.difficulty === 'intermediate' ? 'bg-yellow-500/15 text-yellow-400' :
            'bg-red-500/15 text-red-400'
          }`}>
            {question.difficulty}
          </span>
          <span className={`text-xs ${muted}`}>
            {question.errors.length} errors to fix
          </span>
        </div>

        {!corrected && !submitted && (
          <>
            {/* Original paragraph */}
            <div>
              <p className={`text-xs ${muted} mb-2`}>Original paragraph with errors:</p>
              <div className={`p-4 rounded-xl leading-relaxed ${darkMode ? 'bg-red-500/5 border border-red-500/20' : 'bg-red-50 border border-red-200'}`}>
                <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{question.incorrect}</p>
              </div>
            </div>

            {/* Instructions */}
            <div className={`p-3 rounded-lg ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
              <p className={`text-sm ${muted}`}>
                📝 Read the paragraph above and correct all grammar, spelling, and punctuation errors.
              </p>
            </div>

            <button
              onClick={startEditing}
              className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-emerald-500 to-green-600 flex items-center justify-center gap-2"
            >
              <Sparkles size={16} /> Start Correcting
            </button>
          </>
        )}

        {/* Editing mode */}
        {corrected && !submitted && (
          <>
            <div>
              <p className={`text-xs ${muted} mb-2`}>Correct the paragraph below:</p>
              <textarea
                value={corrected}
                onChange={e => setCorrected(e.target.value)}
                rows={6}
                className={`w-full p-4 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-brand-500/50 resize-none leading-relaxed ${
                  darkMode ? 'bg-surface-elevated border-glass-border text-white' : 'bg-gray-50 border-gray-300 text-gray-900'
                }`}
              />
            </div>

            <button
              onClick={handleSubmit}
              className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-emerald-500 to-green-600"
            >
              Check Corrections
            </button>
          </>
        )}

        {/* Results */}
        {submitted && result && (
          <div className="space-y-5">
            {/* Score */}
            <div className="text-center">
              <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center ${
                result.isExact || result.score >= 90 ? 'bg-neon-green/20' : 
                result.score >= 70 ? 'bg-yellow-500/20' : 'bg-red-500/20'
              }`}>
                {result.isExact ? (
                  <CheckCircle size={40} className="text-neon-green" />
                ) : (
                  <span className="text-3xl font-bold">{result.score}%</span>
                )}
              </div>
              <p className="mt-2 font-bold text-lg">
                {result.isExact ? 'Perfect! 🎯' : 
                 result.score >= 80 ? 'Great job!' : 
                 result.score >= 50 ? 'Good effort!' : 'Keep practicing!'}
              </p>
              <p className={`text-sm ${muted}`}>{result.feedback}</p>
            </div>

            {/* Show correct toggle */}
            <button
              onClick={() => setShowCorrect(!showCorrect)}
              className={`w-full py-2 rounded-lg flex items-center justify-center gap-2 ${darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'}`}
            >
              <Eye size={16} /> {showCorrect ? 'Hide' : 'Show'} Correct Version
            </button>

            {showCorrect && (
              <div>
                <p className={`text-xs ${muted} mb-2`}>Correct paragraph:</p>
                <div className={`p-4 rounded-xl ${darkMode ? 'bg-neon-green/5 border border-neon-green/20' : 'bg-green-50 border border-green-200'}`}>
                  <p className={`text-sm leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{question.correct}</p>
                </div>
              </div>
            )}

            {/* Errors list */}
            {renderErrors()}

            <button
              onClick={nextParagraph}
              className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-emerald-500 to-green-600 flex items-center justify-center gap-2"
            >
              <RefreshCw size={16} /> Next Paragraph
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
