import { useState, useRef, useEffect, FormEvent } from 'react';
import { useStore } from '../../store/useStore';
import { writingCoachResponses } from '../../data/writingData';
import { Send, Trash2, Lightbulb, Sparkles } from 'lucide-react';

const quickPrompts = [
  { label: "Grammar tips", query: "Explain common grammar mistakes" },
  { label: "Professional writing", query: "How to write professionally" },
  { label: "Vocabulary building", query: "Improve my vocabulary" },
  { label: "Email writing", query: "Help me write professional emails" },
  { label: "Essay structure", query: "How to structure an essay" },
  { label: "Punctuation", query: "Explain punctuation rules" },
];

function getWritingResponse(input: string): string {
  const lower = input.toLowerCase();
  
  if (lower.includes('grammar') || lower.includes('mistake')) {
    return writingCoachResponses.grammar;
  }
  if (lower.includes('professional') || lower.includes('formal') || lower.includes('business')) {
    return writingCoachResponses.professional;
  }
  if (lower.includes('vocabulary') || lower.includes('words') || lower.includes('synonym')) {
    return writingCoachResponses.vocabulary;
  }
  if (lower.includes('email') || lower.includes('mail')) {
    return writingCoachResponses.email;
  }
  if (lower.includes('essay') || lower.includes('structure')) {
    return `**Essay Writing Structure:**

**1. Introduction (10-15%)**
- Hook: Start with an interesting fact, question, or statement
- Background: Briefly introduce the topic
- Thesis: State your main argument clearly

**2. Body Paragraphs (70-80%)**
Each paragraph should have:
- Topic sentence (main point)
- Supporting evidence/examples
- Explanation of how it supports your thesis
- Transition to next paragraph

**3. Conclusion (10-15%)**
- Restate thesis differently
- Summarize key points
- End with a thought-provoking statement

**Tips:**
- Use transition words: "Furthermore", "However", "Therefore"
- One idea per paragraph
- Support claims with evidence
- Proofread for errors

🇮🇳 **Simple structure:** Introduction mein topic introduce karein, body mein points explain karein, aur conclusion mein summarize karein.`;
  }
  if (lower.includes('punctuation') || lower.includes('comma') || lower.includes('period')) {
    return `**Punctuation Rules Made Simple:**

**Period (.)** - End of a sentence
- I went to the store.

**Comma (,)** - Pause or list separator
- I bought apples, oranges, and bananas.
- However, I forgot the milk.

**Apostrophe (')** - Possession or contractions
- John's book (possession)
- It's = It is (contraction)
- Its = belonging to it (no apostrophe!)

**Colon (:)** - Introduces a list or explanation
- I need three things: patience, practice, and persistence.

**Semicolon (;)** - Connects related sentences
- I love reading; it expands my mind.

**Question Mark (?)** - End of a question
- How are you?

**Exclamation Mark (!)** - Shows emotion (use sparingly)
- That's amazing!

🇮🇳 **Yaad rakhein:** Comma list ke liye, period sentence ke end mein, aur apostrophe possession ke liye use hota hai.`;
  }

  // Default response
  return `Great question! Here are some general writing tips:

**1. Plan Before Writing**
- Outline your main points
- Organize ideas logically

**2. Write Clearly**
- Use simple, direct sentences
- Avoid unnecessary jargon
- One idea per paragraph

**3. Edit & Proofread**
- Read aloud to catch errors
- Check for spelling mistakes
- Verify punctuation

**4. Practice Daily**
- Write something every day
- Keep a journal
- Read good writing to learn patterns

**5. Get Feedback**
- Share your writing with others
- Learn from corrections
- Be open to improvement

🇮🇳 **Hindi tip:** Likhne se pehle sochein, clearly likhein, aur zaroor proofread karein. Practice sabse important hai!

Feel free to ask specific questions about grammar, vocabulary, emails, or essays! 😊`;
}

export default function WritingCoach() {
  const { darkMode, writingChatMessages, addWritingChatMessage, clearWritingChat } = useStore();
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);

  const card = darkMode ? 'bg-surface-card/80 border-glass-border' : 'bg-white border-gray-200';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [writingChatMessages, typing]);

  const handleSend = (e?: FormEvent) => {
    e?.preventDefault();
    const msg = input.trim();
    if (!msg) return;
    addWritingChatMessage({ role: 'user', content: msg });
    setInput('');
    setTyping(true);
    setTimeout(() => {
      const response = getWritingResponse(msg);
      addWritingChatMessage({ role: 'assistant', content: response });
      setTyping(false);
    }, 1000);
  };

  const handleQuickPrompt = (query: string) => {
    addWritingChatMessage({ role: 'user', content: query });
    setTyping(true);
    setTimeout(() => {
      const response = getWritingResponse(query);
      addWritingChatMessage({ role: 'assistant', content: response });
      setTyping(false);
    }, 1000);
  };

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 12rem)' }}>
      {/* Header */}
      <div className={`px-4 py-3 border-b flex items-center justify-between ${darkMode ? 'border-glass-border' : 'border-gray-200'}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center shadow-lg">
            <Sparkles size={18} className="text-white" />
          </div>
          <div>
            <h2 className="font-bold text-sm">AI Writing Coach</h2>
            <p className={`text-xs ${muted}`}>Grammar • Vocabulary • Writing Tips</p>
          </div>
        </div>
        <button onClick={clearWritingChat} className={`p-2 rounded-lg ${darkMode ? 'hover:bg-white/10' : 'hover:bg-gray-100'} transition-colors`} title="Clear chat">
          <Trash2 size={16} className={muted} />
        </button>
      </div>

      {/* Messages */}
      <div ref={chatRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {writingChatMessages.length === 0 && (
          <div className="text-center py-8">
            <div className="text-5xl mb-4">✍️</div>
            <h3 className="font-bold text-lg mb-2">AI Writing Coach</h3>
            <p className={`text-sm ${muted} mb-6 max-w-sm mx-auto`}>
              Get help with grammar, vocabulary, essay writing, professional emails, and more!
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {quickPrompts.map((p, i) => (
                <button
                  key={i}
                  onClick={() => handleQuickPrompt(p.query)}
                  className={`px-4 py-2 rounded-xl text-xs font-medium ${card} border hover:scale-105 transition-all flex items-center gap-1.5`}
                >
                  <Lightbulb size={12} className="text-neon-orange" /> {p.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {writingChatMessages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-br-md'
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
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '300ms' }} />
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
            placeholder="Ask about grammar, vocabulary, essays..."
            className={`flex-1 bg-transparent outline-none text-sm ${darkMode ? 'placeholder-gray-500' : 'placeholder-gray-400'}`}
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className={`p-2 rounded-lg transition-colors ${input.trim() ? 'bg-cyan-500 text-white hover:bg-cyan-600' : darkMode ? 'text-gray-600' : 'text-gray-300'}`}
          >
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}
