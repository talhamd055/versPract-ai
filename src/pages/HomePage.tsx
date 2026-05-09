import { useStore } from '../store/useStore';
import { Mic, BookOpen, MessageSquare, ClipboardList, Trophy, Target, Flame, TrendingUp, ChevronRight, Star, Sparkles, Volume2, PenTool } from 'lucide-react';

export default function HomePage() {
  const { darkMode, userName, xp, streak, scores, achievements, dailyChallenges, completeChallenge, setCurrentPage, addXP } = useStore();
  const card = darkMode ? 'bg-surface-card/80 border-glass-border' : 'bg-white border-gray-200';
  const cardHover = darkMode ? 'hover:bg-surface-elevated/80' : 'hover:bg-gray-50';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';
  const subtle = darkMode ? 'text-gray-500' : 'text-gray-400';

  const avgScore = scores.length > 0 ? Math.round(scores.reduce((s, sc) => s + sc.overall, 0) / scores.length) : 0;
  const speakingLevel = avgScore >= 80 ? 'Advanced' : avgScore >= 60 ? 'Intermediate' : avgScore >= 30 ? 'Beginner' : 'Starter';
  const recentScores = scores.slice(0, 5);
  const unlockedCount = achievements.filter(a => a.unlocked).length;

  const practiceModules = [
    { id: 'interview', label: 'AI Interview', icon: Mic, color: 'from-brand-500 to-brand-600', desc: 'Practice with AI interviewer' },
    { id: 'practice', label: 'Speaking', icon: BookOpen, color: 'from-neon-green to-teal-500', desc: '7 speaking modules' },
    { id: 'writing', label: 'Writing', icon: PenTool, color: 'from-cyan-500 to-blue-500', desc: 'Typing & writing tests' },
    { id: 'chatbot', label: 'AI Coach', icon: MessageSquare, color: 'from-neon-purple to-purple-600', desc: 'Grammar & tips' },
    { id: 'voice', label: 'Voice AI', icon: Volume2, color: 'from-neon-pink to-rose-600', desc: 'Conversation practice' },
    { id: 'mocktest', label: 'Mock Test', icon: ClipboardList, color: 'from-neon-orange to-orange-600', desc: 'Full assessment' },
  ];

  return (
    <div className="p-4 lg:p-6 max-w-6xl mx-auto space-y-6">
      {/* Hero Welcome */}
      <div className={`relative overflow-hidden rounded-2xl p-6 sm:p-8 bg-gradient-to-br from-brand-600 via-brand-500 to-neon-green animate-gradient text-white`}>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/3 -translate-x-1/4" />
        <div className="relative">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white/70 text-sm mb-1">Welcome back,</p>
              <h1 className="text-2xl sm:text-3xl font-bold mb-2">{userName} 👋</h1>
              <p className="text-white/80 text-sm max-w-md">
                Practice your English speaking skills with AI-powered exercises. Every session makes you better!
              </p>
            </div>
            <div className="hidden sm:block text-right">
              <div className="text-5xl font-bold opacity-90">{streak}</div>
              <div className="text-sm text-white/70">Day Streak 🔥</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 mt-6">
            <button
              onClick={() => setCurrentPage('practice')}
              className="px-6 py-2.5 bg-white text-brand-600 rounded-xl font-semibold text-sm hover:bg-white/90 transition-colors shadow-lg flex items-center gap-2"
            >
              <Sparkles size={16} /> Continue Practice
            </button>
            <button
              onClick={() => setCurrentPage('interview')}
              className="px-6 py-2.5 bg-white/15 backdrop-blur-sm text-white rounded-xl font-semibold text-sm hover:bg-white/25 transition-colors flex items-center gap-2"
            >
              <Mic size={16} /> AI Interview
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'Speaking Level', value: speakingLevel, icon: Target, gradient: 'from-brand-500/20 to-neon-green/20', textColor: 'text-brand-400' },
          { label: 'Current Streak', value: `${streak} days`, icon: Flame, gradient: 'from-orange-500/20 to-red-500/20', textColor: 'text-orange-400' },
          { label: 'Total XP', value: `${xp}`, icon: Star, gradient: 'from-yellow-500/20 to-amber-500/20', textColor: 'text-yellow-400' },
          { label: 'Avg Score', value: avgScore > 0 ? `${avgScore}%` : '—', icon: TrendingUp, gradient: 'from-neon-green/20 to-emerald-500/20', textColor: 'text-neon-green' },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className={`${card} border rounded-xl p-4 ${cardHover} transition-all duration-200`}>
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center mb-3`}>
                <Icon size={18} className={stat.textColor} />
              </div>
              <p className={`text-xs ${subtle} mb-0.5`}>{stat.label}</p>
              <p className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{stat.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Access Modules */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Sparkles size={20} className="text-brand-400" /> Quick Start
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {practiceModules.map(mod => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.id}
                  onClick={() => setCurrentPage(mod.id)}
                  className={`${card} border rounded-xl p-4 text-left ${cardHover} transition-all duration-200 group`}
                >
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${mod.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                    <Icon size={20} className="text-white" />
                  </div>
                  <p className="font-semibold text-sm">{mod.label}</p>
                  <p className={`text-xs mt-0.5 ${subtle}`}>{mod.desc}</p>
                </button>
              );
            })}
          </div>

          {/* Recent Scores */}
          {recentScores.length > 0 && (
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2 mb-3">
                <TrendingUp size={20} className="text-neon-green" /> Recent Scores
              </h2>
              <div className="space-y-2">
                {recentScores.map((sc, i) => (
                  <div key={i} className={`${card} border rounded-xl p-4 flex items-center gap-4`}>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg ${
                      sc.overall >= 80 ? 'bg-neon-green/20 text-neon-green' :
                      sc.overall >= 60 ? 'bg-brand-500/20 text-brand-400' :
                      sc.overall >= 40 ? 'bg-neon-orange/20 text-neon-orange' :
                      'bg-neon-pink/20 text-neon-pink'
                    }`}>
                      {sc.overall}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{sc.module}</p>
                      <p className={`text-xs ${subtle}`}>{new Date(sc.date).toLocaleDateString()}</p>
                    </div>
                    <div className={`text-xs px-2 py-1 rounded-full font-medium ${
                      sc.overall >= 80 ? 'bg-neon-green/15 text-neon-green' :
                      sc.overall >= 60 ? 'bg-brand-500/15 text-brand-400' :
                      'bg-neon-orange/15 text-neon-orange'
                    }`}>
                      {sc.overall >= 80 ? 'Excellent' : sc.overall >= 60 ? 'Good' : 'Practice'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          {/* Daily Challenges */}
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2 mb-3">
              🎯 Daily Challenges
            </h2>
            <div className="space-y-2">
              {dailyChallenges.map(ch => (
                <div key={ch.id} className={`${card} border rounded-xl p-4 flex items-center gap-3 ${!ch.completed ? cardHover : ''} transition-all`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${
                    ch.completed ? 'bg-neon-green/20' : darkMode ? 'bg-white/5' : 'bg-gray-100'
                  }`}>
                    {ch.completed ? '✅' : '⭐'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold ${ch.completed ? 'line-through opacity-50' : ''}`}>{ch.title}</p>
                    <p className={`text-xs ${subtle}`}>{ch.desc}</p>
                  </div>
                  {!ch.completed ? (
                    <button
                      onClick={() => { completeChallenge(ch.id); addXP(ch.xp); }}
                      className="text-xs px-3 py-1.5 rounded-lg bg-brand-500/15 text-brand-400 font-semibold hover:bg-brand-500/25 transition-colors"
                    >
                      +{ch.xp} XP
                    </button>
                  ) : (
                    <span className="text-xs text-neon-green font-semibold">Done!</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Achievements */}
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2 mb-3">
              🏆 Achievements <span className={`text-xs font-normal ${muted}`}>{unlockedCount}/{achievements.length}</span>
            </h2>
            <div className="grid grid-cols-5 gap-2">
              {achievements.map(a => (
                <div
                  key={a.id}
                  className={`aspect-square rounded-xl flex items-center justify-center text-xl ${
                    a.unlocked
                      ? darkMode ? 'bg-white/10' : 'bg-gray-100'
                      : darkMode ? 'bg-white/5 opacity-30 grayscale' : 'bg-gray-50 opacity-40 grayscale'
                  }`}
                  title={`${a.title}: ${a.desc}`}
                >
                  {a.icon}
                </div>
              ))}
            </div>
          </div>

          {/* Motivational Cards */}
          <div className={`${card} border rounded-xl p-5 neon-border`}>
            <div className="text-2xl mb-2">💡</div>
            <p className="font-semibold text-sm mb-1">Tip of the Day</p>
            <p className={`text-xs ${muted} leading-relaxed`}>
              Practice speaking for at least 10 minutes daily. Consistency is the key to fluency. 
              Record yourself and listen back to identify areas for improvement.
            </p>
          </div>

          <button
            onClick={() => setCurrentPage('scores')}
            className={`w-full ${card} border rounded-xl p-4 flex items-center gap-3 ${cardHover} transition-all`}
          >
            <Trophy size={20} className="text-yellow-400" />
            <span className="flex-1 text-left font-semibold text-sm">View Full Progress</span>
            <ChevronRight size={16} className={muted} />
          </button>
        </div>
      </div>
    </div>
  );
}
