import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { emailPrompts } from '../../data/writingData';
import { evaluateWriting } from '../../utils/scoring';
import { Send, Eye, EyeOff, RefreshCw, Copy, Check } from 'lucide-react';

export default function EmailWriting() {
  const { darkMode, addWritingScore } = useStore();
  const [promptIndex, setPromptIndex] = useState(0);
  const [email, setEmail] = useState('');
  const [showSample, setShowSample] = useState(false);
  const [feedback, setFeedback] = useState<ReturnType<typeof evaluateWriting> | null>(null);
  const [copied, setCopied] = useState(false);

  const card = darkMode ? 'bg-surface-card/80 border-glass-border' : 'bg-white border-gray-200';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';
  const prompt = emailPrompts[promptIndex];

  const handleSubmit = () => {
    if (!email.trim()) return;
    const result = evaluateWriting(email, { type: 'email', minWords: 30, requiredElements: prompt.hints });
    setFeedback(result);
    addWritingScore({
      id: Date.now().toString(),
      type: `Email - ${prompt.type}`,
      grammar: result.grammar,
      vocabulary: result.vocabulary,
      clarity: result.clarity,
      structure: result.structure,
      overall: result.overall,
      date: new Date().toISOString(),
    });
  };

  const nextPrompt = () => {
    setPromptIndex((promptIndex + 1) % emailPrompts.length);
    setEmail('');
    setFeedback(null);
    setShowSample(false);
  };

  const copyTemplate = () => {
    navigator.clipboard?.writeText(prompt.sampleResponse).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className={`${card} border rounded-2xl p-6 space-y-4`}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${darkMode ? 'bg-neon-orange/15 text-neon-orange' : 'bg-orange-100 text-orange-600'}`}>
              {prompt.type}
            </span>
            <h3 className="font-bold mt-2">{prompt.title}</h3>
            <p className={`text-sm ${muted} mt-1`}>{prompt.prompt}</p>
          </div>
        </div>
        <div className={`p-3 rounded-lg ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
          <p className={`text-xs ${muted} mb-1`}>Include:</p>
          <div className="flex flex-wrap gap-1.5">
            {prompt.hints.map((h, i) => (
              <span key={i} className={`text-xs px-2 py-0.5 rounded-full ${darkMode ? 'bg-white/10' : 'bg-gray-200'}`}>{h}</span>
            ))}
          </div>
        </div>
        <button onClick={() => setShowSample(!showSample)} className={`flex items-center gap-2 text-sm ${muted}`}>
          {showSample ? <EyeOff size={14} /> : <Eye size={14} />} {showSample ? 'Hide' : 'View'} sample email
        </button>
        {showSample && (
          <div className={`p-4 rounded-xl relative ${darkMode ? 'bg-neon-green/5 border border-neon-green/20' : 'bg-green-50 border border-green-200'}`}>
            <button onClick={copyTemplate} className={`absolute top-2 right-2 p-1.5 rounded-lg ${darkMode ? 'hover:bg-white/10' : 'hover:bg-gray-200'}`}>
              {copied ? <Check size={14} className="text-neon-green" /> : <Copy size={14} className={muted} />}
            </button>
            <pre className={`text-xs whitespace-pre-wrap font-sans ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{prompt.sampleResponse}</pre>
          </div>
        )}
        {!feedback && (
          <>
            <textarea value={email} onChange={e => setEmail(e.target.value)} placeholder="Write your email here..." rows={10}
              className={`w-full p-4 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-brand-500/50 resize-none font-mono ${
                darkMode ? 'bg-surface-elevated border-glass-border text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'
              }`}
            />
            <button onClick={handleSubmit} disabled={!email.trim()}
              className={`w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-opacity ${
                email.trim() ? 'bg-gradient-to-r from-neon-orange to-orange-500 hover:opacity-90' : 'bg-gray-400 cursor-not-allowed'
              }`}
            >
              <Send size={16} /> Submit Email
            </button>
          </>
        )}
      </div>
      {feedback && (
        <div className={`${card} border rounded-2xl p-6 space-y-5`}>
          <div className="text-center">
            <p className="text-4xl font-bold gradient-text">{feedback.overall}%</p>
            <p className={`text-sm ${muted}`}>{feedback.feedback}</p>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {([
              { label: 'Grammar', value: feedback.grammar },
              { label: 'Vocabulary', value: feedback.vocabulary },
              { label: 'Structure', value: feedback.structure },
              { label: 'Clarity', value: feedback.clarity },
              { label: 'Tone', value: feedback.tone },
            ] as const).map(s => (
              <div key={s.label} className={`p-2 rounded-lg text-center ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                <p className={`text-lg font-bold ${s.value >= 80 ? 'text-neon-green' : s.value >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>{s.value}%</p>
                <p className={`text-[9px] ${muted}`}>{s.label}</p>
              </div>
            ))}
          </div>
          {feedback.issues.length > 0 && (
            <div>
              <p className="font-semibold text-sm mb-2">💡 Suggestions:</p>
              <ul className="space-y-1">
                {feedback.issues.map((issue, i) => (
                  <li key={i} className={`text-sm ${muted}`}>
                    <span className={issue.severity === 'high' ? 'text-red-400' : 'text-yellow-400'}>
                      {issue.severity === 'high' ? '⚠️' : '📌'}
                    </span>{' '}{issue.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button onClick={nextPrompt} className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-neon-orange to-orange-500 flex items-center justify-center gap-2">
            <RefreshCw size={16} /> Next Email
          </button>
        </div>
      )}
    </div>
  );
}
