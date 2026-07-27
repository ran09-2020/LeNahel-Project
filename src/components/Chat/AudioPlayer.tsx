import { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2 } from 'lucide-react';
import { formatDuration } from '@/hooks/useAudioRecorder';

interface AudioPlayerProps {
  src: string;
  duration?: number;
  compact?: boolean;
  onPlay?: () => void;
  onEnd?: () => void;
}

export function AudioPlayer({ src, duration: initialDuration, compact = false, onPlay, onEnd }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(initialDuration || 0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleLoadedMetadata = () => {
      setDuration(Math.round(audio.duration));
    };

    const handleTimeUpdate = () => {
      setCurrentTime(Math.round(audio.currentTime));
      setProgress(audio.currentTime / audio.duration * 100);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      setProgress(0);
      onEnd?.();
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [onEnd]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
      onPlay?.();
    }
    setIsPlaying(!isPlaying);
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newProgress = clickX / rect.width * 100;
    const newTime = newProgress / 100 * audio.duration;

    audio.currentTime = newTime;
    setProgress(newProgress);
  };

  if (compact) {
    return (
      <div data-ev-id="ev_278903d26b" className="flex items-center gap-2 p-2 bg-white/50 rounded-lg">
        <audio data-ev-id="ev_b97484db2b" ref={audioRef} src={src} preload="metadata" />
        
        <button data-ev-id="ev_7e8ec6675c"
        onClick={togglePlay}
        className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
        isPlaying ? 'bg-primary text-white' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'}`
        }>

          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>
        
        <div data-ev-id="ev_bb127c4e09" className="flex-1 flex items-center gap-2">
          <div data-ev-id="ev_7efec010a8"
          className="flex-1 h-1.5 bg-gray-200 rounded-full cursor-pointer overflow-hidden"
          onClick={handleProgressClick}>

            <div data-ev-id="ev_e545c35faf"
            className="h-full bg-primary rounded-full transition-all"
            style={{ width: `${progress}%` }} />

          </div>
          <span data-ev-id="ev_2251ae151f" className="text-xs text-gray-500 min-w-[35px]">
            {formatDuration(isPlaying ? currentTime : duration)}
          </span>
        </div>
      </div>);

  }

  return (
    <div data-ev-id="ev_535ad74e94" className="flex items-center gap-3 p-3 bg-gradient-to-r from-primary/5 to-primary/10 rounded-xl">
      <audio data-ev-id="ev_c099806b30" ref={audioRef} src={src} preload="metadata" />
      
      <button data-ev-id="ev_29c7be2499"
      onClick={togglePlay}
      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-sm ${
      isPlaying ?
      'bg-primary text-white scale-105' :
      'bg-white text-primary hover:bg-primary hover:text-white'}`
      }>

        {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
      </button>
      
      <div data-ev-id="ev_cd0ff02b5a" className="flex-1 flex flex-col gap-1">
        <div data-ev-id="ev_1b69d781e1"
        className="h-2 bg-gray-200 rounded-full cursor-pointer overflow-hidden"
        onClick={handleProgressClick}>

          <div data-ev-id="ev_df05944b74"
          className="h-full bg-primary rounded-full transition-all"
          style={{ width: `${progress}%` }} />

        </div>
        <div data-ev-id="ev_6ddeb7f717" className="flex justify-between text-xs text-gray-500">
          <span data-ev-id="ev_2231a99b36">{formatDuration(currentTime)}</span>
          <span data-ev-id="ev_5da1a79001">{formatDuration(duration)}</span>
        </div>
      </div>
      
      <Volume2 className="w-4 h-4 text-gray-400" />
    </div>);

}