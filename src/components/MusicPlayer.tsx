import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Music as MusicIcon } from 'lucide-react';
import { Track } from '../types';
import { motion, AnimatePresence } from 'motion/react';

const DUMMY_TRACKS: Track[] = [
  {
    id: '1',
    title: 'Neon Nights',
    artist: 'Cyber Runner',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    cover: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400&h=400&fit=crop'
  },
  {
    id: '2',
    title: 'Digital Pulse',
    artist: 'Synth Wave',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    cover: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=400&fit=crop'
  },
  {
    id: '3',
    title: 'Quantum Leap',
    artist: 'AI Oracle',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    cover: 'https://images.unsplash.com/photo-1514525253361-bee8d1870423?w=400&h=400&fit=crop'
  }
];

export const MusicPlayer: React.FC = () => {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = DUMMY_TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(() => setIsPlaying(false));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const skipForward = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % DUMMY_TRACKS.length);
    setIsPlaying(true);
  };

  const skipBack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + DUMMY_TRACKS.length) % DUMMY_TRACKS.length);
    setIsPlaying(true);
  };

  const onTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p || 0);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-md p-6 bg-black/40 border border-white/10 rounded-2xl backdrop-blur-xl neon-glow-pink">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={onTimeUpdate}
        onEnded={skipForward}
      />

      <div className="flex items-center gap-4">
        <motion.div 
          key={currentTrack.id}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-20 h-20 rounded-lg overflow-hidden border border-white/20 shadow-lg"
        >
          <img 
            src={currentTrack.cover} 
            alt={currentTrack.title} 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </motion.div>
        <div className="flex-1 overflow-hidden">
          <motion.h3 
            key={`${currentTrack.id}-title`}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-lg font-bold truncate neon-text-pink"
          >
            {currentTrack.title}
          </motion.h3>
          <motion.p 
            key={`${currentTrack.id}-artist`}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 0.6 }}
            className="text-sm font-mono truncate text-white/60"
          >
            {currentTrack.artist}
          </motion.p>
        </div>
        <div className="p-2 bg-neon-pink/10 rounded-full">
          <MusicIcon className="w-5 h-5 text-neon-pink animate-pulse" />
        </div>
      </div>

      <div className="space-y-2">
        <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden border border-white/5">
          <motion.div 
            className="h-full bg-neon-pink shadow-[0_0_8px_#ff00ea]"
            animate={{ width: `${progress}%` }}
            transition={{ type: 'spring', bounce: 0, duration: 0.2 }}
          />
        </div>
        <div className="flex justify-between text-[10px] uppercase tracking-widest font-mono text-white/40">
          <span>{audioRef.current ? Math.floor(audioRef.current.currentTime / 60) + ':' + Math.floor(audioRef.current.currentTime % 60).toString().padStart(2, '0') : '0:00'}</span>
          <span>{audioRef.current?.duration ? Math.floor(audioRef.current.duration / 60) + ':' + Math.floor(audioRef.current.duration % 60).toString().padStart(2, '0') : '0:00'}</span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button 
          onClick={skipBack}
          className="p-2 text-white/60 hover:text-neon-pink hover:bg-neon-pink/10 rounded-full transition-all"
        >
          <SkipBack size={24} />
        </button>
        
        <button 
          onClick={togglePlay}
          className="p-4 bg-neon-pink text-black rounded-full hover:scale-110 active:scale-95 transition-all shadow-lg shadow-pink-500/20"
        >
          {isPlaying ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" />}
        </button>

        <button 
          onClick={skipForward}
          className="p-2 text-white/60 hover:text-neon-pink hover:bg-neon-pink/10 rounded-full transition-all"
        >
          <SkipForward size={24} />
        </button>
      </div>

      <div className="flex items-center gap-3 px-2">
        <Volume2 size={16} className="text-white/40" />
        <input 
          type="range" 
          min="0" 
          max="1" 
          step="0.01" 
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="flex-1 accent-neon-pink h-1"
        />
      </div>

      <div className="mt-2 space-y-1 max-h-32 overflow-y-auto pr-2">
        {DUMMY_TRACKS.map((track, i) => (
          <button
            key={track.id}
            onClick={() => {
              setCurrentTrackIndex(i);
              setIsPlaying(true);
            }}
            className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-all ${
              i === currentTrackIndex ? 'bg-neon-pink/20 text-neon-pink' : 'text-white/40 hover:bg-white/5'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-mono opacity-50">{(i+1).toString().padStart(2, '0')}</span>
              <span className="text-xs font-medium truncate">{track.title}</span>
            </div>
            {i === currentTrackIndex && isPlaying && (
              <div className="flex gap-0.5 items-end h-3">
                <motion.div animate={{ height: [4, 12, 4] }} transition={{ repeat: Infinity, duration: 0.5 }} className="w-0.5 bg-neon-pink" />
                <motion.div animate={{ height: [12, 4, 12] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-0.5 bg-neon-pink" />
                <motion.div animate={{ height: [8, 12, 8] }} transition={{ repeat: Infinity, duration: 0.4 }} className="w-0.5 bg-neon-pink" />
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};
