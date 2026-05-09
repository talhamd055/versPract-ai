import { useState, useCallback } from 'react';
import { useStore } from '../store/useStore';
import { startListening, speak, stopSpeaking, evaluateOpenResponse } from '../utils/speech';
import MicButton from '../components/MicButton';
import { ChevronRight } from 'lucide-react';

const scenarios = [
  { id: 'daily', label: 'Daily Conversation', emoji: '💬', desc: 'Practice casual English speaking', color: 'from-brand-500 to-brand-600',
    prompts: [
      "Hello! How are you doing today? Tell me about your day so far.",
      "That sounds interesting! What are your plans for the weekend?",
      "Nice! Do you have any hobbies you enjoy in your free time?",
      "That's great to hear. What's something new you've learned recently?",
      "Wonderful conversation! You're doing great with your English. Keep practicing daily!"
    ]
  },
  { id: 'hr', label: 'HR Interview Call', emoji: '📞', desc: 'Simulate a phone HR interview', color: 'from-neon-green to-teal-500',
    prompts: [
      "Good morning! This is Sarah from HR at TechCorp. Thank you for taking my call. Could you please introduce yourself?",
      "Thank you. Can you tell me about your previous work experience?",
      "Interesting. What would you say is your greatest professional strength?",
      "Good answer. Where do you see yourself in the next three to five years?",
      "Thank you for your time. We'll be in touch soon. Do you have any questions for me?"
    ]
  },
  { id: 'support', label: 'Customer Support', emoji: '🎧', desc: 'Handle customer queries', color: 'from-neon-orange to-orange-500',
    prompts: [
      "Thank you for calling customer support. My name is Alex. How can I help you today?",
      "I understand your concern. Can you please provide me with your account number or registered email?",
      "Thank you. I can see your account here. What specific issue are you experiencing?",
      "I appreciate your patience. Let me check what I can do to resolve this for you.",
      "I've resolved the issue. Is there anything else I can help you with today?"
    ]
  },
  { id: 'confidence', label: 'Confidence Building', emoji: '💪', desc: 'Build speaking confidence', color: 'from-neon-pink to-rose-500',
    prompts: [
      "Welcome to your confidence practice session! Let's start with something simple. Tell me three things you're good at.",
      "Excellent! Now, imagine you're in a room full of people. How would you introduce yourself confidently?",
      "Great job! Now tell me about an achievement you're proud of. Don't be humble!",
      "You're doing amazing! Now, practice saying this: 'I am confident, capable, and ready for any challenge.'",
      "Fantastic session! Remember: confidence comes from practice. You're already better than when you started!"
    ]
  },
];

export default function VoicePage() {
  const { darkMode, addScore } = useStore();
  const [activeScenario, setActiveScenario] = useState<string | null>(null);
  const [promptIndex, setPromptIndex] = useState(0);
  const [recording, setRecording] = useState(false);
  const [spokenText, setSpokenText] = useState('');
  const [conversationLog, setConversationLog] = useState<{ role: string; text: string }[]>([]);
  const [done, setDone] = useState(false);

  const card = darkMode ? 'bg-surface-card/80 border-glass-border' : 'bg-white border-gray-200';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';

  const scenario = scenarios.find(s => s.id === activeScenario);

  const startScenario = (id: string) => {
    const sc = scenarios.find(s => s.id === id)!;
    setActiveScenario(id);
    setPromptIndex(0);
    setConversationLog([{ role: 'ai', text: sc.prompts[0] }]);
    setDone(false);
    setSpokenText('');
    speak(sc.prompts[0]);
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

  const submitResponse = () => {
    if (!spokenText.trim() || !scenario) return;
    const newLog = [...conversationLog, { role: 'user', text: spokenText }];
    const nextIdx = promptIndex + 1;

    if (nextIdx >= scenario.prompts.length) {
      setConversationLog(newLog);
      setDone(true);
      const result = evaluateOpenResponse(spokenText, 10);
      addScore({
        id: Date.now().toString(),
        type: 'voice',
        module: `Voice - ${scenario.label}`,
        pronunciation: result.pronunciation,
        fluency: result.fluency,
        grammar: result.grammar,
        vocabulary: result.vocabulary,
        confidence: result.confidence,
        overall: result.overall,
        feedback: result.feedback,
        date: new Date().toISOString(),
      });
      speak("Great conversation! You did really well. Keep practicing to improve even more!");
      return;
    }

    const aiReply = scenario.prompts[nextIdx];
    newLog.push({ role: 'ai', text: aiReply });
    setConversationLog(newLog);
    setPromptIndex(nextIdx);
    setSpokenText('');
    speak(aiReply);
  };

  const reset = () => {
    stopSpeaking();
    setActiveScenario(null);
    setPromptIndex(0);
    setConversationLog([]);
    setSpokenText('');
    setDone(false);
  };

  if (!activeScenario) {
    return (
      <div className="p-4 lg:p-6 max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">🗣️ AI Voice Assistant</h1>
          <p className={`text-sm ${muted}`}>Practice conversational English with AI voice scenarios</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {scenarios.map(s => (
            <button
              key={s.id}
              onClick={() => startScenario(s.id)}
              className={`${card} border rounded-2xl p-6 text-left hover:scale-[1.02] transition-all group`}
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${s.color} flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform shadow-lg`}>
                {s.emoji}
              </div>
              <h3 className="font-bold text-lg mb-1">{s.label}</h3>
              <p className={`text-sm ${muted}`}>{s.desc}</p>
              <div className={`mt-3 flex items-center gap-1 text-sm font-semibold ${darkMode ? 'text-brand-400' : 'text-brand-600'}`}>
                Start <ChevronRight size={16} />
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${scenario?.color} flex items-center justify-center text-lg shadow-lg`}>
            {scenario?.emoji}
          </div>
          <div>
            <h2 className="font-bold text-sm">{scenario?.label}</h2>
            <p className={`text-xs ${muted}`}>Turn {promptIndex + 1} of {scenario?.prompts.length}</p>
          </div>
        </div>
        <button onClick={reset} className={`text-xs px-3 py-1.5 rounded-lg ${darkMode ? 'bg-white/10' : 'bg-gray-100'}`}>End Call</button>
      </div>

      {/* Conversation Log */}
      <div className={`${card} border rounded-2xl p-4 space-y-3 min-h-64 max-h-96 overflow-y-auto`}>
        {conversationLog.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
              msg.role === 'user'
                ? 'bg-gradient-to-r from-brand-500 to-brand-600 text-white rounded-br-md'
                : darkMode ? 'bg-white/5 rounded-bl-md' : 'bg-gray-100 rounded-bl-md'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      {!done ? (
        <div className="flex flex-col items-center gap-4">
          {spokenText && (
            <div className={`w-full p-3 rounded-xl text-sm ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
              <p className={`text-xs ${muted} mb-1`}>You:</p>
              <p>"{spokenText}"</p>
            </div>
          )}
          <MicButton recording={recording} onStart={doRecord} onStop={() => setRecording(false)} size="lg" />
          <p className={`text-xs ${muted}`}>{recording ? 'Listening...' : 'Tap to speak'}</p>
          {spokenText && !recording && (
            <button onClick={submitResponse} className="px-8 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-500 to-neon-green">
              Send Reply →
            </button>
          )}
          <button onClick={() => scenario && speak(scenario.prompts[promptIndex])} className={`text-xs ${muted} flex items-center gap-1`}>
            🔊 Replay AI message
          </button>
        </div>
      ) : (
        <div className="text-center py-8">
          <div className="text-5xl mb-4">🎉</div>
          <h3 className="text-xl font-bold mb-2">Conversation Complete!</h3>
          <p className={`text-sm ${muted} mb-4`}>Great practice session!</p>
          <button onClick={reset} className="px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-500 to-neon-green">
            Try Another Scenario
          </button>
        </div>
      )}
    </div>
  );
}
