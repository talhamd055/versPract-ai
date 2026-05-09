import { useStore } from '../store/useStore';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, LineChart, Line, CartesianGrid } from 'recharts';
import { TrendingUp, Award, Target, Calendar, Keyboard, PenTool } from 'lucide-react';

export default function ScoresPage() {
  const { darkMode, scores, achievements, xp, streak, typingScores, bestWPM, writingScores } = useStore();
  const card = darkMode ? 'bg-surface-card/80 border-glass-border' : 'bg-white border-gray-200';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';

  // Aggregate stats
  const avgScores = scores.length > 0 ? {
    pronunciation: Math.round(scores.reduce((s, sc) => s + sc.pronunciation, 0) / scores.length),
    fluency: Math.round(scores.reduce((s, sc) => s + sc.fluency, 0) / scores.length),
    grammar: Math.round(scores.reduce((s, sc) => s + sc.grammar, 0) / scores.length),
    vocabulary: Math.round(scores.reduce((s, sc) => s + sc.vocabulary, 0) / scores.length),
    confidence: Math.round(scores.reduce((s, sc) => s + sc.confidence, 0) / scores.length),
    overall: Math.round(scores.reduce((s, sc) => s + sc.overall, 0) / scores.length),
  } : null;

  const radarData = avgScores ? [
    { subject: 'Pronunciation', A: avgScores.pronunciation },
    { subject: 'Fluency', A: avgScores.fluency },
    { subject: 'Grammar', A: avgScores.grammar },
    { subject: 'Vocabulary', A: avgScores.vocabulary },
    { subject: 'Confidence', A: avgScores.confidence },
  ] : [];

  // Progress over time (last 10 scores)
  const progressData = scores.slice(0, 10).reverse().map((sc, i) => ({
    name: `#${i + 1}`,
    score: sc.overall,
  }));

  // Scores by module
  const moduleMap: Record<string, number[]> = {};
  scores.forEach(sc => {
    const mod = sc.module.split(' - ')[0].split(' Q')[0];
    if (!moduleMap[mod]) moduleMap[mod] = [];
    moduleMap[mod].push(sc.overall);
  });
  const barData = Object.entries(moduleMap).map(([name, vals]) => ({
    name: name.length > 12 ? name.slice(0, 12) + '…' : name,
    avg: Math.round(vals.reduce((s, v) => s + v, 0) / vals.length),
  })).slice(0, 8);

  const unlockedAchievements = achievements.filter(a => a.unlocked);

  return (
    <div className="p-4 lg:p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold mb-1">🏆 My Progress</h1>
        <p className={`text-sm ${muted}`}>Track your English speaking improvement</p>
      </div>

      {/* Stats summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        {[
          { label: 'Speaking Sessions', value: scores.length, icon: Target, color: 'text-brand-400' },
          { label: 'Avg Speaking', value: avgScores ? `${avgScores.overall}%` : '—', icon: TrendingUp, color: 'text-neon-green' },
          { label: 'Best WPM', value: bestWPM || '—', icon: Keyboard, color: 'text-neon-purple' },
          { label: 'Writing Tests', value: writingScores.length, icon: PenTool, color: 'text-cyan-400' },
          { label: 'Total XP', value: xp, icon: Award, color: 'text-yellow-400' },
          { label: 'Day Streak', value: streak, icon: Calendar, color: 'text-neon-orange' },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className={`${card} border rounded-xl p-4`}>
              <Icon size={20} className={`${s.color} mb-2`} />
              <p className="text-xl font-bold">{s.value}</p>
              <p className={`text-xs ${muted}`}>{s.label}</p>
            </div>
          );
        })}
      </div>

      {scores.length === 0 ? (
        <div className={`${card} border rounded-2xl p-12 text-center`}>
          <div className="text-5xl mb-4">📊</div>
          <h3 className="text-lg font-bold mb-2">No Scores Yet</h3>
          <p className={`text-sm ${muted}`}>Complete practice sessions to see your progress charts here!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Radar chart */}
          <div className={`${card} border rounded-2xl p-6`}>
            <h3 className="font-bold mb-4">🎯 Skill Overview</h3>
            <div className="h-64">
              <ResponsiveContainer>
                <RadarChart data={radarData}>
                  <PolarGrid stroke={darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'} />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: darkMode ? '#9ca3af' : '#6b7280', fontSize: 11 }} />
                  <Radar name="Score" dataKey="A" stroke="#818cf8" fill="#818cf8" fillOpacity={0.3} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Progress line chart */}
          <div className={`${card} border rounded-2xl p-6`}>
            <h3 className="font-bold mb-4">📈 Progress Over Time</h3>
            <div className="h-64">
              <ResponsiveContainer>
                <LineChart data={progressData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} />
                  <XAxis dataKey="name" tick={{ fill: darkMode ? '#9ca3af' : '#6b7280', fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: darkMode ? '#9ca3af' : '#6b7280', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: darkMode ? '#1a1a3e' : '#fff', border: 'none', borderRadius: 8 }} />
                  <Line type="monotone" dataKey="score" stroke="#22d3ee" strokeWidth={2} dot={{ fill: '#22d3ee', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bar chart by module */}
          {barData.length > 0 && (
            <div className={`${card} border rounded-2xl p-6 lg:col-span-2`}>
              <h3 className="font-bold mb-4">📊 Average by Module</h3>
              <div className="h-56">
                <ResponsiveContainer>
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} />
                    <XAxis dataKey="name" tick={{ fill: darkMode ? '#9ca3af' : '#6b7280', fontSize: 10 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: darkMode ? '#9ca3af' : '#6b7280', fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: darkMode ? '#1a1a3e' : '#fff', border: 'none', borderRadius: 8 }} />
                    <Bar dataKey="avg" fill="#818cf8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Achievements */}
      <div>
        <h2 className="text-lg font-bold mb-4">🏅 Achievements ({unlockedAchievements.length}/{achievements.length})</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {achievements.map(a => (
            <div key={a.id} className={`${card} border rounded-xl p-4 text-center ${!a.unlocked ? 'opacity-40 grayscale' : ''} transition-all`}>
              <div className="text-3xl mb-2">{a.icon}</div>
              <p className="font-semibold text-xs">{a.title}</p>
              <p className={`text-[10px] ${muted} mt-0.5`}>{a.desc}</p>
              {a.unlocked && a.date && <p className={`text-[10px] ${muted} mt-1`}>🎉 {new Date(a.date).toLocaleDateString()}</p>}
            </div>
          ))}
        </div>
      </div>

      {/* Recent history */}
      {scores.length > 0 && (
        <div>
          <h2 className="text-lg font-bold mb-4">🎤 Speaking History</h2>
          <div className="space-y-2">
            {scores.slice(0, 10).map((sc, i) => (
              <div key={i} className={`${card} border rounded-xl p-4 flex items-center gap-4`}>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold ${
                  sc.overall >= 80 ? 'bg-neon-green/20 text-neon-green' :
                  sc.overall >= 60 ? 'bg-brand-500/20 text-brand-400' :
                  sc.overall >= 40 ? 'bg-neon-orange/20 text-neon-orange' :
                  'bg-neon-pink/20 text-neon-pink'
                }`}>
                  {sc.overall}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{sc.module}</p>
                  <div className={`flex gap-3 text-xs ${muted} mt-0.5`}>
                    <span>P:{sc.pronunciation}</span>
                    <span>F:{sc.fluency}</span>
                    <span>G:{sc.grammar}</span>
                    <span>V:{sc.vocabulary}</span>
                    <span>C:{sc.confidence}</span>
                  </div>
                </div>
                <p className={`text-xs ${muted}`}>{new Date(sc.date).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Typing & Writing History */}
      {(typingScores.length > 0 || writingScores.length > 0) && (
        <div>
          <h2 className="text-lg font-bold mb-4">✍️ Writing & Typing History</h2>
          <div className="space-y-2">
            {typingScores.slice(0, 5).map((sc, i) => (
              <div key={`t-${i}`} className={`${card} border rounded-xl p-4 flex items-center gap-4`}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-neon-purple/20">
                  <Keyboard size={20} className="text-neon-purple" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-sm">Typing Test • {sc.difficulty}</p>
                  <p className={`text-xs ${muted}`}>{sc.wpm} WPM • {sc.accuracy}% accuracy • {sc.errors} errors</p>
                </div>
                <p className={`text-xs ${muted}`}>{new Date(sc.date).toLocaleDateString()}</p>
              </div>
            ))}
            {writingScores.slice(0, 5).map((sc, i) => (
              <div key={`w-${i}`} className={`${card} border rounded-xl p-4 flex items-center gap-4`}>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold ${
                  sc.overall >= 80 ? 'bg-cyan-500/20 text-cyan-400' :
                  sc.overall >= 60 ? 'bg-cyan-500/15 text-cyan-400' :
                  'bg-cyan-500/10 text-cyan-400'
                }`}>
                  {sc.overall}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-sm">{sc.type}</p>
                  <div className={`flex gap-3 text-xs ${muted}`}>
                    <span>G:{sc.grammar}</span>
                    <span>V:{sc.vocabulary}</span>
                    <span>S:{sc.structure}</span>
                    <span>C:{sc.clarity}</span>
                  </div>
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
