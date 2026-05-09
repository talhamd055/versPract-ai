import { Mic, MicOff, Loader2 } from 'lucide-react';
import { useStore } from '../store/useStore';

interface Props {
  recording: boolean;
  processing?: boolean;
  onStart: () => void;
  onStop: () => void;
  size?: 'sm' | 'md' | 'lg';
}

const BAR_DURATIONS = [0.5, 0.65, 0.8, 0.55, 0.7, 0.6, 0.75];
const BAR_DELAYS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6];

export default function MicButton({ recording, processing, onStart, onStop, size = 'md' }: Props) {
  const { darkMode } = useStore();
  const dims = size === 'lg' ? 'w-24 h-24' : size === 'md' ? 'w-20 h-20' : 'w-14 h-14';
  const iconSize = size === 'lg' ? 36 : size === 'md' ? 28 : 20;

  return (
    <div className="relative flex items-center justify-center">
      {recording && (
        <>
          <div className={`absolute ${dims} rounded-full bg-red-500/20 pulse-ring`} />
          <div className={`absolute ${dims} rounded-full bg-red-500/10 pulse-ring`} style={{ animationDelay: '0.5s' }} />
        </>
      )}
      {recording && (
        <div className="absolute flex items-center gap-1" style={{ width: size === 'lg' ? 140 : 100 }}>
          {BAR_DURATIONS.map((dur, i) => (
            <div key={i} className="flex-1 bg-red-400 rounded-full"
              style={{ animation: `voice-wave ${dur}s ease-in-out infinite`, animationDelay: `${BAR_DELAYS[i]}s`, height: 8 }}
            />
          ))}
        </div>
      )}
      <button
        onClick={recording ? onStop : onStart}
        disabled={processing}
        aria-label={recording ? 'Stop recording' : 'Start recording'}
        className={`relative ${dims} rounded-full flex items-center justify-center transition-all duration-300 shadow-xl ${
          processing ? darkMode ? 'bg-gray-700 cursor-wait' : 'bg-gray-300 cursor-wait'
            : recording ? 'bg-gradient-to-br from-red-500 to-red-600 glow-pink scale-110'
            : darkMode ? 'bg-gradient-to-br from-brand-500 to-brand-600 glow-brand hover:scale-105'
            : 'bg-gradient-to-br from-brand-500 to-brand-600 shadow-brand-300 hover:scale-105'
        }`}
      >
        {processing ? <Loader2 size={iconSize} className="text-white animate-spin" />
          : recording ? <MicOff size={iconSize} className="text-white" />
          : <Mic size={iconSize} className="text-white" />}
      </button>
    </div>
  );
}
