import { useState, useCallback, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { 
  getReadAloudQuestion, 
  getRepeatSentence, 
  getShortQuestion,
  getSentenceArrangement,
  getStory,
  getOpenQuestion,
  shuffleArray,
  Question,
  StoryQuestion,
  Difficulty
} from '../utils/questionBank';
import { imageDescriptions } from '../data/practiceData';
import { startListening, speak, evaluateResponse, evaluateOpenResponse } from '../utils/speech';
import { scoreExactMatch } from '../utils/scoring';
import MicButton from '../components/MicButton';
import ScoreCard from '../components/ScoreCard';
import { ArrowLeft, Play, Volume2, Eye, BookOpen, MessageCircle, ListOrdered, BookOpenCheck, HelpCircle, Image, RefreshCw, CheckCircle } from 'lucide-react';

const modules = [
  { id: 'read-aloud', label: 'Read Aloud', icon: BookOpen, emoji: '📖', desc: 'Read sentences aloud', color: 'from-brand-500 to-brand-600' },
  { id: 'repeat', label: 'Repeat Sentence', icon: Volume2, emoji: '🔁', desc: 'Listen and repeat', color: 'from-neon-green to-teal-500' },
  { id: 'short-questions', label: 'Short Questions', icon: HelpCircle, emoji: '❓', desc: 'Quick Q&A round', color: 'from-neon-orange to-orange-500' },
  { id: 'rearrange', label: 'Sentence Arrange', icon: ListOrdered, emoji: '🧩', desc: 'Arrange words correctly', color: 'from-neon-purple to-purple-600' },
  { id: 'story', label: 'Story Retelling', icon: BookOpenCheck, emoji: '📚', desc: 'Listen and retell', color: 'from-neon-pink to-rose-500' },
  { id: 'open', label: 'Open Questions', icon: MessageCircle, emoji: '💬', desc: 'Speak freely', color: 'from-yellow-500 to-amber-500' },
  { id: 'image', label: 'Image Description', icon: Image, emoji: '🖼️', desc: 'Describe what you see', color: 'from-emerald-500 to-green-600' },
];

const difficulties: Difficulty[] = ['beginner', 'intermediate', 'advanced'];

export default function PracticePage() {
  const { darkMode, addScore } = useStore();
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner');
  const [currentQuestion, setCurrentQuestion] = useState<Question | StoryQuestion | null>(null);
  const [recording, setRecording] = useState(false);
  const [spokenText, setSpokenText] = useState('');
  const [score, setScore] = useState<any>(null);
  const [showHint, setShowHint] = useState(false);
  const [storyPhase, setStoryPhase] = useState<'listen' | 'retell' | 'result'>('listen');
  const [arrangedWords, setArrangedWords] = useState<string[]>([]);
  const [shuffledWords, setShuffledWords] = useState<string[]>([]);
  const [imageIndex, setImageIndex] = useState(0);

  const card = darkMode ? 'bg-surface-card/80 border-glass-border' : 'bg-white border-gray-200';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';

  // Load question when module or difficulty changes
  const loadQuestion = useCallback(() => {
    setScore(null);
    setSpokenText('');
    setShowHint(false);
    setStoryPhase('listen');
    setArrangedWords([]);
    setShuffledWords([]);

    if (!activeModule) return;

    let q: Question | StoryQuestion | null = null;
    switch (activeModule) {
      case 'read-aloud':
        q = getReadAloudQuestion(difficulty);
        break;
      case 'repeat':
        q = getRepeatSentence(difficulty);
        break;
      case 'short-questions':
        q = getShortQuestion(difficulty);
        break;
      case 'rearrange':
        q = getSentenceArrangement(difficulty);
        if (q && q.hints) {
          setShuffledWords(shuffleArray(q.hints));
        }
        break;
      case 'story':
        q = getStory(difficulty);
        break;
      case 'open':
        q = getOpenQuestion(difficulty);
        break;
    }
    setCurrentQuestion(q);
  }, [activeModule, difficulty]);

  useEffect(() => {
    if (activeModule) {
      loadQuestion();
    }
  }, [activeModule, difficulty, loadQuestion]);

  const doRecord = useCallback(() => {
    setRecording(true);
    setSpokenText('');
    startListening(
      (text) => setSpokenText(text),
      () => setRecording(false),
      () => setRecording(false)
    );
  }, []);

  const saveScore = useCallback((result: any, moduleName: string) => {
    addScore({
      id: Date.now().toString(),
      type: 'practice',
      module: moduleName,
      pronunciation: result.pronunciation,
      fluency: result.fluency,
      grammar: result.grammar,
      vocabulary: result.vocabulary,
      confidence: result.confidence,
      overall: result.overall,
      date: new Date().toISOString(),
      feedback: result.feedback,
    });
  }, [addScore]);

  const nextQuestion = useCallback(() => {
    loadQuestion();
  }, [loadQuestion]);

  const resetModule = () => {
    setActiveModule(null);
    setCurrentQuestion(null);
    setSpokenText('');
    setScore(null);
    setShowHint(false);
    setStoryPhase('listen');
    setArrangedWords([]);
    setShuffledWords([]);
  };

  // Module selection
  if (!activeModule) {
    return (
      <div className="p-4 lg:p-6 max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">📚 Practice Modules</h1>
          <p className={`text-sm ${muted}`}>Choose a module to sharpen your English skills</p>
        </div>

        {/* Difficulty selector */}
        <div className={`${card} border rounded-xl p-4`}>
          <p className={`text-sm font-medium mb-3 ${muted}`}>Select Difficulty</p>
          <div className="flex gap-2">
            {difficulties.map(d => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all ${
                  difficulty === d
                    ? 'bg-gradient-to-r from-brand-500 to-neon-green text-white shadow-lg'
                    : darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map(m => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                onClick={() => setActiveModule(m.id)}
                className={`${card} border rounded-2xl p-6 text-left hover:scale-[1.02] transition-all duration-200 group`}
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${m.color} flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform shadow-lg`}>
                  {m.emoji}
                </div>
                <h3 className="font-bold text-lg mb-1 flex items-center gap-2"><Icon size={18} />{m.label}</h3>
                <p className={`text-sm ${muted}`}>{m.desc}</p>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const moduleInfo = modules.find(m => m.id === activeModule)!;

  // Module header
  const ModuleHeader = () => (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        <button onClick={resetModule} className={`p-2 rounded-xl ${darkMode ? 'hover:bg-white/10' : 'hover:bg-gray-100'} transition-colors`}>
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 className="text-lg font-bold">{moduleInfo.emoji} {moduleInfo.label}</h2>
          <p className={`text-xs ${muted} capitalize`}>{difficulty} level</p>
        </div>
      </div>
      <button 
        onClick={loadQuestion}
        className={`p-2 rounded-xl ${darkMode ? 'hover:bg-white/10' : 'hover:bg-gray-100'} transition-colors`}
        title="Load new question"
      >
        <RefreshCw size={18} className={muted} />
      </button>
    </div>
  );

  // ========== READ ALOUD ==========
  if (activeModule === 'read-aloud' && currentQuestion) {
    const handleSubmit = () => {
      if (!spokenText) return;
      const result = evaluateResponse(currentQuestion.text, spokenText, 'Read Aloud');
      setScore(result);
      saveScore(result, `Read Aloud - ${difficulty}`);
    };
    return (
      <div className="p-4 lg:p-6 max-w-2xl mx-auto">
        <ModuleHeader />
        {!score ? (
          <div className={`${card} border rounded-2xl p-6 space-y-6`}>
            <div className={`text-xs px-3 py-1 rounded-full inline-block ${darkMode ? 'bg-brand-500/15 text-brand-400' : 'bg-brand-100 text-brand-600'} font-semibold capitalize`}>
              {currentQuestion.difficulty}
            </div>
            <p className={`text-lg sm:text-xl leading-relaxed font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
              "{currentQuestion.text}"
            </p>
            <button onClick={() => speak(currentQuestion.text)} className={`text-sm flex items-center gap-2 px-4 py-2 rounded-lg ${darkMode ? 'bg-white/10 hover:bg-white/15' : 'bg-gray-100 hover:bg-gray-200'} transition-colors`}>
              <Play size={14} /> Listen to pronunciation
            </button>
            {spokenText && (
              <div className={`p-4 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                <p className={`text-xs ${muted} mb-1`}>You said:</p>
                <p className="text-sm">"{spokenText}"</p>
              </div>
            )}
            <div className="flex flex-col items-center gap-4">
              <MicButton recording={recording} onStart={doRecord} onStop={() => setRecording(false)} size="lg" />
              <p className={`text-xs ${muted}`}>{recording ? 'Speaking...' : 'Read the sentence aloud'}</p>
              {spokenText && !recording && (
                <button onClick={handleSubmit} className="px-8 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-500 to-neon-green">
                  Check My Response →
                </button>
              )}
            </div>
          </div>
        ) : (
          <ScoreCard {...score} onContinue={nextQuestion} />
        )}
      </div>
    );
  }

  // ========== REPEAT SENTENCE ==========
  if (activeModule === 'repeat' && currentQuestion) {
    const handleSubmit = () => {
      if (!spokenText) return;
      const result = evaluateResponse(currentQuestion.text, spokenText, 'Repeat Sentence');
      setScore(result);
      saveScore(result, `Repeat Sentence - ${difficulty}`);
    };
    return (
      <div className="p-4 lg:p-6 max-w-2xl mx-auto">
        <ModuleHeader />
        {!score ? (
          <div className={`${card} border rounded-2xl p-6 space-y-6`}>
            <div className={`text-xs px-3 py-1 rounded-full inline-block ${darkMode ? 'bg-neon-green/15 text-neon-green' : 'bg-teal-100 text-teal-600'} font-semibold capitalize`}>
              {currentQuestion.difficulty}
            </div>
            <div className="text-center py-4">
              <button
                onClick={() => speak(currentQuestion.text)}
                className="w-16 h-16 rounded-full bg-gradient-to-br from-neon-green to-teal-500 flex items-center justify-center mx-auto shadow-lg hover:scale-105 transition-transform glow-green"
              >
                <Play size={28} className="text-white ml-1" />
              </button>
              <p className={`mt-3 text-sm ${muted}`}>Tap to hear the sentence</p>
            </div>
            {showHint && <p className={`text-center text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>"{currentQuestion.text}"</p>}
            <button onClick={() => setShowHint(!showHint)} className={`text-xs ${muted} flex items-center gap-1 mx-auto`}>
              <Eye size={12} /> {showHint ? 'Hide' : 'Show'} text
            </button>
            {spokenText && (
              <div className={`p-4 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                <p className={`text-xs ${muted} mb-1`}>You said:</p>
                <p className="text-sm">"{spokenText}"</p>
              </div>
            )}
            <div className="flex flex-col items-center gap-4">
              <MicButton recording={recording} onStart={doRecord} onStop={() => setRecording(false)} size="lg" />
              <p className={`text-xs ${muted}`}>{recording ? 'Listening...' : 'Repeat what you heard'}</p>
              {spokenText && !recording && (
                <button onClick={handleSubmit} className="px-8 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-neon-green to-teal-500">
                  Check →
                </button>
              )}
            </div>
          </div>
        ) : (
          <ScoreCard {...score} onContinue={nextQuestion} />
        )}
      </div>
    );
  }

  // ========== SHORT QUESTIONS ==========
  if (activeModule === 'short-questions' && currentQuestion) {
    const handleSubmit = () => {
      if (!spokenText) return;
      let result;
      if (currentQuestion.expectedAnswer) {
        // Use speaking evaluation against the expected answer
        result = evaluateResponse(currentQuestion.expectedAnswer, spokenText, 'Short Questions');
      } else {
        // Open-ended question
        result = evaluateOpenResponse(spokenText, 5, [], 'Short Questions');
      }
      setScore(result);
      saveScore(result, `Short Questions - ${difficulty}`);
    };
    return (
      <div className="p-4 lg:p-6 max-w-2xl mx-auto">
        <ModuleHeader />
        {!score ? (
          <div className={`${card} border rounded-2xl p-6 space-y-6`}>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-neon-orange to-orange-500 flex items-center justify-center text-xl flex-shrink-0 shadow-lg">🤔</div>
              <div>
                <p className="font-semibold text-sm mb-1">Question:</p>
                <p className={`text-lg ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{currentQuestion.text}</p>
              </div>
            </div>
            <button onClick={() => speak(currentQuestion.text)} className={`text-sm flex items-center gap-2 px-4 py-2 rounded-lg ${darkMode ? 'bg-white/10' : 'bg-gray-100'} transition-colors`}>
              🔊 Listen
            </button>
            {spokenText && (
              <div className={`p-4 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                <p className={`text-xs ${muted} mb-1`}>Your answer:</p>
                <p className="text-sm">"{spokenText}"</p>
              </div>
            )}
            <div className="flex flex-col items-center gap-4">
              <MicButton recording={recording} onStart={doRecord} onStop={() => setRecording(false)} />
              {spokenText && !recording && (
                <button onClick={handleSubmit} className="px-8 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-neon-orange to-orange-500">
                  Submit →
                </button>
              )}
            </div>
          </div>
        ) : (
          <ScoreCard {...score} onContinue={nextQuestion} />
        )}
      </div>
    );
  }

  // ========== SENTENCE REARRANGEMENT ==========
  if (activeModule === 'rearrange' && currentQuestion) {
    const correctSentence = currentQuestion.text;
    
    const addWord = (word: string, idx: number) => {
      setArrangedWords(prev => [...prev, word]);
      setShuffledWords(prev => prev.filter((_, i) => i !== idx));
    };
    const removeWord = (idx: number) => {
      const word = arrangedWords[idx];
      setArrangedWords(prev => prev.filter((_, i) => i !== idx));
      setShuffledWords(prev => [...prev, word]);
    };
    
    const checkArrangement = () => {
      const userSentence = arrangedWords.join(' ');
      const exactResult = scoreExactMatch(correctSentence, userSentence);
      const s = exactResult.score;
      const result = {
        pronunciation: 100,
        fluency: s,
        grammar: s,
        vocabulary: s,
        confidence: exactResult.isExactMatch ? 100 : Math.max(50, s - 10),
        overall: exactResult.isExactMatch ? 100 : Math.round(s * 0.95),
        feedback: exactResult.feedback,
        isExactMatch: exactResult.isExactMatch,
        matchedWords: exactResult.details.comparison.matched,
        missedWords: exactResult.details.comparison.missing,
        details: {
          comparison: exactResult.details.comparison,
          penalties: exactResult.details.penalties,
          fillerInfo: { fillers: [] as string[], count: 0, ratio: 0 },
          wordAccuracy: exactResult.details.comparison.accuracy,
          charSim: exactResult.details.charSimilarity,
        },
      };
      setScore(result);
      saveScore(result, `Sentence Arrange - ${difficulty}`);
    };
    
    const handleSpeakArrange = () => {
      doRecord();
    };
    
    const submitSpoken = () => {
      if (!spokenText) return;
      const result = evaluateResponse(correctSentence, spokenText, 'Sentence Arrange');
      setScore(result);
      saveScore(result, `Sentence Arrange (Spoken) - ${difficulty}`);
    };

    return (
      <div className="p-4 lg:p-6 max-w-2xl mx-auto">
        <ModuleHeader />
        {!score ? (
          <div className={`${card} border rounded-2xl p-6 space-y-6`}>
            <p className={`text-sm ${muted}`}>Arrange these words into a correct sentence:</p>
            
            {/* Arranged area */}
            <div className={`min-h-16 p-4 rounded-xl border-2 border-dashed ${darkMode ? 'border-white/20 bg-white/5' : 'border-gray-300 bg-gray-50'} flex flex-wrap gap-2`}>
              {arrangedWords.length === 0 && <p className={`text-sm ${muted}`}>Tap words below to arrange...</p>}
              {arrangedWords.map((w, i) => (
                <button key={i} onClick={() => removeWord(i)} className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-brand-500 to-brand-600 text-white text-sm font-medium hover:opacity-80 transition-opacity">
                  {w}
                </button>
              ))}
            </div>

            {/* Available words */}
            <div className="flex flex-wrap gap-2 justify-center">
              {shuffledWords.map((w, i) => (
                <button key={i} onClick={() => addWord(w, i)} className={`px-4 py-2 rounded-lg text-sm font-medium border ${darkMode ? 'border-white/20 hover:bg-white/10' : 'border-gray-300 hover:bg-gray-100'} transition-colors`}>
                  {w}
                </button>
              ))}
            </div>

            {arrangedWords.length === (currentQuestion.hints?.length || 0) && (
              <button onClick={checkArrangement} className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-neon-purple to-purple-600 flex items-center justify-center gap-2">
                <CheckCircle size={18} /> Check Arrangement
              </button>
            )}

            <div className="text-center">
              <p className={`text-xs ${muted} mb-3`}>— or speak the sentence —</p>
              <div className="flex flex-col items-center gap-3">
                <MicButton recording={recording} onStart={handleSpeakArrange} onStop={() => setRecording(false)} size="sm" />
                {spokenText && !recording && (
                  <>
                    <p className="text-sm">"{spokenText}"</p>
                    <button onClick={submitSpoken} className="px-6 py-2 rounded-lg font-semibold text-sm text-white bg-gradient-to-r from-neon-purple to-purple-600">Submit Spoken</button>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {score.isExactMatch && (
              <div className={`${card} border rounded-xl p-4 flex items-center gap-3`}>
                <CheckCircle className="text-neon-green" size={24} />
                <span className="text-neon-green font-semibold">Perfect match! 100%</span>
              </div>
            )}
            <ScoreCard {...score} onContinue={nextQuestion} />
          </div>
        )}
      </div>
    );
  }

  // ========== STORY RETELLING ==========
  if (activeModule === 'story' && currentQuestion) {
    const story = currentQuestion as StoryQuestion;
    const handleSubmit = () => {
      if (!spokenText) return;
      const result = evaluateOpenResponse(spokenText, 20, story.keyPoints, 'Story Retelling');
      // Bonus for key points coverage
      const covered = story.keyPoints.filter(kp => 
        spokenText.toLowerCase().includes(kp.toLowerCase().split(' ')[0])
      );
      const keyPointBonus = Math.round((covered.length / story.keyPoints.length) * 15);
      const adjusted = {
        ...result,
        vocabulary: Math.min(100, result.vocabulary + keyPointBonus),
        overall: Math.min(100, result.overall + Math.round(keyPointBonus / 2)),
        feedback: result.feedback + ` Key points covered: ${covered.length}/${story.keyPoints.length}.`
      };
      setScore(adjusted);
      saveScore(adjusted, `Story Retelling - ${difficulty}`);
    };
    
    return (
      <div className="p-4 lg:p-6 max-w-2xl mx-auto">
        <ModuleHeader />
        {!score ? (
          <div className={`${card} border rounded-2xl p-6 space-y-6`}>
            {storyPhase === 'listen' ? (
              <>
                <h3 className="font-bold text-lg">{story.title}</h3>
                <div className={`text-xs px-3 py-1 rounded-full inline-block ${darkMode ? 'bg-neon-pink/15 text-neon-pink' : 'bg-rose-100 text-rose-600'} font-semibold capitalize`}>{story.difficulty}</div>
                <p className={`leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{story.text}</p>
                <div className="flex gap-3">
                  <button onClick={() => speak(story.text, 0.9)} className={`flex-1 py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 ${darkMode ? 'bg-white/10 hover:bg-white/15' : 'bg-gray-100 hover:bg-gray-200'}`}>
                    🔊 Listen to Story
                  </button>
                  <button onClick={() => setStoryPhase('retell')} className="flex-1 py-3 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-neon-pink to-rose-500">
                    Ready to Retell →
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className={muted}>Now retell the story in your own words:</p>
                <div className={`p-3 rounded-lg ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                  <p className={`text-xs ${muted}`}>Key points to include:</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {story.keyPoints.map((kp, i) => (
                      <span key={i} className={`text-xs px-2 py-0.5 rounded-full ${darkMode ? 'bg-white/10' : 'bg-gray-200'}`}>{kp}</span>
                    ))}
                  </div>
                </div>
                {spokenText && <div className={`p-4 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}><p className="text-sm">"{spokenText}"</p></div>}
                <div className="flex flex-col items-center gap-4">
                  <MicButton recording={recording} onStart={doRecord} onStop={() => setRecording(false)} size="lg" />
                  {spokenText && !recording && (
                    <button onClick={handleSubmit} className="px-8 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-neon-pink to-rose-500">Submit →</button>
                  )}
                </div>
              </>
            )}
          </div>
        ) : (
          <ScoreCard {...score} onContinue={nextQuestion} />
        )}
      </div>
    );
  }

  // ========== OPEN QUESTIONS ==========
  if (activeModule === 'open' && currentQuestion) {
    const minDuration = 30;
    const handleSubmit = () => {
      if (!spokenText) return;
      const result = evaluateOpenResponse(spokenText, minDuration, currentQuestion.hints || [], 'Open Questions');
      setScore(result);
      saveScore(result, `Open Questions - ${difficulty}`);
    };
    return (
      <div className="p-4 lg:p-6 max-w-2xl mx-auto">
        <ModuleHeader />
        {!score ? (
          <div className={`${card} border rounded-2xl p-6 space-y-6`}>
            <p className={`text-lg font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{currentQuestion.text}</p>
            <button onClick={() => speak(currentQuestion.text)} className={`text-sm flex items-center gap-2 px-4 py-2 rounded-lg ${darkMode ? 'bg-white/10' : 'bg-gray-100'}`}>🔊 Listen</button>
            {currentQuestion.hints && (
              <div className={`p-3 rounded-lg ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                <p className={`text-xs ${muted}`}>Points to cover:</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {currentQuestion.hints.map((h, i) => (
                    <span key={i} className={`text-xs px-2 py-0.5 rounded-full ${darkMode ? 'bg-white/10' : 'bg-gray-200'}`}>{h}</span>
                  ))}
                </div>
              </div>
            )}
            <p className={`text-xs ${muted}`}>Speak for at least 30 seconds. Be descriptive!</p>
            {spokenText && <div className={`p-4 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}><p className="text-sm">"{spokenText}"</p></div>}
            <div className="flex flex-col items-center gap-4">
              <MicButton recording={recording} onStart={doRecord} onStop={() => setRecording(false)} size="lg" />
              {spokenText && !recording && (
                <button onClick={handleSubmit} className="px-8 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-yellow-500 to-amber-500">Submit →</button>
              )}
            </div>
          </div>
        ) : (
          <ScoreCard {...score} onContinue={nextQuestion} />
        )}
      </div>
    );
  }

  // ========== IMAGE DESCRIPTION ==========
  if (activeModule === 'image') {
    const img = imageDescriptions[imageIndex % imageDescriptions.length];
    const handleSubmit = () => {
      if (!spokenText) return;
      const result = evaluateOpenResponse(spokenText, 15, img.hints, 'Image Description');
      setScore(result);
      saveScore(result, `Image Description - ${difficulty}`);
    };
    const nextImage = () => {
      setImageIndex((imageIndex + 1) % imageDescriptions.length);
      setSpokenText('');
      setScore(null);
    };
    
    return (
      <div className="p-4 lg:p-6 max-w-2xl mx-auto">
        <ModuleHeader />
        {!score ? (
          <div className={`${card} border rounded-2xl p-6 space-y-6`}>
            <div className="text-center">
              <div className={`text-8xl mb-4 p-8 rounded-2xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>{img.imageUrl}</div>
              <p className="font-bold text-lg">{img.title}</p>
              <p className={`text-sm ${muted}`}>Describe this scene in detail</p>
            </div>
            <div className={`p-3 rounded-lg ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
              <p className={`text-xs ${muted} mb-1`}>Try to mention:</p>
              <div className="flex flex-wrap gap-1">
                {img.hints.map((h, i) => (
                  <span key={i} className={`text-xs px-2 py-0.5 rounded-full ${darkMode ? 'bg-white/10' : 'bg-gray-200'}`}>{h}</span>
                ))}
              </div>
            </div>
            {spokenText && <div className={`p-4 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}><p className="text-sm">"{spokenText}"</p></div>}
            <div className="flex flex-col items-center gap-4">
              <MicButton recording={recording} onStart={doRecord} onStop={() => setRecording(false)} size="lg" />
              {spokenText && !recording && (
                <button onClick={handleSubmit} className="px-8 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-emerald-500 to-green-600">Submit →</button>
              )}
            </div>
          </div>
        ) : (
          <ScoreCard {...score} onContinue={nextImage} />
        )}
      </div>
    );
  }

  return <div className="p-4"><ModuleHeader /><p className={muted}>Loading...</p></div>;
}
