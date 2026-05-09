import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { evaluateWriting } from '../../utils/scoring';
import { CheckCircle, XCircle, RefreshCw, Lightbulb } from 'lucide-react';

const prompts = [
  { id: 1, prompt: "Write a sentence using 'although' as a conjunction.", hint: "Although shows contrast between two ideas." },
  { id: 2, prompt: "Write a sentence in the present perfect tense.", hint: "Present perfect: have/has + past participle" },
  { id: 3, prompt: "Write a sentence with a conditional (if...then...).", hint: "If clause + result clause" },
  { id: 4, prompt: "Write a professional sentence requesting a meeting.", hint: "Be polite and specific about purpose." },
  { id: 5, prompt: "Write a sentence using 'however' to show contrast.", hint: "However introduces an opposing idea." },
  { id: 6, prompt: "Write a sentence with a relative clause (who, which, that).", hint: "Relative clauses add information about a noun." },
  { id: 7, prompt: "Write a sentence in the passive voice.", hint: "Object + be + past participle" },
  { id: 8, prompt: "Write a compound sentence using 'and' or 'but'.", hint: "Join two independent clauses." },
];

export default function SentenceWriting() {
  const { darkMode, addWritingScore } = useStore();
  const [promptIndex, setPromptIndex] = useState(0);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<ReturnType<typeof evaluateWriting> | null>(null);
  const [showHint, setShowHint] = useState(false);

  const card = darkMode ? 'bg-surface-card/80 border-glass-border' : 'bg-white border-gray-200';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';
  const currentPrompt = prompts[promptIndex];

  const handleSubmit = () => {
    if (!input.trim()) return;
    const result = evaluateWriting(input, { type: 'sentence', minWords: 5 });
    setFeedback(result);
    addWritingScore({
      id: Date.now().toString(),
      type: 'Sentence Writing',
      grammar: result.grammar,
      vocabulary: result.vocabulary,
      clarity: result.clarity,
      structure: result.structure,
      overall: result.overall,
      date: new Date().toISOString(),
    });
  };

  const nextPrompt = () => {
    setPromptIndex((promptIndex + 1) % prompts.length);
    setInput('');
    setFeedback(null);
    setShowHint(false);
  };

  return (
    <div className="space-y-6">
      <div className={`${card} border rounded-2xl p-6 space-y-4`}>
        <div>
          <p className={`text-xs ${muted} mb-2`}>Prompt {promptIndex + 1} of {prompts.length}</p>
          <p className={`text-lg font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
            {currentPrompt.prompt}
          </p>
          {showHint && (
            <div className={`mt-3 p-3 rounded-lg text-sm ${darkMode ? 'bg-yellow-500/10 text-yellow-300' : 'bg-yellow-50 text-yellow-700'} flex items-start gap-2`}>
              <Lightbulb size={16} className="mt-0.5 flex-shrink-0" /> {currentPrompt.hint}
            </div>
          )}
          {!showHint && (
            <button onClick={() => setShowHint(true)} className={`mt-2 text-xs ${muted} flex items-center gap-1`}>
              <Lightbulb size={12} /> Show hint
            </button>
          )}
        </div>
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type your sentence here..."
          rows={3}
          className={`w-full p-4 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-brand-500/50 resize-none ${
            darkMode ? 'bg-surface-elevated border-glass-border text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'
          }`}
        />
        {!feedback && (
          <button
            onClick={handleSubmit}
            disabled={!input.trim()}
            className={`w-full py-3 rounded-xl font-semibold text-white transition-opacity ${
              input.trim() ? 'bg-gradient-to-r from-brand-500 to-neon-green hover:opacity-90' : 'bg-gray-400 cursor-not-allowed'
            }`}
          >
            Check My Sentence
          </button>
        )}
      </div>

      {feedback && (
        <div className={`${card} border rounded-2xl p-6 space-y-5`}>
          <div className="text-center">
            <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${
              feedback.overall >= 80 ? 'bg-neon-green/20' : feedback.overall >= 60 ? 'bg-yellow-500/20' : 'bg-red-500/20'
            }`}>
              {feedback.overall >= 80 ? <CheckCircle size={32} className="text-neon-green" />
                : feedback.overall >= 60 ? <span className="text-3xl">📝</span>
                : <XCircle size={32} className="text-red-400" />}
            </div>
            <p className="text-2xl font-bold mt-2">{feedback.overall}%</p>
            <p className={`text-sm ${muted}`}>{feedback.feedback}</p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Grammar', value: feedback.grammar, color: 'text-brand-400' },
              { label: 'Structure', value: feedback.structure, color: 'text-neon-green' },
              { label: 'Clarity', value: feedback.clarity, color: 'text-neon-purple' },
            ].map(s => (
              <div key={s.label} className={`p-3 rounded-xl text-center ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                <p className={`text-lg font-bold ${s.color}`}>{s.value}%</p>
                <p className={`text-xs ${muted}`}>{s.label}</p>
              </div>
            ))}
          </div>
          {feedback.issues.length > 0 && (
            <div>
              <p className="font-semibold text-sm mb-2">💡 Feedback:</p>
              <ul className="space-y-1.5">
                {feedback.issues.map((issue, i) => (
                  <li key={i} className={`text-sm flex items-start gap-2 ${muted}`}>
                    <span className={issue.severity === 'high' ? 'text-red-400' : issue.severity === 'medium' ? 'text-yellow-400' : 'text-gray-500'}>
                      {issue.severity === 'high' ? '⚠️' : issue.severity === 'medium' ? '📌' : '💡'}
                    </span>
                    {issue.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button onClick={nextPrompt} className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-500 to-neon-green flex items-center justify-center gap-2">
            <RefreshCw size={16} /> Next Prompt
          </button>
        </div>
      )}
    </div>
  );
}
