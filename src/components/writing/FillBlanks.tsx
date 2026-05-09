import { useState, useEffect } from 'react';
import { useStore } from '../../store/useStore';
import { getFillBlank, FillBlankQuestion, Difficulty } from '../../utils/questionBank';
import { scoreFillBlank } from '../../utils/scoring';
import { CheckCircle, XCircle, RefreshCw, Lightbulb } from 'lucide-react';

const difficulties: Difficulty[] = ['beginner', 'intermediate', 'advanced'];

export default function FillBlanks() {
  const { darkMode, addWritingScore } = useStore();
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner');
  const [question, setQuestion] = useState<FillBlankQuestion | null>(null);
  const [answer, setAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [result, setResult] = useState<{ score: number; isCorrect: boolean; feedback: string } | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAttempted, setTotalAttempted] = useState(0);

  const card = darkMode ? 'bg-surface-card/80 border-glass-border' : 'bg-white border-gray-200';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';

  const loadQuestion = () => {
    const q = getFillBlank(difficulty);
    setQuestion(q as FillBlankQuestion);
    setAnswer('');
    setSubmitted(false);
    setShowHint(false);
    setResult(null);
  };

  useEffect(() => {
    loadQuestion();
  }, [difficulty]);

  const handleSubmit = () => {
    if (!answer.trim() || !question) return;
    const scoreResult = scoreFillBlank(question.answer, answer);
    setResult(scoreResult);
    setSubmitted(true);
    setTotalAttempted(t => t + 1);
    if (scoreResult.isCorrect) {
      setCorrectCount(c => c + 1);
    }
  };

  const nextExercise = () => {
    // Save score periodically
    if (totalAttempted > 0 && totalAttempted % 5 === 0) {
      const score = Math.round((correctCount / totalAttempted) * 100);
      addWritingScore({
        id: Date.now().toString(),
        type: 'Fill in the Blanks',
        grammar: score,
        vocabulary: score,
        clarity: score,
        structure: score,
        overall: score,
        date: new Date().toISOString(),
      });
    }
    loadQuestion();
  };

  if (!question) {
    return <div className={`text-center p-8 ${muted}`}>Loading question...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Difficulty selector */}
      <div className={`${card} border rounded-xl p-4`}>
        <div className="flex items-center justify-between mb-3">
          <p className={`text-sm font-medium ${muted}`}>Difficulty</p>
          <span className={`text-sm font-medium ${correctCount > 0 ? 'text-neon-green' : muted}`}>
            Score: {correctCount}/{totalAttempted}
          </span>
        </div>
        <div className="flex gap-2">
          {difficulties.map(d => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={`flex-1 py-2 rounded-xl text-sm font-semibold capitalize transition-all ${
                difficulty === d
                  ? 'bg-gradient-to-r from-brand-500 to-neon-green text-white shadow-lg'
                  : darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className={`${card} border rounded-2xl p-6 space-y-5`}>
        {/* Type badge */}
        <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${
          question.type === 'grammar' ? 'bg-brand-500/15 text-brand-400' :
          question.type === 'vocabulary' ? 'bg-neon-green/15 text-neon-green' :
          question.type === 'tense' ? 'bg-neon-purple/15 text-neon-purple' :
          'bg-neon-orange/15 text-neon-orange'
        }`}>
          {question.type}
        </span>

        {/* Sentence with blank */}
        <p className={`text-lg leading-relaxed ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
          {question.text.split('___')[0]}
          <span className={`inline-block min-w-24 px-2 py-1 mx-1 border-b-2 text-center font-medium ${
            submitted
              ? result?.isCorrect
                ? 'border-neon-green text-neon-green bg-neon-green/10'
                : 'border-red-400 text-red-400 bg-red-400/10'
              : 'border-brand-400'
          }`}>
            {submitted ? (result?.isCorrect ? answer : `${answer} → ${question.answer}`) : answer || '?'}
          </span>
          {question.text.split('___')[1]?.split('(')[0]}
        </p>

        {/* Options */}
        {!submitted && question.options.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {question.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => setAnswer(opt)}
                className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                  answer === opt
                    ? 'bg-brand-500 text-white border-brand-500'
                    : darkMode
                      ? 'border-white/20 hover:bg-white/10'
                      : 'border-gray-300 hover:bg-gray-100'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        )}

        {/* Or type manually */}
        {!submitted && (
          <div>
            <p className={`text-xs ${muted} mb-2`}>Or type your answer:</p>
            <input
              type="text"
              value={answer}
              onChange={e => setAnswer(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              placeholder="Type here..."
              className={`w-full px-4 py-3 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-brand-500/50 ${
                darkMode ? 'bg-surface-elevated border-glass-border text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'
              }`}
            />
          </div>
        )}

        {/* Hint */}
        {!submitted && !showHint && (
          <button onClick={() => setShowHint(true)} className={`flex items-center gap-1 text-xs ${muted}`}>
            <Lightbulb size={12} /> Need a hint?
          </button>
        )}
        {showHint && !submitted && (
          <div className={`p-3 rounded-lg text-sm ${darkMode ? 'bg-yellow-500/10 text-yellow-300' : 'bg-yellow-50 text-yellow-700'}`}>
            💡 {question.type === 'grammar' ? 'Check subject-verb agreement' : 
                question.type === 'tense' ? 'Look for time indicators in the sentence' : 
                question.type === 'preposition' ? 'Think about common word combinations' :
                'Consider what part of speech is needed'}
          </div>
        )}

        {/* Submit button */}
        {!submitted && (
          <button
            onClick={handleSubmit}
            disabled={!answer.trim()}
            className={`w-full py-3 rounded-xl font-semibold text-white ${
              answer.trim() ? 'bg-gradient-to-r from-brand-500 to-neon-green hover:opacity-90' : 'bg-gray-400 cursor-not-allowed'
            }`}
          >
            Check Answer
          </button>
        )}

        {/* Result */}
        {submitted && result && (
          <div className="space-y-4">
            <div className={`flex items-center gap-3 p-4 rounded-xl ${
              result.isCorrect ? 'bg-neon-green/10 border border-neon-green/30' : 'bg-red-500/10 border border-red-500/30'
            }`}>
              {result.isCorrect ? (
                <CheckCircle size={24} className="text-neon-green" />
              ) : (
                <XCircle size={24} className="text-red-400" />
              )}
              <div>
                <p className={`font-semibold ${result.isCorrect ? 'text-neon-green' : 'text-red-400'}`}>
                  {result.isCorrect ? '✓ Correct! 100%' : 'Not quite right'}
                </p>
                <p className={`text-sm ${muted}`}>{result.feedback}</p>
              </div>
            </div>

            {/* Explanation */}
            <div className={`p-4 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
              <p className="font-semibold text-sm mb-1">📚 Explanation:</p>
              <p className={`text-sm ${muted}`}>{question.explanation}</p>
            </div>

            <button
              onClick={nextExercise}
              className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-500 to-neon-green flex items-center justify-center gap-2"
            >
              <RefreshCw size={16} /> Next Question
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
