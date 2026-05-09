import { useState, useEffect, useCallback } from 'react';
import { useStore } from '../store/useStore';
import { questionBanks, type Question } from '../utils/questionBank';
import { startListening, speak, evaluateResponse, evaluateOpenResponse } from '../utils/speech';
import MicButton from '../components/MicButton';
import ScoreCard from '../components/ScoreCard';
import { Clock, Play, ArrowRight, BarChart3, AlertTriangle } from 'lucide-react';

const sections = [
  { id: 'read', label: 'Read Aloud', count: 3, timePerQ: 30, icon: '📖' },
  { id: 'repeat', label: 'Repeat Sentence', count: 3, timePerQ: 20, icon: '🔁' },
  { id: 'short', label: 'Short Questions', count: 3, timePerQ: 15, icon: '❓' },
  { id: 'open', label: 'Open Speaking', count: 2, timePerQ: 60, icon: '💬' },
];

export default function MockTestPage() {
  const { darkMode, addScore } = useStore();
  const [started, setStarted] = useState(false);
  const [sectionIdx, setSectionIdx] = useState(0);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [timer, setTimer] = useState(0);
  const [recording, setRecording] = useState(false);
  const [spokenText, setSpokenText] = useState('');
  const [allScores, setAllScores] = useState<any[]>([]);
  const [finished, setFinished] = useState(false);
  const [showSectionScore, setShowSectionScore] = useState(false);
  const [currentScore, setCurrentScore] = useState<any>(null);

  const card = darkMode ? 'bg-surface-card/80 border-glass-border' : 'bg-white border-gray-200';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';
  const section = sections[sectionIdx];
  const totalQuestions = sections.reduce((s, sec) => s + sec.count, 0);
  const answeredQuestions = sections.slice(0, sectionIdx).reduce((s, sec) => s + sec.count, 0) + questionIdx;

  // Timer
  useEffect(() => {
    if (!started || finished || showSectionScore) return;
    const t = section.timePerQ;
    setTimer(t);
    const interval = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) { clearInterval(interval); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [started, sectionIdx, questionIdx, finished, showSectionScore, section?.timePerQ]);

  // Pre-generate questions for each section
  const getQuestion = (): Question | null => {
    const sec = sections[sectionIdx];
    const banks: Record<string, Question[]> = {
      read: questionBanks.readAloud,
      repeat: questionBanks.repeatSentence,
      short: questionBanks.shortQuestion,
      open: questionBanks.openQuestion,
    };
    const bank = banks[sec.id];
    if (!bank) return null;
    return bank[questionIdx % bank.length] || null;
  };

  const doRecord = useCallback(() => {
    setRecording(true);
    setSpokenText('');
    startListening(
      (text) => setSpokenText(text),
      () => setRecording(false),
      () => setRecording(false)
    );
  }, []);

  const submitAnswer = () => {
    if (!spokenText.trim()) return;
    const q = getQuestion();
    if (!q) return;
    let result;
    if (section.id === 'read') result = evaluateResponse(q.text, spokenText);
    else if (section.id === 'repeat') result = evaluateResponse(q.text, spokenText);
    else if (section.id === 'short' && q.expectedAnswer) result = evaluateResponse(q.expectedAnswer, spokenText);
    else result = evaluateOpenResponse(spokenText, 10);

    setAllScores(prev => [...prev, { ...result, section: section.label }]);
    setCurrentScore(result);
    setShowSectionScore(true);
  };

  const nextQuestion = () => {
    setShowSectionScore(false);
    setCurrentScore(null);
    setSpokenText('');
    const nextQ = questionIdx + 1;
    if (nextQ >= section.count) {
      const nextS = sectionIdx + 1;
      if (nextS >= sections.length) {
        setFinished(true);
        const avg = allScores.length > 0 ? Math.round(allScores.reduce((s, sc) => s + sc.overall, 0) / allScores.length) : 0;
        addScore({
          id: Date.now().toString(),
          type: 'mocktest',
          module: 'Full Mock Test',
          pronunciation: Math.round(allScores.reduce((s, sc) => s + sc.pronunciation, 0) / allScores.length),
          fluency: Math.round(allScores.reduce((s, sc) => s + sc.fluency, 0) / allScores.length),
          grammar: Math.round(allScores.reduce((s, sc) => s + sc.grammar, 0) / allScores.length),
          vocabulary: Math.round(allScores.reduce((s, sc) => s + sc.vocabulary, 0) / allScores.length),
          confidence: Math.round(allScores.reduce((s, sc) => s + sc.confidence, 0) / allScores.length),
          overall: avg,
          date: new Date().toISOString(),
        });
        return;
      }
      setSectionIdx(nextS);
      setQuestionIdx(0);
    } else {
      setQuestionIdx(nextQ);
    }
  };

  const reset = () => {
    setStarted(false);
    setSectionIdx(0);
    setQuestionIdx(0);
    setAllScores([]);
    setFinished(false);
    setShowSectionScore(false);
    setCurrentScore(null);
    setSpokenText('');
  };

  // Start screen
  if (!started) {
    return (
      <div className="p-4 lg:p-6 max-w-3xl mx-auto space-y-6">
        <div className="text-center">
          <div className="text-6xl mb-4">📋</div>
          <h1 className="text-2xl font-bold mb-2">Full Mock Test</h1>
          <p className={`text-sm ${muted} max-w-md mx-auto`}>
            Complete a full-length speaking assessment with timed sections. Test your English proficiency across all skill areas.
          </p>
        </div>

        <div className={`${card} border rounded-2xl p-6`}>
          <h3 className="font-bold mb-4 flex items-center gap-2"><BarChart3 size={18} className="text-brand-400" /> Test Structure</h3>
          <div className="space-y-3">
            {sections.map((sec, i) => (
              <div key={i} className={`flex items-center gap-4 p-3 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                <span className="text-2xl">{sec.icon}</span>
                <div className="flex-1">
                  <p className="font-semibold text-sm">{sec.label}</p>
                  <p className={`text-xs ${muted}`}>{sec.count} questions • {sec.timePerQ}s each</p>
                </div>
                <Clock size={14} className={muted} />
              </div>
            ))}
          </div>
          <div className={`mt-4 p-3 rounded-xl ${darkMode ? 'bg-yellow-500/10' : 'bg-yellow-50'} flex items-start gap-2`}>
            <AlertTriangle size={16} className="text-yellow-500 mt-0.5 flex-shrink-0" />
            <p className={`text-xs ${darkMode ? 'text-yellow-300' : 'text-yellow-700'}`}>
              Ensure you are in a quiet environment. The test takes approximately 10 minutes. Each question is timed.
            </p>
          </div>
        </div>

        <button
          onClick={() => setStarted(true)}
          className="w-full py-4 rounded-2xl font-bold text-lg text-white bg-gradient-to-r from-brand-500 to-neon-green hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-xl"
        >
          <Play size={20} /> Start Mock Test
        </button>
      </div>
    );
  }

  // Finished
  if (finished) {
    const avg = allScores.length > 0 ? Math.round(allScores.reduce((s, sc) => s + sc.overall, 0) / allScores.length) : 0;
    const avgP = Math.round(allScores.reduce((s, sc) => s + sc.pronunciation, 0) / (allScores.length || 1));
    const avgF = Math.round(allScores.reduce((s, sc) => s + sc.fluency, 0) / (allScores.length || 1));
    const avgG = Math.round(allScores.reduce((s, sc) => s + sc.grammar, 0) / (allScores.length || 1));
    const avgV = Math.round(allScores.reduce((s, sc) => s + sc.vocabulary, 0) / (allScores.length || 1));
    const avgC = Math.round(allScores.reduce((s, sc) => s + sc.confidence, 0) / (allScores.length || 1));
    const weakest = [
      { label: 'Pronunciation', val: avgP },
      { label: 'Fluency', val: avgF },
      { label: 'Grammar', val: avgG },
      { label: 'Vocabulary', val: avgV },
      { label: 'Confidence', val: avgC },
    ].sort((a, b) => a.val - b.val);

    return (
      <div className="p-4 lg:p-6 max-w-2xl mx-auto space-y-6">
        <div className="text-center">
          <div className="text-6xl mb-4">🎓</div>
          <h2 className="text-2xl font-bold mb-2">Mock Test Complete!</h2>
          <p className={muted}>Here's your comprehensive report</p>
        </div>

        <ScoreCard
          pronunciation={avgP} fluency={avgF} grammar={avgG} vocabulary={avgV} confidence={avgC}
          overall={avg}
          feedback={avg >= 80 ? 'Outstanding performance! You are well-prepared for any English assessment.' : avg >= 60 ? 'Great effort! Focus on your weaker areas to reach the next level.' : 'Keep practicing! Regular daily practice will significantly improve your scores.'}
        />

        {/* Weak areas */}
        <div className={`${card} border rounded-2xl p-6`}>
          <h3 className="font-bold mb-3">🎯 Improvement Roadmap</h3>
          <div className="space-y-2">
            {weakest.slice(0, 3).map((w, i) => (
              <div key={i} className={`flex items-center gap-3 p-3 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                <span className={`text-lg ${i === 0 ? 'text-red-400' : i === 1 ? 'text-neon-orange' : 'text-yellow-400'}`}>
                  {i === 0 ? '⚠️' : i === 1 ? '📌' : '💡'}
                </span>
                <div className="flex-1">
                  <p className="font-semibold text-sm">{w.label}: {w.val}%</p>
                  <p className={`text-xs ${muted}`}>
                    {i === 0 ? 'Needs most improvement — practice this daily' : i === 1 ? 'Could be better — dedicate extra time here' : 'Room for growth — keep working on it'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button onClick={reset} className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-500 to-neon-green">
          Take Another Test
        </button>
      </div>
    );
  }

  // Active test
  const q = getQuestion() as any;

  return (
    <div className="p-4 lg:p-6 max-w-2xl mx-auto space-y-4">
      {/* Test header */}
      <div className="flex items-center justify-between">
        <div>
          <p className={`text-xs ${muted}`}>Section {sectionIdx + 1}/{sections.length}</p>
          <h2 className="font-bold">{section.icon} {section.label}</h2>
        </div>
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full font-mono text-sm font-bold ${
          timer <= 5 ? 'bg-red-500/15 text-red-400' : darkMode ? 'bg-white/10 text-white' : 'bg-gray-100 text-gray-900'
        }`}>
          <Clock size={14} /> {timer}s
        </div>
      </div>

      {/* Progress */}
      <div className={`h-2 rounded-full overflow-hidden ${darkMode ? 'bg-white/10' : 'bg-gray-200'}`}>
        <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-neon-green transition-all"
          style={{ width: `${(answeredQuestions / totalQuestions) * 100}%` }} />
      </div>
      <p className={`text-xs ${muted}`}>Question {questionIdx + 1} of {section.count} • Overall: {answeredQuestions + 1}/{totalQuestions}</p>

      {showSectionScore && currentScore ? (
        <ScoreCard {...currentScore} onContinue={nextQuestion} />
      ) : (
        <div className={`${card} border rounded-2xl p-6 space-y-5`}>
          {/* Question content */}
          {section.id === 'read' && (
            <>
              <p className={`text-xs ${muted}`}>Read the following sentence aloud:</p>
              <p className={`text-lg font-medium leading-relaxed ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>"{q?.text}"</p>
            </>
          )}
          {section.id === 'repeat' && (
            <>
              <p className={`text-xs ${muted}`}>Listen and repeat:</p>
              <button onClick={() => q && speak(q.text)} className={`w-14 h-14 rounded-full bg-gradient-to-br from-neon-green to-teal-500 flex items-center justify-center mx-auto shadow-lg hover:scale-105 transition-transform`}>
                <Play size={24} className="text-white ml-0.5" />
              </button>
            </>
          )}
          {section.id === 'short' && (
            <>
              <p className={`text-xs ${muted}`}>Answer this question:</p>
              <p className={`text-lg font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{q?.text}</p>
              <button onClick={() => q && speak(q.text)} className={`text-xs flex items-center gap-1 ${muted}`}>🔊 Listen</button>
            </>
          )}
          {section.id === 'open' && (
            <>
              <p className={`text-xs ${muted}`}>Speak for at least 30 seconds:</p>
              <p className={`text-lg font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{q?.text}</p>
              <button onClick={() => q && speak(q.text)} className={`text-xs flex items-center gap-1 ${muted}`}>🔊 Listen</button>
            </>
          )}

          {spokenText && (
            <div className={`p-3 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
              <p className={`text-xs ${muted} mb-1`}>Your response:</p>
              <p className="text-sm">"{spokenText}"</p>
            </div>
          )}

          <div className="flex flex-col items-center gap-4">
            <MicButton recording={recording} onStart={doRecord} onStop={() => setRecording(false)} size="lg" />
            <p className={`text-xs ${muted}`}>{recording ? 'Listening...' : 'Tap to respond'}</p>
            {spokenText && !recording && (
              <button onClick={submitAnswer} className="px-8 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-500 to-neon-green flex items-center gap-2">
                Submit <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
