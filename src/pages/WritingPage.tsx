import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Keyboard, PenTool, Mail, FileText, Headphones, PuzzleIcon, CheckSquare, MessageSquare, ArrowLeft, ChevronRight } from 'lucide-react';
import TypingTest from '../components/writing/TypingTest';
import SentenceWriting from '../components/writing/SentenceWriting';
import EmailWriting from '../components/writing/EmailWriting';
import EssayWriting from '../components/writing/EssayWriting';
import DictationPractice from '../components/writing/DictationPractice';
import FillBlanks from '../components/writing/FillBlanks';
import ParagraphCorrection from '../components/writing/ParagraphCorrection';
import WritingCoach from '../components/writing/WritingCoach';

const modules = [
  { id: 'typing', label: 'Typing Speed Test', icon: Keyboard, emoji: '⌨️', desc: 'Test your typing speed & accuracy', color: 'from-brand-500 to-brand-600' },
  { id: 'sentence', label: 'Sentence Writing', icon: PenTool, emoji: '✍️', desc: 'Practice grammar & punctuation', color: 'from-neon-green to-teal-500' },
  { id: 'email', label: 'Email Writing', icon: Mail, emoji: '📧', desc: 'Professional email practice', color: 'from-neon-orange to-orange-500' },
  { id: 'essay', label: 'Essay Writing', icon: FileText, emoji: '📝', desc: 'Write on various topics', color: 'from-neon-purple to-purple-600' },
  { id: 'dictation', label: 'Dictation Practice', icon: Headphones, emoji: '🎧', desc: 'Type what you hear', color: 'from-neon-pink to-rose-500' },
  { id: 'fillblanks', label: 'Fill in the Blanks', icon: PuzzleIcon, emoji: '🧩', desc: 'Grammar & vocabulary exercises', color: 'from-yellow-500 to-amber-500' },
  { id: 'correction', label: 'Paragraph Correction', icon: CheckSquare, emoji: '✅', desc: 'Fix grammar mistakes', color: 'from-emerald-500 to-green-600' },
  { id: 'coach', label: 'AI Writing Coach', icon: MessageSquare, emoji: '🤖', desc: 'Get writing tips & help', color: 'from-cyan-500 to-blue-500' },
];

export default function WritingPage() {
  const { darkMode, typingScores, bestWPM, writingScores } = useStore();
  const [activeModule, setActiveModule] = useState<string | null>(null);

  const card = darkMode ? 'bg-surface-card/80 border-glass-border' : 'bg-white border-gray-200';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';

  const avgWritingScore = writingScores.length > 0
    ? Math.round(writingScores.reduce((s, sc) => s + sc.overall, 0) / writingScores.length)
    : 0;

  // Module selection
  if (!activeModule) {
    return (
      <div className="p-4 lg:p-6 max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">✍️ Writing & Typing Practice</h1>
          <p className={`text-sm ${muted}`}>Improve your typing speed and writing skills</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className={`${card} border rounded-xl p-4`}>
            <p className={`text-xs ${muted} mb-1`}>Best WPM</p>
            <p className="text-2xl font-bold gradient-text">{bestWPM || '—'}</p>
          </div>
          <div className={`${card} border rounded-xl p-4`}>
            <p className={`text-xs ${muted} mb-1`}>Typing Tests</p>
            <p className="text-2xl font-bold text-neon-green">{typingScores.length}</p>
          </div>
          <div className={`${card} border rounded-xl p-4`}>
            <p className={`text-xs ${muted} mb-1`}>Writing Score</p>
            <p className="text-2xl font-bold text-neon-purple">{avgWritingScore || '—'}%</p>
          </div>
          <div className={`${card} border rounded-xl p-4`}>
            <p className={`text-xs ${muted} mb-1`}>Exercises Done</p>
            <p className="text-2xl font-bold text-neon-orange">{writingScores.length}</p>
          </div>
        </div>

        {/* Module Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {modules.map(m => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                onClick={() => setActiveModule(m.id)}
                className={`${card} border rounded-2xl p-5 text-left hover:scale-[1.02] transition-all duration-200 group`}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${m.color} flex items-center justify-center text-xl mb-3 group-hover:scale-110 transition-transform shadow-lg`}>
                  {m.emoji}
                </div>
                <h3 className="font-bold text-sm mb-1 flex items-center gap-1.5">
                  <Icon size={14} /> {m.label}
                </h3>
                <p className={`text-xs ${muted}`}>{m.desc}</p>
                <div className={`mt-3 flex items-center gap-1 text-xs font-semibold ${darkMode ? 'text-brand-400' : 'text-brand-600'}`}>
                  Start <ChevronRight size={14} />
                </div>
              </button>
            );
          })}
        </div>

        {/* Recent Activity */}
        {(typingScores.length > 0 || writingScores.length > 0) && (
          <div>
            <h2 className="text-lg font-bold mb-3">📊 Recent Activity</h2>
            <div className="space-y-2">
              {typingScores.slice(0, 3).map((sc, i) => (
                <div key={`t-${i}`} className={`${card} border rounded-xl p-4 flex items-center gap-4`}>
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-brand-500/20 to-brand-600/20 flex items-center justify-center text-lg">⌨️</div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">Typing Test • {sc.difficulty}</p>
                    <p className={`text-xs ${muted}`}>{sc.wpm} WPM • {sc.accuracy}% accuracy</p>
                  </div>
                  <p className={`text-xs ${muted}`}>{new Date(sc.date).toLocaleDateString()}</p>
                </div>
              ))}
              {writingScores.slice(0, 3).map((sc, i) => (
                <div key={`w-${i}`} className={`${card} border rounded-xl p-4 flex items-center gap-4`}>
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-neon-purple/20 to-purple-600/20 flex items-center justify-center text-lg">✍️</div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{sc.type}</p>
                    <p className={`text-xs ${muted}`}>Score: {sc.overall}%</p>
                  </div>
                  <p className={`text-xs ${muted}`}>{new Date(sc.date).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Module header
  const moduleInfo = modules.find(m => m.id === activeModule)!;
  const ModuleHeader = () => (
    <div className="flex items-center gap-3 mb-6">
      <button onClick={() => setActiveModule(null)} className={`p-2 rounded-xl ${darkMode ? 'hover:bg-white/10' : 'hover:bg-gray-100'} transition-colors`}>
        <ArrowLeft size={20} />
      </button>
      <div className="flex items-center gap-2">
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${moduleInfo.color} flex items-center justify-center text-lg shadow-lg`}>
          {moduleInfo.emoji}
        </div>
        <div>
          <h2 className="font-bold">{moduleInfo.label}</h2>
          <p className={`text-xs ${muted}`}>{moduleInfo.desc}</p>
        </div>
      </div>
    </div>
  );

  // Render active module
  return (
    <div className="p-4 lg:p-6 max-w-4xl mx-auto">
      <ModuleHeader />
      {activeModule === 'typing' && <TypingTest />}
      {activeModule === 'sentence' && <SentenceWriting />}
      {activeModule === 'email' && <EmailWriting />}
      {activeModule === 'essay' && <EssayWriting />}
      {activeModule === 'dictation' && <DictationPractice />}
      {activeModule === 'fillblanks' && <FillBlanks />}
      {activeModule === 'correction' && <ParagraphCorrection />}
      {activeModule === 'coach' && <WritingCoach />}
    </div>
  );
}
