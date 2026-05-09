import { useState, useEffect } from 'react';
import { useStore } from '../../store/useStore';
import { getDictationSentence, Difficulty } from '../../utils/questionBank';
import { speak } from '../../utils/speech';
import { scoreExactMatch, wordSimilarity } from '../../utils/scoring';
import { Play, Send, RefreshCw, Eye, EyeOff, Volume2, CheckCircle } from 'lucide-react';

const difficulties: Difficulty[] = ['beginner', 'intermediate', 'advanced'];

export default function DictationPractice() {
  const { darkMode, addWritingScore } = useStore();
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner');
  const [sentence, setSentence] = useState<{ id: string; text: string; difficulty: Difficulty } | null>(null);
  const [typed, setTyped] = useState('');
  const [played, setPlayed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    isExact: boolean;
    wordAnalysis: ReturnType<typeof wordSimilarity>;
    feedback: string;
  } | null>(null);

  const card = darkMode ? 'bg-surface-card/80 border-glass-border' : 'bg-white border-gray-200';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';

  const loadSentence = () => {
    const s = getDictationSentence(difficulty);
    setSentence(s as any);
    setTyped('');
    setPlayed(false);
    setSubmitted(false);
    setShowOriginal(false);
    setResult(null);
  };

  useEffect(() => {
    loadSentence();
  }, [difficulty]);

  const playSentence = () => {
    if (sentence) {
      speak(sentence.text, 0.85); // Slightly slower for dictation
      setPlayed(true);
    }
  };

  const handleSubmit = () => {
    if (!typed.trim() || !sentence) return;
    
    const exactResult = scoreExactMatch(sentence.text, typed);
    const wordAnalysis = wordSimilarity(sentence.text, typed);
    
    setResult({
      score: exactResult.score,
      isExact: exactResult.isExactMatch,
      wordAnalysis,
      feedback: exactResult.feedback,
    });
    setSubmitted(true);
    
    addWritingScore({
      id: Date.now().toString(),
      type: 'Dictation',
      grammar: exactResult.score,
      vocabulary: exactResult.score,
      clarity: exactResult.score,
      structure: exactResult.score,
      overall: exactResult.score,
      date: new Date().toISOString(),
    });
  };

  const nextSentence = () => {
    loadSentence();
  };

  // Render typed text with word-by-word highlighting
  const renderComparison = () => {
    if (!result || !sentence) return null;
    
    const origWords = sentence.text.split(/\s+/);
    const typedWords = typed.split(/\s+/);
    
    return (
      <div className="space-y-4">
        <div>
          <p className={`text-xs ${muted} mb-2`}>Original:</p>
          <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{sentence.text}</p>
        </div>
        <div>
          <p className={`text-xs ${muted} mb-2`}>Your typing:</p>
          <p className="text-sm">
            {typedWords.map((word, i) => {
              const origWord = origWords[i]?.toLowerCase().replace(/[^\w]/g, '') || '';
              const typedWord = word.toLowerCase().replace(/[^\w]/g, '');
              const isCorrect = origWord === typedWord;
              return (
                <span key={i} className={isCorrect ? 'text-neon-green' : 'text-red-400 bg-red-500/20 rounded px-0.5'}>
                  {word}{' '}
                </span>
              );
            })}
          </p>
        </div>
      </div>
    );
  };

  if (!sentence) {
    return <div className={`text-center p-8 ${muted}`}>Loading...</div>;
  }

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
                  ? 'bg-gradient-to-r from-neon-pink to-rose-500 text-white shadow-lg'
                  : darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className={`${card} border rounded-2xl p-6 space-y-5`}>
        {/* Difficulty badge */}
        <div className="flex items-center justify-between">
          <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${
            sentence.difficulty === 'beginner' ? 'bg-green-500/15 text-green-400' :
            sentence.difficulty === 'intermediate' ? 'bg-yellow-500/15 text-yellow-400' :
            'bg-red-500/15 text-red-400'
          }`}>
            {sentence.difficulty}
          </span>
        </div>

        {/* Play button */}
        {!submitted && (
          <div className="text-center py-6">
            <button
              onClick={playSentence}
              className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto shadow-xl hover:scale-105 transition-transform ${
                played ? 'bg-gradient-to-br from-neon-green to-teal-500 glow-green' : 'bg-gradient-to-br from-neon-pink to-rose-500 glow-pink'
              }`}
            >
              {played ? <Volume2 size={32} className="text-white" /> : <Play size={32} className="text-white ml-1" />}
            </button>
            <p className={`mt-3 text-sm ${muted}`}>
              {played ? 'Click again to replay' : 'Click to hear the sentence'}
            </p>
          </div>
        )}

        {/* Show/hide original toggle */}
        {!submitted && played && (
          <button onClick={() => setShowOriginal(!showOriginal)} className={`flex items-center gap-2 text-sm ${muted}`}>
            {showOriginal ? <EyeOff size={14} /> : <Eye size={14} />}
            {showOriginal ? 'Hide' : 'Peek at'} original text (penalty)
          </button>
        )}

        {showOriginal && !submitted && (
          <div className={`p-3 rounded-lg text-sm ${darkMode ? 'bg-yellow-500/10 text-yellow-300' : 'bg-yellow-50 text-yellow-700'}`}>
            ⚠️ {sentence.text}
          </div>
        )}

        {/* Input area */}
        {!submitted && (
          <>
            <textarea
              value={typed}
              onChange={e => setTyped(e.target.value)}
              placeholder={played ? "Type what you heard..." : "Listen to the sentence first..."}
              disabled={!played}
              rows={3}
              className={`w-full p-4 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-brand-500/50 resize-none ${
                darkMode ? 'bg-surface-elevated border-glass-border text-white placeholder-gray-500 disabled:opacity-50' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400 disabled:opacity-50'
              }`}
            />

            <button
              onClick={handleSubmit}
              disabled={!typed.trim() || !played}
              className={`w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 ${
                typed.trim() && played ? 'bg-gradient-to-r from-neon-pink to-rose-500 hover:opacity-90' : 'bg-gray-400 cursor-not-allowed'
              }`}
            >
              <Send size={16} /> Check Answer
            </button>
          </>
        )}

        {/* Results */}
        {submitted && result && (
          <div className="space-y-4">
            {/* Score display */}
            <div className="text-center">
              <div className={`w-24 h-24 mx-auto rounded-full flex flex-col items-center justify-center ${
                result.isExact ? 'bg-neon-green/20' : result.score >= 80 ? 'bg-neon-green/15' : result.score >= 60 ? 'bg-yellow-500/20' : 'bg-red-500/20'
              }`}>
                {result.isExact ? (
                  <CheckCircle size={40} className="text-neon-green" />
                ) : (
                  <span className="text-3xl font-bold">{result.score}%</span>
                )}
              </div>
              <p className={`text-lg font-semibold mt-2 ${result.isExact ? 'text-neon-green' : ''}`}>
                {result.isExact ? 'Perfect Match! 🎯' : result.score >= 80 ? 'Almost there!' : result.score >= 60 ? 'Good try!' : 'Keep practicing!'}
              </p>
              <p className={`text-sm ${muted}`}>{result.feedback}</p>
            </div>

            {/* Word comparison */}
            {renderComparison()}

            {/* Missing/wrong words */}
            {result.wordAnalysis.missingWords.length > 0 && (
              <div className={`p-3 rounded-lg ${darkMode ? 'bg-red-500/10' : 'bg-red-50'}`}>
                <p className={`text-xs ${muted} mb-1`}>Missing words:</p>
                <p className="text-sm text-red-400">{result.wordAnalysis.missingWords.join(', ')}</p>
              </div>
            )}

            {result.wordAnalysis.wrongWords.length > 0 && (
              <div className={`p-3 rounded-lg ${darkMode ? 'bg-yellow-500/10' : 'bg-yellow-50'}`}>
                <p className={`text-xs ${muted} mb-1`}>Corrections needed:</p>
                <div className="text-sm">
                  {result.wordAnalysis.wrongWords.map((w, i) => (
                    <span key={i} className="mr-2">
                      <span className="text-red-400 line-through">{w.actual}</span>
                      {' → '}
                      <span className="text-neon-green">{w.expected}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={nextSentence}
              className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-neon-pink to-rose-500 flex items-center justify-center gap-2"
            >
              <RefreshCw size={16} /> Next Sentence
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
