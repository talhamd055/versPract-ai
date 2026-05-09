import { useState, useEffect, useCallback, useRef } from 'react';
import { useStore } from '../../store/useStore';
import { getTypingPassage, Difficulty } from '../../utils/questionBank';
import { evaluateTyping } from '../../utils/scoring';
import { Play, RotateCcw, Clock, Target, Zap, AlertTriangle } from 'lucide-react';

const durations = [
  { label: '30s', value: 30 },
  { label: '1m', value: 60 },
  { label: '3m', value: 180 },
  { label: '5m', value: 300 },
];

const difficulties: Difficulty[] = ['beginner', 'intermediate', 'advanced'];

export default function TypingTest() {
  const { darkMode, addTypingScore, bestWPM } = useStore();
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner');
  const [duration, setDuration] = useState(60);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(duration);
  const [text, setText] = useState('');
  const [typed, setTyped] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [errors, setErrors] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const card = darkMode ? 'bg-surface-card/80 border-glass-border' : 'bg-white border-gray-200';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';

  // Generate text from question bank
  const generateText = useCallback(() => {
    const passages: string[] = [];
    const needed = Math.ceil(duration / 20);
    for (let i = 0; i < needed; i++) {
      const q = getTypingPassage(difficulty);
      if (q) passages.push(q.text);
    }
    return passages.join(' ');
  }, [difficulty, duration]);

  // Start test
  const startTest = () => {
    const newText = generateText();
    setText(newText);
    setTyped('');
    setCurrentIndex(0);
    setErrors(0);
    setTimeLeft(duration);
    setStarted(true);
    setFinished(false);
    setStartTime(Date.now());
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  // Timer
  useEffect(() => {
    if (!started || finished) return;
    if (timeLeft <= 0) {
      finishTest();
      return;
    }
    const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [started, finished, timeLeft]);

  // Calculate real-time stats using our scoring engine
  const timeElapsed = Math.max(1, (Date.now() - startTime) / 1000);
  const typingResult = started ? evaluateTyping(text.substring(0, currentIndex), typed, timeElapsed) : null;
  const wpm = typingResult?.wpm || 0;
  const accuracy = typingResult?.accuracy || 100;

  // Finish test
  const finishTest = () => {
    setFinished(true);
    setStarted(false);
    
    const finalElapsed = (Date.now() - startTime) / 1000;
    const finalResult = evaluateTyping(text.substring(0, currentIndex), typed, finalElapsed);
    
    if (finalElapsed > 5) {
      addTypingScore({
        id: Date.now().toString(),
        wpm: finalResult.wpm,
        accuracy: finalResult.accuracy,
        errors: finalResult.errors,
        duration: Math.round(finalElapsed),
        difficulty,
        date: new Date().toISOString(),
      });
    }
  };

  // Handle typing - character by character exact match
  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (finished) return;
    const value = e.target.value;
    
    if (value.length > typed.length) {
      // Character added
      const newChar = value[value.length - 1];
      const expectedChar = text[currentIndex];
      
      if (newChar !== expectedChar) {
        setErrors(err => err + 1);
      }
      setCurrentIndex(i => i + 1);
      
      // Check if completed
      if (currentIndex + 1 >= text.length) {
        finishTest();
      }
    }
    setTyped(value);
  };

  // Restart
  const restart = () => {
    setStarted(false);
    setFinished(false);
    setTyped('');
    setCurrentIndex(0);
    setErrors(0);
    setTimeLeft(duration);
    setStartTime(0);
  };

  // Render character with highlighting - exact match visual feedback
  const renderText = () => {
    return text.split('').map((char, i) => {
      let className = darkMode ? 'text-gray-500' : 'text-gray-400'; // Not typed yet
      if (i < currentIndex) {
        const typedChar = typed[i];
        if (typedChar === char) {
          className = 'text-neon-green font-medium'; // Exact match
        } else {
          className = 'text-red-500 bg-red-500/20 rounded'; // Error
        }
      } else if (i === currentIndex) {
        className = `${darkMode ? 'text-white' : 'text-gray-900'} bg-brand-500/40 rounded animate-pulse font-medium`; // Current
      }
      return (
        <span key={i} className={className}>
          {char === ' ' && i === currentIndex ? '·' : char}
        </span>
      );
    });
  };

  // Not started screen
  if (!started && !finished) {
    return (
      <div className="space-y-6">
        {/* Settings */}
        <div className={`${card} border rounded-2xl p-6 space-y-5`}>
          <div>
            <p className={`text-sm font-medium mb-3 ${muted}`}>Difficulty</p>
            <div className="flex gap-2">
              {difficulties.map(d => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all ${
                    difficulty === d
                      ? 'bg-gradient-to-r from-brand-500 to-brand-600 text-white shadow-lg'
                      : darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className={`text-sm font-medium mb-3 ${muted}`}>Duration</p>
            <div className="flex gap-2">
              {durations.map(d => (
                <button
                  key={d.value}
                  onClick={() => { setDuration(d.value); setTimeLeft(d.value); }}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    duration === d.value
                      ? 'bg-gradient-to-r from-neon-green to-teal-500 text-white shadow-lg'
                      : darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={startTest}
            className="w-full py-4 rounded-xl font-bold text-white bg-gradient-to-r from-brand-500 to-neon-green hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-xl"
          >
            <Play size={20} /> Start Typing Test
          </button>
        </div>

        {/* Best score */}
        {bestWPM > 0 && (
          <div className={`${card} border rounded-xl p-4 flex items-center gap-4`}>
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-400/20 to-amber-500/20 flex items-center justify-center">
              <Zap className="text-yellow-400" size={24} />
            </div>
            <div>
              <p className={`text-sm ${muted}`}>Personal Best</p>
              <p className="text-2xl font-bold gradient-text">{bestWPM} WPM</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Test in progress or finished
  const finalWpm = typingResult?.wpm || 0;
  const finalAccuracy = typingResult?.accuracy || 100;
  const finalErrors = errors;

  return (
    <div className="space-y-6">
      {/* Stats bar */}
      <div className="grid grid-cols-4 gap-3">
        <div className={`${card} border rounded-xl p-3 text-center`}>
          <Clock size={16} className={`mx-auto mb-1 ${timeLeft <= 10 ? 'text-red-400' : 'text-brand-400'}`} />
          <p className={`text-xl font-bold font-mono ${timeLeft <= 10 ? 'text-red-400' : ''}`}>{timeLeft}s</p>
          <p className={`text-[10px] ${muted}`}>Time</p>
        </div>
        <div className={`${card} border rounded-xl p-3 text-center`}>
          <Zap size={16} className="mx-auto mb-1 text-neon-green" />
          <p className="text-xl font-bold text-neon-green">{wpm}</p>
          <p className={`text-[10px] ${muted}`}>WPM</p>
        </div>
        <div className={`${card} border rounded-xl p-3 text-center`}>
          <Target size={16} className="mx-auto mb-1 text-neon-purple" />
          <p className="text-xl font-bold text-neon-purple">{accuracy}%</p>
          <p className={`text-[10px] ${muted}`}>Accuracy</p>
        </div>
        <div className={`${card} border rounded-xl p-3 text-center`}>
          <AlertTriangle size={16} className={`mx-auto mb-1 ${errors > 0 ? 'text-red-400' : muted}`} />
          <p className={`text-xl font-bold ${errors > 0 ? 'text-red-400' : ''}`}>{errors}</p>
          <p className={`text-[10px] ${muted}`}>Errors</p>
        </div>
      </div>

      {/* Typing area */}
      <div 
        className={`${card} border rounded-2xl p-6 cursor-text`}
        onClick={() => inputRef.current?.focus()}
      >
        {/* Text display */}
        <div className={`font-mono text-lg leading-relaxed mb-4 p-4 rounded-xl ${darkMode ? 'bg-surface-elevated' : 'bg-gray-50'}`} style={{ minHeight: '150px' }}>
          {renderText()}
        </div>

        {/* Hidden input for typing */}
        {!finished && (
          <input
            ref={inputRef}
            type="text"
            value={typed}
            onChange={handleInput}
            autoFocus
            className="absolute opacity-0 pointer-events-auto"
            style={{ position: 'fixed', top: 0, left: 0 }}
          />
        )}

        {/* Click to focus message */}
        {!finished && (
          <p className={`text-center text-sm ${muted}`}>
            Click here or start typing...
          </p>
        )}

        {/* Progress bar */}
        <div className={`h-2 rounded-full overflow-hidden mt-4 ${darkMode ? 'bg-white/10' : 'bg-gray-200'}`}>
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-neon-green transition-all duration-100"
            style={{ width: `${text.length > 0 ? (currentIndex / text.length) * 100 : 0}%` }}
          />
        </div>
      </div>

      {/* Finished results */}
      {finished && (
        <div className={`${card} border rounded-2xl p-6 text-center space-y-4`}>
          <div className="text-5xl">🎉</div>
          <h3 className="text-xl font-bold">Test Complete!</h3>
          
          <div className="grid grid-cols-3 gap-4">
            <div className={`p-4 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
              <p className="text-3xl font-bold gradient-text">{finalWpm}</p>
              <p className={`text-xs ${muted}`}>WPM</p>
            </div>
            <div className={`p-4 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
              <p className={`text-3xl font-bold ${finalAccuracy === 100 ? 'text-neon-green' : finalAccuracy >= 90 ? 'text-neon-green' : 'text-yellow-400'}`}>{finalAccuracy}%</p>
              <p className={`text-xs ${muted}`}>Accuracy</p>
            </div>
            <div className={`p-4 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
              <p className={`text-3xl font-bold ${finalErrors === 0 ? 'text-neon-green' : finalErrors > 5 ? 'text-red-400' : 'text-neon-purple'}`}>{finalErrors}</p>
              <p className={`text-xs ${muted}`}>Errors</p>
            </div>
          </div>

          {finalWpm > bestWPM && bestWPM > 0 && (
            <div className="flex items-center justify-center gap-2 text-yellow-400 font-bold">
              🏆 New Personal Best!
            </div>
          )}

          {finalAccuracy === 100 && finalErrors === 0 && (
            <div className="flex items-center justify-center gap-2 text-neon-green font-bold">
              ✨ Perfect Accuracy!
            </div>
          )}

          <p className={`text-sm ${muted}`}>
            {finalWpm >= 60 ? 'Excellent speed! You type faster than most professionals.' :
             finalWpm >= 40 ? 'Good job! You have solid typing skills.' :
             finalWpm >= 25 ? 'Keep practicing! Your speed will improve with time.' :
             'Practice makes perfect! Try shorter texts first.'}
          </p>

          <button
            onClick={restart}
            className="px-8 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-500 to-neon-green flex items-center justify-center gap-2 mx-auto"
          >
            <RotateCcw size={16} /> Try Again
          </button>
        </div>
      )}

      {/* Restart button during test */}
      {!finished && (
        <button
          onClick={restart}
          className={`w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 ${card} border ${darkMode ? 'hover:bg-white/5' : 'hover:bg-gray-50'}`}
        >
          <RotateCcw size={16} /> Restart
        </button>
      )}
    </div>
  );
}
