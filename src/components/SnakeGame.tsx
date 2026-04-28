import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Point, Direction } from '../types';
import { motion, AnimatePresence } from 'motion/react';

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 2;

interface SnakeGameProps {
  onScoreUpdate: (score: number) => void;
  isPaused: boolean;
}

export const SnakeGame: React.FC<SnakeGameProps> = ({ onScoreUpdate, isPaused }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }]);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>('UP');
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  
  const lastUpdate = useRef<number>(0);
  const nextDirection = useRef<Direction>('UP');
  const gameLoopRef = useRef<number>(null);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      const isOnSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }]);
    setFood({ x: 5, y: 5 });
    setDirection('UP');
    nextDirection.current = 'UP';
    setIsGameOver(false);
    setScore(0);
    onScoreUpdate(0);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction !== 'DOWN') nextDirection.current = 'UP'; break;
        case 'ArrowDown': if (direction !== 'UP') nextDirection.current = 'DOWN'; break;
        case 'ArrowLeft': if (direction !== 'RIGHT') nextDirection.current = 'LEFT'; break;
        case 'ArrowRight': if (direction !== 'LEFT') nextDirection.current = 'RIGHT'; break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  const update = useCallback((timestamp: number) => {
    if (isGameOver || isPaused) return;

    const speed = Math.max(50, INITIAL_SPEED - (score * SPEED_INCREMENT));
    
    if (timestamp - lastUpdate.current > speed) {
      lastUpdate.current = timestamp;
      setDirection(nextDirection.current);

      setSnake(prev => {
        const head = { ...prev[0] };
        switch (nextDirection.current) {
          case 'UP': head.y -= 1; break;
          case 'DOWN': head.y += 1; break;
          case 'LEFT': head.x -= 1; break;
          case 'RIGHT': head.x += 1; break;
        }

        // Collision Check
        if (
          head.x < 0 || head.x >= GRID_SIZE ||
          head.y < 0 || head.y >= GRID_SIZE ||
          prev.some(seg => seg.x === head.x && seg.y === head.y)
        ) {
          setIsGameOver(true);
          return prev;
        }

        const newSnake = [head, ...prev];
        
        // Food Check
        if (head.x === food.x && head.y === food.y) {
          setScore(s => {
            const nextScore = s + 10;
            onScoreUpdate(nextScore);
            return nextScore;
          });
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }

    gameLoopRef.current = requestAnimationFrame(update);
  }, [food, isGameOver, isPaused, score, onScoreUpdate, generateFood]);

  useEffect(() => {
    gameLoopRef.current = requestAnimationFrame(update);
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [update]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / GRID_SIZE;

    // Clear
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Grid (subtle)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }

    // Draw Snake
    snake.forEach((segment, index) => {
      const isHead = index === 0;
      ctx.fillStyle = isHead ? '#00f2ff' : 'rgba(0, 242, 255, 0.6)';
      
      // Glow effect for head
      if (isHead) {
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#00f2ff';
      } else {
        ctx.shadowBlur = 0;
      }
      
      ctx.fillRect(
        segment.x * cellSize + 1,
        segment.y * cellSize + 1,
        cellSize - 2,
        cellSize - 2
      );
      ctx.shadowBlur = 0;
    });

    // Draw Food
    ctx.fillStyle = '#ff00ea';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff00ea';
    ctx.beginPath();
    ctx.arc(
      food.x * cellSize + cellSize / 2,
      food.y * cellSize + cellSize / 2,
      cellSize / 3,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.shadowBlur = 0;

  }, [snake, food]);

  return (
    <div className="relative group">
      <div className="p-2 rounded-xl bg-black/40 border border-white/10 neon-glow-cyan overflow-hidden backdrop-blur-md">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="rounded-lg cursor-crosshair"
        />
      </div>

      <AnimatePresence>
        {(isGameOver || isPaused) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center bg-black/80 rounded-xl backdrop-blur-sm z-10"
          >
            <div className="text-center">
              {isGameOver ? (
                <>
                  <h2 className="text-4xl font-bold mb-4 neon-text-pink">GAME OVER</h2>
                  <p className="text-white/60 mb-6 font-mono">Final Score: {score}</p>
                  <button
                    onClick={resetGame}
                    className="px-8 py-3 bg-neon-cyan/20 border border-neon-cyan text-neon-cyan rounded-full font-bold hover:bg-neon-cyan hover:text-black transition-all duration-300 neon-glow-cyan"
                  >
                    RESTART
                  </button>
                </>
              ) : (
                <>
                  <h2 className="text-4xl font-bold mb-2 neon-text-cyan">PAUSED</h2>
                  <p className="text-white/40 font-mono animate-pulse">Press P or Resume</p>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
