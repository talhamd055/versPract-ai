import { ReactNode } from 'react';
import { useStore } from '../store/useStore';
import { Home, Mic, BookOpen, MessageSquare, ClipboardList, Trophy, Settings, Moon, Sun, Menu, X, Zap, Volume2, PenTool } from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'interview', label: 'AI Interview', icon: Mic },
  { id: 'practice', label: 'Practice', icon: BookOpen },
  { id: 'writing', label: 'Writing', icon: PenTool },
  { id: 'chatbot', label: 'AI Coach', icon: MessageSquare },
  { id: 'voice', label: 'Voice AI', icon: Volume2 },
  { id: 'mocktest', label: 'Mock Test', icon: ClipboardList },
  { id: 'scores', label: 'Scores', icon: Trophy },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Layout({ children }: { children: ReactNode }) {
  const { darkMode, toggleDarkMode, currentPage, setCurrentPage, xp, level, streak } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);

  const bg = darkMode ? 'bg-surface-dark text-white' : 'bg-gray-50 text-gray-900';
  const sidebarBg = darkMode ? 'bg-surface-card/95 border-glass-border' : 'bg-white/95 border-gray-200';
  const headerBg = darkMode ? 'bg-surface-card/80 border-glass-border' : 'bg-white/90 border-gray-200';

  return (
    <div className={`min-h-screen ${bg} transition-colors duration-300`}>
      {/* Header */}
      <header className={`fixed top-0 left-0 right-0 z-50 ${headerBg} backdrop-blur-xl border-b h-16 flex items-center px-4 lg:px-6`}>
        <button onClick={() => setMenuOpen(!menuOpen)} className="lg:hidden p-2 rounded-xl hover:bg-white/10 transition-colors mr-2">
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-neon-green flex items-center justify-center shadow-lg">
            <Zap size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold leading-tight gradient-text">VersPract AI</h1>
            <p className={`text-[10px] leading-none ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Smart English Trainer</p>
          </div>
        </div>

        {/* Stats bar */}
        <div className="hidden sm:flex items-center gap-4 ml-auto mr-4">
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${darkMode ? 'bg-orange-500/15 text-orange-400' : 'bg-orange-100 text-orange-600'}`}>
            🔥 {streak}
          </div>
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${darkMode ? 'bg-brand-500/15 text-brand-400' : 'bg-brand-100 text-brand-600'}`}>
            ⚡ {xp} XP
          </div>
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${darkMode ? 'bg-neon-green/15 text-neon-green' : 'bg-teal-100 text-teal-600'}`}>
            🎯 Lv.{level}
          </div>
        </div>

        {/* Dark mode toggle */}
        <button
          onClick={toggleDarkMode}
          className={`p-2 rounded-xl transition-colors ml-auto sm:ml-0 ${darkMode ? 'hover:bg-white/10 text-yellow-400' : 'hover:bg-gray-100 text-gray-600'}`}
        >
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </header>

      {/* Sidebar - Desktop */}
      <aside className={`hidden lg:flex fixed left-0 top-16 bottom-0 w-64 ${sidebarBg} backdrop-blur-xl border-r flex-col z-40`}>
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map(item => {
            const active = currentPage === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  active
                    ? darkMode
                      ? 'bg-brand-500/20 text-brand-400 shadow-lg shadow-brand-500/10'
                      : 'bg-brand-100 text-brand-600 shadow-md'
                    : darkMode
                      ? 'text-gray-400 hover:bg-white/5 hover:text-white'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <Icon size={20} />
                {item.label}
                {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-400" />}
              </button>
            );
          })}
        </nav>

        {/* XP Progress */}
        <div className={`p-4 m-3 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-100'}`}>
          <div className="flex items-center justify-between text-xs mb-2">
            <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Level {level}</span>
            <span className={darkMode ? 'text-brand-400' : 'text-brand-600'}>{xp % 200}/200 XP</span>
          </div>
          <div className={`h-2 rounded-full overflow-hidden ${darkMode ? 'bg-white/10' : 'bg-gray-200'}`}>
            <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-neon-green transition-all duration-500"
              style={{ width: `${(xp % 200) / 200 * 100}%` }} />
          </div>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      {menuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
          <div className={`relative w-72 ${sidebarBg} backdrop-blur-xl border-r flex flex-col pt-4 animate-[fadeSlideIn_0.2s_ease-out]`}>
            <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
              {navItems.map(item => {
                const active = currentPage === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => { setCurrentPage(item.id); setMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      active
                        ? darkMode ? 'bg-brand-500/20 text-brand-400' : 'bg-brand-100 text-brand-600'
                        : darkMode ? 'text-gray-400 hover:bg-white/5' : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon size={20} />
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Mobile stats */}
            <div className="p-4 flex gap-2">
              <div className={`flex-1 text-center py-2 rounded-lg text-xs font-bold ${darkMode ? 'bg-orange-500/15 text-orange-400' : 'bg-orange-100 text-orange-600'}`}>🔥 {streak}</div>
              <div className={`flex-1 text-center py-2 rounded-lg text-xs font-bold ${darkMode ? 'bg-brand-500/15 text-brand-400' : 'bg-brand-100 text-brand-600'}`}>⚡ {xp}</div>
              <div className={`flex-1 text-center py-2 rounded-lg text-xs font-bold ${darkMode ? 'bg-neon-green/15 text-neon-green' : 'bg-teal-100 text-teal-600'}`}>Lv.{level}</div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom nav - Mobile */}
      <nav className={`lg:hidden fixed bottom-0 left-0 right-0 z-40 ${headerBg} backdrop-blur-xl border-t flex justify-around py-1.5 px-1 safe-bottom`}>
        {navItems.slice(0, 5).map(item => {
          const active = currentPage === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className={`flex flex-col items-center gap-0.5 py-1.5 px-2 rounded-xl transition-all text-[10px] font-medium ${
                active
                  ? darkMode ? 'text-brand-400' : 'text-brand-600'
                  : darkMode ? 'text-gray-500' : 'text-gray-400'
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2.5 : 1.8} />
              {item.label}
              {active && <div className="w-4 h-0.5 rounded-full bg-brand-400 mt-0.5" />}
            </button>
          );
        })}
      </nav>

      {/* Main content */}
      <main className="pt-16 lg:pl-64 pb-20 lg:pb-4">
        <div className="page-enter">
          {children}
        </div>
      </main>
    </div>
  );
}
