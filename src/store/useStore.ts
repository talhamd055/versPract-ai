import { create } from 'zustand';

export interface PracticeScore {
  id: string;
  type: string;
  module: string;
  pronunciation: number;
  fluency: number;
  grammar: number;
  vocabulary: number;
  confidence: number;
  overall: number;
  date: string;
  details?: unknown;
  feedback?: string;
}

export interface TypingScore {
  id: string;
  wpm: number;
  accuracy: number;
  errors: number;
  duration: number;
  difficulty: string;
  date: string;
}

export interface WritingScore {
  id: string;
  type: string;
  grammar: number;
  vocabulary: number;
  clarity: number;
  structure: number;
  overall: number;
  date: string;
}

export interface Achievement {
  id: string;
  title: string;
  desc: string;
  icon: string;
  unlocked: boolean;
  date?: string;
}

export interface DailyChallenge {
  id: string;
  title: string;
  desc: string;
  xp: number;
  completed: boolean;
  type: string;
}

interface AppState {
  // Theme
  darkMode: boolean;
  toggleDarkMode: () => void;

  // User
  userName: string;
  setUserName: (n: string) => void;
  xp: number;
  addXP: (n: number) => void;
  level: number;
  streak: number;
  incrementStreak: () => void;
  lastPracticeDate: string;

  // Scores
  scores: PracticeScore[];
  addScore: (s: PracticeScore) => void;

  // Achievements
  achievements: Achievement[];
  unlockAchievement: (id: string) => void;

  // Challenges
  dailyChallenges: DailyChallenge[];
  completeChallenge: (id: string) => void;

  // Navigation
  currentPage: string;
  setCurrentPage: (p: string) => void;

  // Practice state
  currentModule: string | null;
  setCurrentModule: (m: string | null) => void;
  interviewMode: string;
  setInterviewMode: (m: string) => void;

  // Chat
  chatMessages: { role: string; content: string }[];
  addChatMessage: (msg: { role: string; content: string }) => void;
  clearChat: () => void;

  // Mock test
  mockTestActive: boolean;
  setMockTestActive: (b: boolean) => void;
  mockTestSection: number;
  setMockTestSection: (n: number) => void;

  // Typing & Writing
  typingScores: TypingScore[];
  addTypingScore: (s: TypingScore) => void;
  bestWPM: number;
  writingScores: WritingScore[];
  addWritingScore: (s: WritingScore) => void;
  writingChatMessages: { role: string; content: string }[];
  addWritingChatMessage: (msg: { role: string; content: string }) => void;
  clearWritingChat: () => void;
}

const defaultAchievements: Achievement[] = [
  { id: 'first_practice', title: 'First Steps', desc: 'Complete your first practice', icon: '🎯', unlocked: false },
  { id: 'streak_3', title: 'On Fire!', desc: '3-day practice streak', icon: '🔥', unlocked: false },
  { id: 'streak_7', title: 'Week Warrior', desc: '7-day practice streak', icon: '⚡', unlocked: false },
  { id: 'perfect_score', title: 'Perfectionist', desc: 'Score 95+ on any module', icon: '💎', unlocked: false },
  { id: 'all_modules', title: 'Explorer', desc: 'Try all practice modules', icon: '🗺️', unlocked: false },
  { id: 'xp_500', title: 'Rising Star', desc: 'Earn 500 XP', icon: '⭐', unlocked: false },
  { id: 'xp_1000', title: 'Champion', desc: 'Earn 1000 XP', icon: '🏆', unlocked: false },
  { id: 'interview_5', title: 'Interview Pro', desc: 'Complete 5 AI interviews', icon: '🎙️', unlocked: false },
  { id: 'mock_test', title: 'Test Ready', desc: 'Complete a full mock test', icon: '📋', unlocked: false },
  { id: 'chat_10', title: 'Conversationalist', desc: 'Chat with AI coach 10 times', icon: '💬', unlocked: false },
];

const defaultChallenges: DailyChallenge[] = [
  { id: 'c1', title: 'Read Aloud', desc: 'Complete 3 read-aloud exercises', xp: 30, completed: false, type: 'read-aloud' },
  { id: 'c2', title: 'Quick Response', desc: 'Answer 5 short questions', xp: 25, completed: false, type: 'short-questions' },
  { id: 'c3', title: 'Story Time', desc: 'Retell 1 story successfully', xp: 40, completed: false, type: 'story-retelling' },
  { id: 'c4', title: 'Interview Ready', desc: 'Complete 1 AI interview session', xp: 50, completed: false, type: 'interview' },
];

function loadState<T>(key: string, fallback: T): T {
  try {
    const d = localStorage.getItem(`verspract_${key}`);
    return d ? JSON.parse(d) : fallback;
  } catch { return fallback; }
}

function saveState(key: string, value: unknown) {
  try { localStorage.setItem(`verspract_${key}`, JSON.stringify(value)); } catch {}
}

export const useStore = create<AppState>((set, get) => ({
  darkMode: loadState('darkMode', true),
  toggleDarkMode: () => {
    const next = !get().darkMode;
    saveState('darkMode', next);
    set({ darkMode: next });
  },

  userName: loadState('userName', 'Learner'),
  setUserName: (n) => { saveState('userName', n); set({ userName: n }); },

  xp: loadState('xp', 0),
  addXP: (n) => {
    const next = get().xp + n;
    const newLevel = Math.floor(next / 200) + 1;
    saveState('xp', next);
    set({ xp: next, level: newLevel });
    if (next >= 500) get().unlockAchievement('xp_500');
    if (next >= 1000) get().unlockAchievement('xp_1000');
  },

  level: loadState('level', 1),
  streak: loadState('streak', 0),
  lastPracticeDate: loadState('lastPracticeDate', ''),
  incrementStreak: () => {
    const today = new Date().toDateString();
    const last = get().lastPracticeDate;
    if (last === today) return;
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    const next = last === yesterday ? get().streak + 1 : 1;
    saveState('streak', next);
    saveState('lastPracticeDate', today);
    set({ streak: next, lastPracticeDate: today });
    if (next >= 3) get().unlockAchievement('streak_3');
    if (next >= 7) get().unlockAchievement('streak_7');
  },

  scores: loadState('scores', []),
  addScore: (s) => {
    const next = [s, ...get().scores].slice(0, 50);
    saveState('scores', next);
    set({ scores: next });
    get().incrementStreak();
    get().addXP(Math.round(s.overall / 2));
    if (s.overall >= 95) get().unlockAchievement('perfect_score');
    if (next.length === 1) get().unlockAchievement('first_practice');
  },

  achievements: loadState('achievements', defaultAchievements),
  unlockAchievement: (id) => {
    const achs = get().achievements.map(a => a.id === id && !a.unlocked ? { ...a, unlocked: true, date: new Date().toISOString() } : a);
    saveState('achievements', achs);
    set({ achievements: achs });
  },

  dailyChallenges: loadState('dailyChallenges', defaultChallenges),
  completeChallenge: (id) => {
    const chs = get().dailyChallenges.map(c => c.id === id ? { ...c, completed: true } : c);
    saveState('dailyChallenges', chs);
    set({ dailyChallenges: chs });
    const ch = chs.find(c => c.id === id);
    if (ch) get().addXP(ch.xp);
  },

  currentPage: 'home',
  setCurrentPage: (p) => set({ currentPage: p }),

  currentModule: null,
  setCurrentModule: (m) => set({ currentModule: m }),
  interviewMode: 'beginner',
  setInterviewMode: (m) => set({ interviewMode: m }),

  chatMessages: [],
  addChatMessage: (msg) => set({ chatMessages: [...get().chatMessages, msg] }),
  clearChat: () => set({ chatMessages: [] }),

  mockTestActive: false,
  setMockTestActive: (b) => set({ mockTestActive: b }),
  mockTestSection: 0,
  setMockTestSection: (n) => set({ mockTestSection: n }),

  // Typing & Writing
  typingScores: loadState('typingScores', []),
  addTypingScore: (s) => {
    const next = [s, ...get().typingScores].slice(0, 50);
    const best = Math.max(get().bestWPM, s.wpm);
    saveState('typingScores', next);
    saveState('bestWPM', best);
    set({ typingScores: next, bestWPM: best });
    get().addXP(Math.round(s.wpm / 5));
    get().incrementStreak();
  },
  bestWPM: loadState('bestWPM', 0),

  writingScores: loadState('writingScores', []),
  addWritingScore: (s) => {
    const next = [s, ...get().writingScores].slice(0, 50);
    saveState('writingScores', next);
    set({ writingScores: next });
    get().addXP(Math.round(s.overall / 3));
    get().incrementStreak();
  },

  writingChatMessages: [],
  addWritingChatMessage: (msg) => set({ writingChatMessages: [...get().writingChatMessages, msg] }),
  clearWritingChat: () => set({ writingChatMessages: [] }),
}));
