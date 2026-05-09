import { useState, useRef, useEffect, FormEvent } from 'react';
import { useStore } from '../store/useStore';
import { Send, Trash2, Sparkles, Lightbulb } from 'lucide-react';

const quickPrompts = [
  "Explain common grammar mistakes",
  "How to improve my pronunciation?",
  "Interview tips for freshers",
  "Help me introduce myself in English",
  "What is the difference between since and for?",
  "How to sound more confident?",
];

const aiResponses: Record<string, string> = {
  grammar: "Great question! Here are common grammar mistakes to avoid:\n\n1. **Subject-Verb Agreement**: 'He go' ❌ → 'He goes' ✅\n2. **Tense Consistency**: Don't mix past and present tenses randomly.\n3. **Articles**: Use 'a' for consonant sounds and 'an' for vowel sounds.\n4. **Prepositions**: 'I arrived at the office' ✅ not 'arrived to'\n\n💡 Tip: Read English newspapers daily to naturally absorb correct grammar patterns.\n\n🇮🇳 Hindi mein samjhein: Subject ke saath verb ka number match hona chahiye. Jaise 'He goes' sahi hai, 'He go' galat hai.",
  pronunciation: "Here's how to improve your pronunciation:\n\n1. **Listen & Imitate**: Watch English shows and copy how words are spoken.\n2. **Record Yourself**: Compare your pronunciation with native speakers.\n3. **Focus on Problem Sounds**: Practice 'th', 'v/w', and 'r/l' sounds.\n4. **Stress & Intonation**: English is a stress-timed language — emphasize the right syllables.\n5. **Minimal Pairs**: Practice words like 'ship/sheep', 'bat/bet'\n\n🎯 Daily Exercise: Pick 5 new words, listen to their pronunciation on a dictionary app, and practice saying them 10 times each.\n\n🇮🇳 Tip: 'Think' mein 'th' sound practice karein — jeebh ko teeth ke beech rakhein.",
  interview: "Top interview tips for success:\n\n1. **STAR Method**: Use Situation, Task, Action, Result for behavioral questions.\n2. **Practice Common Questions**: Tell me about yourself, Why this company, etc.\n3. **Body Language**: Maintain eye contact, sit straight, smile naturally.\n4. **Pause Before Answering**: Take 2-3 seconds to organize your thoughts.\n5. **Use Specific Examples**: Don't give vague answers.\n6. **Ask Questions**: Always prepare 2-3 questions for the interviewer.\n\n🎯 Pro tip: Record mock interviews and review them to find improvement areas.\n\n🇮🇳 Hindi hint: 'Tell me about yourself' mein sirf professional background batayein, personal details zyada nahi.",
  introduce: "Here's a perfect self-introduction template:\n\n\"Good morning/afternoon! My name is [Your Name]. I recently graduated from [University] with a degree in [Field]. During my studies, I developed a strong interest in [Area]. I completed an internship at [Company] where I worked on [Project]. I'm passionate about [Interest] and I'm looking forward to contributing my skills to your team.\"\n\n💡 Tips:\n- Keep it under 2 minutes\n- Be confident but natural\n- End with enthusiasm about the opportunity\n\n🇮🇳 Yaad rakhein: Introduction mein apni strength aur relevant experience pe focus karein.",
  since_for: "**Since vs For** — Simple explanation:\n\n📌 **FOR** = duration of time (kitne time se)\n- I have lived here **for** 5 years.\n- She studied **for** 3 hours.\n\n📌 **SINCE** = starting point in time (kab se)\n- I have lived here **since** 2020.\n- She has been studying **since** morning.\n\n✅ Quick test:\n- 'I have been working here ___ Monday' → **since** (specific point)\n- 'I have been working here ___ 3 days' → **for** (duration)\n\n🇮🇳 Simple yaad rakhein: FOR = kitna time, SINCE = kab se",
  confident: "How to sound more confident in English:\n\n1. **Speak Slowly**: Fast speaking often sounds nervous, not confident.\n2. **Use Filler Words Less**: Replace 'um', 'uh' with brief pauses.\n3. **Lower Your Pitch Slightly**: A slightly lower, steady voice sounds authoritative.\n4. **Power Phrases**: Use 'I believe', 'In my experience', 'I'm confident that'\n5. **Practice Power Poses**: Stand tall before speaking — it affects your voice!\n6. **Prepare & Practice**: Confidence comes from knowing your material.\n\n🎯 Exercise: Record yourself speaking for 2 minutes daily on any topic. Listen back and notice improvements.\n\n🇮🇳 Tip: Confidence practice ke liye roz aaina ke saamne English mein baat karein.",
};

function getAIResponse(input: string): string {
  const lower = input.toLowerCase();
  if (lower.includes('grammar') || lower.includes('mistake')) return aiResponses.grammar;
  if (lower.includes('pronunciation') || lower.includes('pronounce') || lower.includes('speak better')) return aiResponses.pronunciation;
  if (lower.includes('interview') || lower.includes('tip') || lower.includes('fresher')) return aiResponses.interview;
  if (lower.includes('introduce') || lower.includes('about myself') || lower.includes('introduction')) return aiResponses.introduce;
  if (lower.includes('since') || lower.includes('for')) return aiResponses.since_for;
  if (lower.includes('confident') || lower.includes('confidence') || lower.includes('nervous')) return aiResponses.confident;

  return `Great question! Here's my advice:\n\nPractice is the most important thing for improving your English. Here are some general tips:\n\n1. **Daily Practice**: Even 15 minutes daily makes a huge difference.\n2. **Think in English**: Try to think in English instead of translating from your native language.\n3. **Read Aloud**: This improves both pronunciation and fluency.\n4. **Watch English Content**: Movies, podcasts, and YouTube videos with subtitles.\n5. **Don't Fear Mistakes**: Every mistake is a learning opportunity!\n\n🇮🇳 Yaad rakhein: Roz thodi practice se bahut improvement hoti hai. Galtiyon se mat darein!\n\nFeel free to ask me anything specific about grammar, vocabulary, pronunciation, or interview preparation! 😊`;
}

export default function ChatbotPage() {
  const { darkMode, chatMessages, addChatMessage, clearChat } = useStore();
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);

  const card = darkMode ? 'bg-surface-card/80 border-glass-border' : 'bg-white border-gray-200';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [chatMessages, typing]);

  const handleSend = (e?: FormEvent) => {
    e?.preventDefault();
    const msg = input.trim();
    if (!msg) return;
    addChatMessage({ role: 'user', content: msg });
    setInput('');
    setTyping(true);
    setTimeout(() => {
      const response = getAIResponse(msg);
      addChatMessage({ role: 'assistant', content: response });
      setTyping(false);
    }, 1200);
  };

  const handleQuickPrompt = (prompt: string) => {
    addChatMessage({ role: 'user', content: prompt });
    setTyping(true);
    setTimeout(() => {
      const response = getAIResponse(prompt);
      addChatMessage({ role: 'assistant', content: response });
      setTyping(false);
    }, 1200);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)]">
      {/* Header */}
      <div className={`px-4 py-3 border-b flex items-center justify-between ${darkMode ? 'border-glass-border' : 'border-gray-200'}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-neon-purple to-purple-600 flex items-center justify-center shadow-lg">
            <Sparkles size={18} className="text-white" />
          </div>
          <div>
            <h2 className="font-bold text-sm">AI English Coach</h2>
            <p className={`text-xs ${muted}`}>Grammar • Pronunciation • Interview Tips</p>
          </div>
        </div>
        <button onClick={clearChat} className={`p-2 rounded-lg ${darkMode ? 'hover:bg-white/10' : 'hover:bg-gray-100'} transition-colors`} title="Clear chat">
          <Trash2 size={16} className={muted} />
        </button>
      </div>

      {/* Messages */}
      <div ref={chatRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {chatMessages.length === 0 && (
          <div className="text-center py-12">
            <div className="text-5xl mb-4">🤖</div>
            <h3 className="font-bold text-lg mb-2">AI English Coach</h3>
            <p className={`text-sm ${muted} mb-6 max-w-sm mx-auto`}>
              Ask me anything about English grammar, pronunciation, interview tips, or get help improving your speaking skills!
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {quickPrompts.map((p, i) => (
                <button
                  key={i}
                  onClick={() => handleQuickPrompt(p)}
                  className={`px-4 py-2 rounded-xl text-xs font-medium ${card} border hover:scale-105 transition-all flex items-center gap-1.5`}
                >
                  <Lightbulb size={12} className="text-neon-orange" /> {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {chatMessages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'bg-gradient-to-r from-brand-500 to-brand-600 text-white rounded-br-md'
                : darkMode
                  ? 'bg-surface-elevated border border-glass-border text-gray-200 rounded-bl-md'
                  : 'bg-gray-100 text-gray-700 rounded-bl-md'
            }`}>
              <div className="whitespace-pre-wrap">{msg.content}</div>
            </div>
          </div>
        ))}

        {typing && (
          <div className="flex justify-start">
            <div className={`rounded-2xl px-4 py-3 rounded-bl-md ${darkMode ? 'bg-surface-elevated border border-glass-border' : 'bg-gray-100'}`}>
              <div className="flex gap-1">
                <div className="w-2 h-2 rounded-full bg-brand-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 rounded-full bg-brand-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 rounded-full bg-brand-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className={`px-4 py-3 border-t ${darkMode ? 'border-glass-border' : 'border-gray-200'}`}>
        <div className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${darkMode ? 'bg-surface-card border-glass-border' : 'bg-white border-gray-300'}`}>
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Ask anything about English..."
            className={`flex-1 bg-transparent outline-none text-sm ${darkMode ? 'placeholder-gray-500' : 'placeholder-gray-400'}`}
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className={`p-2 rounded-lg transition-colors ${input.trim() ? 'bg-brand-500 text-white hover:bg-brand-600' : darkMode ? 'text-gray-600' : 'text-gray-300'}`}
          >
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}
