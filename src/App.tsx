/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';
import { Trophy, Github, Gamepad2, PlayCircle, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('snake-high-score');
    if (saved) setHighScore(parseInt(saved));

    const handleKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'p') {
        setIsPaused(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleScoreUpdate = (newScore: number) => {
    setScore(newScore);
    if (newScore > highScore) {
      setHighScore(newScore);
      localStorage.setItem('snake-high-score', newScore.toString());
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col relative overflow-hidden font-sans selection:bg-neon-cyan/30">
      {/* Dynamic Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-neon-cyan/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-neon-pink/10 blur-[120px] rounded-full animate-pulse delay-700" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,rgba(0,242,255,0.03)_0%,transparent_70%)]" />
        
        {/* Subtle Grid overlay */}
        <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:40px_40px]" />
      </div>

      {/* Navigation / Header */}
      <header className="relative z-10 border-b border-white/5 bg-black/40 backdrop-blur-md px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-neon-cyan/20 border border-neon-cyan rounded-xl flex items-center justify-center neon-glow-cyan">
            <Gamepad2 className="text-neon-cyan" size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight neon-text-cyan">NEON GROOVE</h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-mono">Snake x Synthwave</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-8 px-6 py-2 bg-white/5 rounded-full border border-white/10">
            <div className="text-center">
              <p className="text-[10px] text-white/40 uppercase font-mono mb-1">Current</p>
              <p className="text-lg font-bold text-neon-cyan leading-none">{score}</p>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div className="text-center">
              <p className="text-[10px] text-white/40 uppercase font-mono mb-1">High Score</p>
              <p className="text-lg font-bold text-white leading-none">{highScore}</p>
            </div>
          </div>
          
          <button 
            onClick={() => setIsPaused(!isPaused)}
            className={`px-4 py-2 rounded-full border text-xs font-bold tracking-widest transition-all ${
              isPaused 
                ? 'bg-neon-green/20 border-neon-green text-neon-green neon-glow-green' 
                : 'bg-white/5 border-white/20 text-white/60 hover:bg-white/10'
            }`}
          >
            {isPaused ? 'RESUME' : 'PAUSE [P]'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative z-10 p-8 flex items-center justify-center gap-12 overflow-hidden">
        {/* Left Side: Stats/Leaderboard (Placeholder) */}
        <div className="hidden lg:flex flex-col gap-6 w-64 translate-y-8 opacity-40 hover:opacity-100 transition-opacity">
          <section className="p-4 bg-white/5 border border-white/10 rounded-2xl">
            <div className="flex items-center gap-2 mb-4">
              <Trophy size={16} className="text-yellow-500" />
              <h3 className="text-xs font-bold uppercase tracking-widest font-mono">Leaderboard</h3>
            </div>
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-center justify-between text-xs py-2 border-b border-white/5 last:border-0">
                  <span className="text-white/40">#{i} DEMO_USER</span>
                  <span className="font-mono text-neon-cyan">{(10-i)*500}</span>
                </div>
              ))}
            </div>
          </section>

          <div className="flex flex-col gap-4 text-white/20 text-[10px] font-mono tracking-tighter uppercase px-2">
            <p className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-neon-green" /> System Online</p>
            <p className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-neon-cyan" /> Rendering Engine: High</p>
            <p className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-neon-pink" /> Audio Sync: Active</p>
          </div>
        </div>

        {/* Center: Game Container */}
        <div className="flex flex-col gap-4">
          <SnakeGame 
            onScoreUpdate={handleScoreUpdate} 
            isPaused={isPaused} 
          />
          <div className="flex justify-center gap-4">
            <div className="px-3 py-1.5 bg-black/40 border border-white/10 rounded-lg text-[10px] font-mono text-white/40 uppercase">
              Arrows to Move
            </div>
            <div className="px-3 py-1.5 bg-black/40 border border-white/10 rounded-lg text-[10px] font-mono text-white/40 uppercase">
              Eat Pink Pulse
            </div>
          </div>
        </div>

        {/* Right Side: Music Player */}
        <div className="hidden md:block">
          <MusicPlayer />
        </div>
      </main>

      {/* Footer / Status Bar */}
      <footer className="relative z-10 px-8 py-3 border-t border-white/5 bg-black/60 backdrop-blur-xl flex items-center justify-between text-[10px] font-mono tracking-[0.2em] text-white/30 uppercase">
        <div className="flex items-center gap-6">
          <span className="hover:text-neon-cyan cursor-default transition-colors">v1.0.4-stable</span>
          <span className="hidden sm:inline border-r border-white/10 h-3" />
          <span className="hidden sm:inline hover:text-white transition-colors flex items-center gap-2">
            <ExternalLink size={10} /> Powered by AI Studio
          </span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex gap-1 h-3 items-end">
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                animate={{ height: [2, 12, 2] }}
                transition={{ 
                  repeat: Infinity, 
                  duration: 0.8 + (i * 0.1),
                  ease: "easeInOut"
                }}
                className="w-0.5 bg-white/20"
              />
            ))}
          </div>
          <span>Syncing with server...</span>
        </div>
      </footer>
    </div>
  );
}
