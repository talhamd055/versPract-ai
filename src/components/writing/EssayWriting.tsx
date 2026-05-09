import { useState, useEffect } from 'react';
import { useStore } from '../../store/useStore';
import { essayTopics } from '../../data/writingData';
import { evaluateWriting, tokenize } from '../../utils/scoring';
import { Clock, Send, RefreshCw, FileText } from 'lucide-react';

export default function EssayWriting() {
  const { darkMode, addWritingScore } = useStore();
  const [topicIndex, setTopicIndex] = useState(0);
  const [essay, setEssay] = useState('');
  const [timer, setTimer] = useState(0);
  const [isWriting, setIsWriting] = useState(false);
  const [feedback, setFeedback] = useState<ReturnType<typeof evaluateWriting> | null>(null);

  const card = darkMode ? 'bg-surface-card/80 border-glass-border' : 'bg-white border-gray-200';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';
  const topic = essayTopics[topicIndex];
  const wordCount = tokenize(essay).length;

  useEffect(() => {
    if (!isWriting || feedback) return;
    const interval = setInterval(() => setTimer(t => t + 1), 1000);
    return () => clearInterval(interval);
  }, [isWriting, feedback]);

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  const handleSubmit = () => {
    if (wordCount < 20) return;
    const result = evaluateWriting(essay, { type: 'essay', minWords: topic.minWords, requiredElements: topic.hints });
    setFeedback(result);
    addWritingScore({
      id: Date.now().toString(),
      type: `Essay - ${topic.category}`,
      grammar: result.grammar,
      vocabulary: result.vocabulary,
      clarity: result.clarity,
      structure: result.structure,
      overall: result.overall,
      date: new Date().toISOString(),
    });
  };

  const nextTopic = () => {
    setTopicIndex((topicIndex + 1) % essayTopics.length);
    setEssay('');
    setFeedback(null);
    setIsWriting(false);
    setTimer(0);
  };

  if (!isWriting && !feedback) {
    return (
      <div className="space-y-6">
        <div className={`${card} border rounded-2xl p-6 space-y-4`}>
          <div className="flex items-center gap-3">
            <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${darkMode ? 'bg-neon-purple/15 text-neon-purple' : 'bg-purple-100 text-purple-600'}`}>{topic.category}</span>
            <span className={`text-xs ${muted}`}>Min {topic.minWords} words</span>
          </div>
          <h3 className="text-xl font-bold">{topic.title}</h3>
          <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{topic.prompt}</p>
          <div className={`p-3 rounded-lg ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
            <p className={`text-xs ${muted} mb-1`}>Points to consider:</p>
            <div className="flex flex-wrap gap-1.5">
              {topic.hints.map((h, i) => <span key={i} className={`text-xs px-2 py-0.5 rounded-full ${darkMode ? 'bg-white/10' : 'bg-gray-200'}`}>{h}</span>)}
            </div>
          </div>
          <button onClick={() => { setIsWriting(true); setTimer(0); }} className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-neon-purple to-purple-600 flex items-center justify-center gap-2">
            <FileText size={16} /> Start Writing
          </button>
          <button onClick={nextTopic} className={`w-full py-2 rounded-lg text-sm ${muted}`}>Skip →</button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${darkMode ? 'bg-white/5' : 'bg-gray-100'}`}>
            <Clock size={14} className={muted} />
            <span className="font-mono text-sm">{formatTime(timer)}</span>
          </div>
          <div className={`px-3 py-1.5 rounded-lg ${wordCount >= topic.minWords ? 'bg-neon-green/15 text-neon-green' : darkMode ? 'bg-white/5' : 'bg-gray-100'}`}>
            <span className="text-sm font-medium">{wordCount}</span>
            <span className={`text-xs ${muted}`}> / {topic.minWords} words</span>
          </div>
        </div>
      </div>

      {!feedback ? (
        <div className={`${card} border rounded-2xl p-6 space-y-4`}>
          <div>
            <h3 className="font-bold text-sm">{topic.title}</h3>
            <p className={`text-xs ${muted}`}>{topic.prompt}</p>
          </div>
          <textarea value={essay} onChange={e => setEssay(e.target.value)} placeholder="Start writing your essay here..." rows={14} autoFocus
            className={`w-full p-4 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-brand-500/50 resize-none leading-relaxed ${
              darkMode ? 'bg-surface-elevated border-glass-border text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'
            }`}
          />
          <button onClick={handleSubmit} disabled={wordCount < 20}
            className={`w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 ${
              wordCount >= 20 ? 'bg-gradient-to-r from-neon-purple to-purple-600 hover:opacity-90' : 'bg-gray-400 cursor-not-allowed'
            }`}
          >
            <Send size={16} /> Submit Essay
          </button>
        </div>
      ) : (
        <div className={`${card} border rounded-2xl p-6 space-y-5`}>
          <div className="text-center">
            <p className="text-4xl font-bold gradient-text">{feedback.overall}%</p>
            <p className={`text-sm ${muted}`}>{wordCount} words in {formatTime(timer)}</p>
            <p className={`text-sm mt-1 ${muted}`}>{feedback.feedback}</p>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {[
              { label: 'Grammar', value: feedback.grammar },
              { label: 'Vocabulary', value: feedback.vocabulary },
              { label: 'Structure', value: feedback.structure },
              { label: 'Clarity', value: feedback.clarity },
              { label: 'Tone', value: feedback.tone },
            ].map(s => (
              <div key={s.label} className={`p-2 rounded-lg text-center ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                <p className={`text-lg font-bold ${s.value >= 80 ? 'text-neon-green' : s.value >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>{s.value}%</p>
                <p className={`text-[9px] ${muted}`}>{s.label}</p>
              </div>
            ))}
          </div>
          {feedback.issues.length > 0 && (
            <div>
              <p className="font-semibold text-sm mb-2">📝 Feedback:</p>
              <ul className="space-y-1">
                {feedback.issues.map((issue, i) => (
                  <li key={i} className={`text-sm ${muted}`}>
                    <span className={issue.severity === 'high' ? 'text-red-400' : 'text-yellow-400'}>{issue.severity === 'high' ? '⚠️' : '📌'}</span>{' '}{issue.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button onClick={nextTopic} className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-neon-purple to-purple-600 flex items-center justify-center gap-2">
            <RefreshCw size={16} /> Next Topic
          </button>
        </div>
      )}
    </div>
  );
}
