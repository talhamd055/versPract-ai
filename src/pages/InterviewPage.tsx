import { useState, useCallback } from 'react';
import { useStore } from '../store/useStore';
import { interviewQuestions } from '../data/practiceData';
import { startListening, speak, stopSpeaking, evaluateOpenResponse } from '../utils/speech';
import MicButton from '../components/MicButton';
import ScoreCard from '../components/ScoreCard';
import { ChevronRight, Play, RotateCcw } from 'lucide-react';

const modes = [
  { id: 'beginner', label: 'Beginner', emoji: '🌱', desc: 'Simple interview questions', color: 'from-green-500 to-emerald-500' },
  { id: 'intermediate', label: 'Intermediate', emoji: '📈', desc: 'Professional scenarios', color: 'from-brand-500 to-brand-600' },
  { id: 'advanced', label: 'Advanced', emoji: '🚀', desc: 'Complex leadership questions', color: 'from-purple-500 to-purple-600' },
  { id: 'call-center', label: 'Call Center', emoji: '📞', desc: 'Customer call practice', color: 'from-neon-orange to-orange-600' },
  { id: 'customer-support', label: 'Customer Support', emoji: '🎧', desc: 'International support', color: 'from-neon-pink to-rose-600' },
];

type Phase = 'select' | 'greeting' | 'question' | 'recording' | 'result' | 'done';

export default function InterviewPage() {
  const { darkMode, addScore, interviewMode, setInterviewMode } = useStore();
  const [phase, setPhase] = useState<Phase>('select');
  const [qIndex, setQIndex] = useState(0);
  const [recording, setRecording] = useState(false);
  const [spokenText, setSpokenText] = useState('');
  const [scores, setScores] = useState<any[]>([]);
  const [currentScore, setCurrentScore] = useState<any>(null);

  const card = darkMode ? 'bg-surface-card/80 border-glass-border' : 'bg-white border-gray-200';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';
  const questions = interviewQuestions[interviewMode] || interviewQuestions.beginner;

  const startInterview = useCallback((mode: string) => {
    setInterviewMode(mode);
    setPhase('greeting');
    setQIndex(0);
    setScores([]);
    setCurrentScore(null);
    setSpokenText('');
    const greeting = `Hello! Welcome to your ${mode.replace('-', ' ')} interview session. I will ask you a series of questions. Please answer clearly and naturally. Let's begin.`;
    speak(greeting, 0.95, 1, () => {
      setPhase('question');
      setTimeout(() => {
        speak(interviewQuestions[mode]?.[0] || questions[0]);
      }, 500);
    });
  }, [setInterviewMode, questions]);

  const startRecording = useCallback(() => {
    setRecording(true);
    setSpokenText('');
    startListening(
      (text) => { setSpokenText(text); },
      () => {
        setRecording(false);
      },
      () => {
        setRecording(false);
      }
    );
  }, []);

  const stopRecording = useCallback(() => {
    setRecording(false);
    // The speech recognition will fire onResult which sets spokenText
    // Speech recognition will fire onResult which sets spokenText via state
  }, []);

  const handleSubmitAnswer = useCallback(() => {
    if (!spokenText.trim()) return;
    const result = evaluateOpenResponse(spokenText, 15);
    setCurrentScore(result);
    setScores(prev => [...prev, result]);
    setPhase('result');
    
    // Provide voice feedback
    const fb = result.overall >= 80 ? 'Excellent answer!' : result.overall >= 60 ? 'Good response.' : 'Let me give you some tips.';
    speak(fb);

    addScore({
      id: Date.now().toString(),
      type: 'interview',
      module: `Interview - ${interviewMode} Q${qIndex + 1}`,
      pronunciation: result.pronunciation,
      fluency: result.fluency,
      grammar: result.grammar,
      vocabulary: result.vocabulary,
      confidence: result.confidence,
      overall: result.overall,
      feedback: result.feedback,
      date: new Date().toISOString(),
    });
  }, [spokenText, addScore, interviewMode, qIndex]);

  const nextQuestion = useCallback(() => {
    const nextIdx = qIndex + 1;
    if (nextIdx >= questions.length) {
      setPhase('done');
      speak('Great job! You have completed this interview session. Review your scores to see your progress.');
      return;
    }
    setQIndex(nextIdx);
    setSpokenText('');
    setCurrentScore(null);
    setPhase('question');
    setTimeout(() => speak(questions[nextIdx]), 400);
  }, [qIndex, questions]);

  const reset = () => {
    stopSpeaking();
    setPhase('select');
    setQIndex(0);
    setScores([]);
    setCurrentScore(null);
    setSpokenText('');
  };

  // Select mode
  if (phase === 'select') {
    return (
      <div className="p-4 lg:p-6 max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">🎙️ AI Interview Mode</h1>
          <p className={`text-sm ${muted}`}>Practice with our AI interviewer. Choose your difficulty level.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {modes.map(m => (
            <button
              key={m.id}
              onClick={() => startInterview(m.id)}
              className={`${card} border rounded-2xl p-6 text-left hover:scale-[1.02] transition-all duration-200 group`}
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${m.color} flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform shadow-lg`}>
                {m.emoji}
              </div>
              <h3 className="font-bold text-lg mb-1">{m.label}</h3>
              <p className={`text-sm ${muted}`}>{m.desc}</p>
              <div className={`mt-4 flex items-center gap-1 text-sm font-semibold ${darkMode ? 'text-brand-400' : 'text-brand-600'}`}>
                Start <ChevronRight size={16} />
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Done
  if (phase === 'done') {
    const avg = scores.length > 0 ? Math.round(scores.reduce((s, sc) => s + sc.overall, 0) / scores.length) : 0;
    return (
      <div className="p-4 lg:p-6 max-w-2xl mx-auto space-y-6">
        <div className="text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold mb-2">Interview Complete!</h2>
          <p className={muted}>You answered {scores.length} questions in {interviewMode} mode</p>
        </div>
        <div className={`${card} border rounded-2xl p-6 text-center`}>
          <p className={`text-sm ${muted} mb-2`}>Average Score</p>
          <p className="text-5xl font-bold gradient-text">{avg}</p>
          <p className="text-sm mt-2">
            {avg >= 80 ? '🌟 Outstanding Performance!' : avg >= 60 ? '👏 Great Job!' : avg >= 40 ? '💪 Good Effort!' : '🌱 Keep Practicing!'}
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={reset} className={`flex-1 py-3 rounded-xl font-semibold text-sm ${card} border ${darkMode ? 'hover:bg-white/5' : 'hover:bg-gray-50'} transition-colors flex items-center justify-center gap-2`}>
            <RotateCcw size={16} /> New Interview
          </button>
          <button onClick={() => startInterview(interviewMode)} className="flex-1 py-3 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-brand-500 to-neon-green flex items-center justify-center gap-2">
            <Play size={16} /> Retry Same
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">
            {modes.find(m => m.id === interviewMode)?.emoji} {modes.find(m => m.id === interviewMode)?.label} Interview
          </h2>
          <p className={`text-sm ${muted}`}>Question {qIndex + 1} of {questions.length}</p>
        </div>
        <button onClick={reset} className={`text-xs px-3 py-1.5 rounded-lg ${darkMode ? 'bg-white/10 hover:bg-white/15' : 'bg-gray-100 hover:bg-gray-200'} transition-colors`}>
          Exit
        </button>
      </div>

      {/* Progress bar */}
      <div className={`h-2 rounded-full overflow-hidden ${darkMode ? 'bg-white/10' : 'bg-gray-200'}`}>
        <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-neon-green transition-all duration-500"
          style={{ width: `${((qIndex + (phase === 'result' ? 1 : 0)) / questions.length) * 100}%` }} />
      </div>

      {/* Question Card */}
      {(phase === 'greeting' || phase === 'question' || phase === 'recording') && (
        <div className={`${card} border rounded-2xl p-6`}>
          <div className="flex items-start gap-4 mb-6">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center text-xl flex-shrink-0 shadow-lg">
              🤖
            </div>
            <div className="flex-1">
              <p className="font-semibold text-sm mb-1">AI Interviewer</p>
              <p className={`text-lg leading-relaxed ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                {phase === 'greeting' ? 'Welcome! Let me prepare your interview...' : questions[qIndex]}
              </p>
            </div>
          </div>

          {/* Listen button */}
          {phase === 'question' && (
            <button
              onClick={() => speak(questions[qIndex])}
              className={`mb-4 text-sm px-4 py-2 rounded-lg flex items-center gap-2 ${darkMode ? 'bg-white/10 hover:bg-white/15' : 'bg-gray-100 hover:bg-gray-200'} transition-colors`}
            >
              🔊 Listen Again
            </button>
          )}

          {/* Spoken text preview */}
          <div data-spoken={spokenText}>
            {spokenText && (
              <div className={`p-4 rounded-xl mb-4 ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                <p className={`text-xs ${muted} mb-1`}>Your response:</p>
                <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>"{spokenText}"</p>
              </div>
            )}
          </div>

          {/* Mic & controls */}
          <div className="flex flex-col items-center gap-4">
            <MicButton
              recording={recording}
              onStart={startRecording}
              onStop={stopRecording}
              size="lg"
            />
            <p className={`text-xs ${muted}`}>
              {recording ? 'Listening... Tap to stop' : 'Tap microphone to answer'}
            </p>
            {spokenText && !recording && (
              <button
                onClick={handleSubmitAnswer}
                className="px-8 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-500 to-neon-green hover:opacity-90 transition-opacity"
              >
                Submit Answer →
              </button>
            )}
          </div>
        </div>
      )}

      {/* Score result */}
      {phase === 'result' && currentScore && (
        <div>
          <ScoreCard {...currentScore} onContinue={nextQuestion} />
        </div>
      )}
    </div>
  );
}
