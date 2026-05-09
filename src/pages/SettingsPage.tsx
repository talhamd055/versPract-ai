import { useState } from 'react';
import { useStore } from '../store/useStore';
import { User, Moon, Sun, Trash2, Download, Info, Volume2, Shield } from 'lucide-react';

export default function SettingsPage() {
  const { darkMode, toggleDarkMode, userName, setUserName, scores, achievements, xp, streak } = useStore();
  const [name, setName] = useState(userName);
  const [saved, setSaved] = useState(false);

  const card = darkMode ? 'bg-surface-card/80 border-glass-border' : 'bg-white border-gray-200';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';
  const inputBg = darkMode ? 'bg-surface-elevated border-glass-border text-white' : 'bg-gray-50 border-gray-300 text-gray-900';

  const handleSaveName = () => {
    setUserName(name.trim() || 'Learner');
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExport = () => {
    const data = {
      userName,
      xp,
      streak,
      scores,
      achievements: achievements.filter(a => a.unlocked),
      exportDate: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `verspract-progress-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearData = () => {
    if (confirm('Are you sure you want to clear all progress data? This cannot be undone.')) {
      Object.keys(localStorage).filter(k => k.startsWith('verspract_')).forEach(k => localStorage.removeItem(k));
      window.location.reload();
    }
  };

  return (
    <div className="p-4 lg:p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold mb-1">⚙️ Settings</h1>
        <p className={`text-sm ${muted}`}>Customize your experience</p>
      </div>

      {/* Profile */}
      <div className={`${card} border rounded-2xl p-6 space-y-4`}>
        <h3 className="font-bold flex items-center gap-2"><User size={18} /> Profile</h3>
        <div>
          <label className={`text-sm ${muted} block mb-1`}>Display Name</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className={`flex-1 px-4 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-brand-500/50 ${inputBg}`}
              placeholder="Your name"
            />
            <button onClick={handleSaveName} className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-brand-500 hover:bg-brand-600 transition-colors">
              {saved ? '✓ Saved' : 'Save'}
            </button>
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className={`${card} border rounded-2xl p-6 space-y-4`}>
        <h3 className="font-bold flex items-center gap-2">{darkMode ? <Moon size={18} /> : <Sun size={18} />} Appearance</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-sm">Dark Mode</p>
            <p className={`text-xs ${muted}`}>Toggle dark/light theme</p>
          </div>
          <button
            onClick={toggleDarkMode}
            className={`w-14 h-8 rounded-full transition-colors relative ${darkMode ? 'bg-brand-500' : 'bg-gray-300'}`}
          >
            <div className={`w-6 h-6 rounded-full bg-white shadow-md absolute top-1 transition-transform ${darkMode ? 'translate-x-7' : 'translate-x-1'}`} />
          </button>
        </div>
      </div>

      {/* Audio */}
      <div className={`${card} border rounded-2xl p-6 space-y-4`}>
        <h3 className="font-bold flex items-center gap-2"><Volume2 size={18} /> Audio</h3>
        <div className={`p-3 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
          <p className="text-sm font-medium">Text-to-Speech</p>
          <p className={`text-xs ${muted}`}>Uses your browser's built-in speech synthesis. Quality varies by browser.</p>
        </div>
        <div className={`p-3 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
          <p className="text-sm font-medium">Speech Recognition</p>
          <p className={`text-xs ${muted}`}>Uses Web Speech API. Works best in Chrome. Requires microphone permission.</p>
        </div>
      </div>

      {/* Data */}
      <div className={`${card} border rounded-2xl p-6 space-y-4`}>
        <h3 className="font-bold flex items-center gap-2"><Shield size={18} /> Data & Privacy</h3>
        <p className={`text-xs ${muted}`}>All your data is stored locally on your device. No account required.</p>
        <div className="flex flex-col sm:flex-row gap-3">
          <button onClick={handleExport} className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold border ${card} hover:opacity-80 transition-opacity`}>
            <Download size={16} /> Export Progress
          </button>
          <button onClick={handleClearData} className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors">
            <Trash2 size={16} /> Clear All Data
          </button>
        </div>
      </div>

      {/* About */}
      <div className={`${card} border rounded-2xl p-6 space-y-3`}>
        <h3 className="font-bold flex items-center gap-2"><Info size={18} /> About</h3>
        <div className="space-y-1">
          <p className="text-sm font-medium gradient-text inline-block text-lg">VersPract AI</p>
          <p className={`text-xs ${muted}`}>Smart English Speaking Trainer</p>
          <p className={`text-xs ${muted} leading-relaxed mt-2`}>
            This is an AI-powered English speaking practice app designed for students preparing for interviews
            and spoken English assessments. All content is original and created for learning purposes only.
          </p>
          <p className={`text-xs ${muted} mt-2`}>
            Built with React, TypeScript, Tailwind CSS, and Web Speech API.
          </p>
        </div>
      </div>
    </div>
  );
}
