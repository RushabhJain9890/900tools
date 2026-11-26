'use client';

import * as React from 'react';
import { RotateCcw, Play, Trophy, Sparkles, Check, X } from 'lucide-react';

/* ── 1. SNAKE GAME ──────────────────────────────────────────────────────── */
export function SnakeGame() {
  const SIZE = 15;
  const [snake, setSnake] = React.useState<[number, number][]>([[7, 7], [7, 6]]);
  const [food, setFood] = React.useState<[number, number]>([4, 10]);
  const [dir, setDir] = React.useState<[number, number]>([0, 1]);
  const [running, setRunning] = React.useState(false);
  const [gameOver, setGameOver] = React.useState(false);
  const [score, setScore] = React.useState(0);

  const dirRef = React.useRef(dir);
  dirRef.current = dir;

  const reset = () => {
    setSnake([[7, 7], [7, 6]]);
    setFood([4, 10]);
    setDir([0, 1]);
    setGameOver(false);
    setScore(0);
    setRunning(true);
  };

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) e.preventDefault();
      const [dr, dc] = dirRef.current;
      if ((k === 'ArrowUp' || k === 'w') && dr !== 1) setDir([-1, 0]);
      if ((k === 'ArrowDown' || k === 's') && dr !== -1) setDir([1, 0]);
      if ((k === 'ArrowLeft' || k === 'a') && dc !== 1) setDir([0, -1]);
      if ((k === 'ArrowRight' || k === 'd') && dc !== -1) setDir([0, 1]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  React.useEffect(() => {
    if (!running || gameOver) return;
    const id = setInterval(() => {
      setSnake(prev => {
        const [hr, hc] = prev[0]!;
        const [dr, dc] = dirRef.current;
        const nr = hr + dr;
        const nc = hc + dc;
        if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE || prev.some(([r, c]) => r === nr && c === nc)) {
          setGameOver(true);
          setRunning(false);
          return prev;
        }
        const next: [number, number][] = [[nr, nc], ...prev];
        if (nr === food[0] && nc === food[1]) {
          setScore(s => s + 10);
          setFood([Math.floor(Math.random() * SIZE), Math.floor(Math.random() * SIZE)]);
        } else {
          next.pop();
        }
        return next;
      });
    }, 150);
    return () => clearInterval(id);
  }, [running, gameOver, food]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="rounded-lg border hairline-border bg-elevated px-3 py-1.5 text-xs font-bold text-gold">Score: {score}</span>
        <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-3 py-1.5 text-xs font-bold text-gold-ink">
          <Play className="h-3.5 w-3.5" /> {running ? 'Restart' : gameOver ? 'Play Again' : 'Start Snake'}
        </button>
      </div>
      <div className="mx-auto grid max-w-[330px] gap-0.5 rounded-xl border hairline-border bg-canvas p-2" style={{ gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))` }}>
        {Array.from({ length: SIZE * SIZE }, (_, idx) => {
          const r = Math.floor(idx / SIZE);
          const c = idx % SIZE;
          const isHead = snake[0]![0] === r && snake[0]![1] === c;
          const isBody = snake.some(([sr, sc], i) => i > 0 && sr === r && sc === c);
          const isFood = food[0] === r && food[1] === c;
          return (
            <div key={idx} className={`aspect-square rounded-[2px] ${isHead ? 'bg-gold' : isBody ? 'bg-gold/60' : isFood ? 'bg-emerald-400 rounded-full' : 'bg-surface/60'}`} />
          );
        })}
      </div>
      <div className="flex justify-center gap-2">
        <button type="button" onClick={() => dirRef.current[1] !== 1 && setDir([0, -1])} className="rounded border hairline-border bg-elevated px-3 py-1.5 text-xs text-ivory">◀</button>
        <button type="button" onClick={() => dirRef.current[0] !== 1 && setDir([-1, 0])} className="rounded border hairline-border bg-elevated px-3 py-1.5 text-xs text-ivory">▲</button>
        <button type="button" onClick={() => dirRef.current[0] !== -1 && setDir([1, 0])} className="rounded border hairline-border bg-elevated px-3 py-1.5 text-xs text-ivory">▼</button>
        <button type="button" onClick={() => dirRef.current[1] !== -1 && setDir([0, 1])} className="rounded border hairline-border bg-elevated px-3 py-1.5 text-xs text-ivory">▶</button>
      </div>
      {gameOver && <p className="text-center text-xs font-bold text-rose-400">Game Over! Final Score: {score}</p>}
    </div>
  );
}

/* ── 2. ARCADE CANVAS (Flappy, Dino, Pong, Brick Breaker, Space Shooter) ── */
export function ArcadeCanvasGame({ variant }: { variant: 'flappy' | 'dino' | 'pong' | 'breaker' | 'shooter' }) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = React.useState(0);
  const [active, setActive] = React.useState(false);
  const stateRef = React.useRef({ y: 110, vy: 0, px: 170, obsX: 360, obsGap: 90, ballX: 180, ballY: 120, bvx: 3, bvy: -3, score: 0 });

  const flapOrJump = React.useCallback(() => {
    if (!active) {
      stateRef.current = { y: variant === 'dino' ? 180 : 110, vy: -6, px: 170, obsX: 360, obsGap: 85, ballX: 180, ballY: 120, bvx: 3, bvy: -3, score: 0 };
      setScore(0);
      setActive(true);
      return;
    }
    if (variant === 'flappy') stateRef.current.vy = -5.5;
    if (variant === 'dino' && stateRef.current.y >= 175) stateRef.current.vy = -10;
  }, [active, variant]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'ArrowUp') { e.preventDefault(); flapOrJump(); }
      if (e.key === 'ArrowLeft') stateRef.current.px = Math.max(0, stateRef.current.px - 24);
      if (e.key === 'ArrowRight') stateRef.current.px = Math.min(300, stateRef.current.px + 24);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flapOrJump]);

  React.useEffect(() => {
    if (!active) return;
    const id = setInterval(() => {
      const ctx = canvasRef.current?.getContext('2d');
      if (!ctx) return;
      const st = stateRef.current;
      ctx.fillStyle = '#101116';
      ctx.fillRect(0, 0, 380, 220);

      if (variant === 'flappy' || variant === 'dino') {
        st.vy += 0.45;
        st.y += st.vy;
        if (variant === 'dino' && st.y > 180) { st.y = 180; st.vy = 0; }
        st.obsX -= 3.2;
        if (st.obsX < -30) {
          st.obsX = 390;
          st.obsGap = 50 + Math.random() * 90;
          st.score += 1;
          setScore(st.score);
        }
        ctx.fillStyle = '#D9B76E';
        ctx.fillRect(60, st.y, 20, 20);
        ctx.fillStyle = '#10B981';
        if (variant === 'flappy') {
          ctx.fillRect(st.obsX, 0, 26, st.obsGap);
          ctx.fillRect(st.obsX, st.obsGap + 75, 26, 220 - st.obsGap - 75);
          if (st.y < 0 || st.y > 200 || (st.obsX < 80 && st.obsX + 26 > 60 && (st.y < st.obsGap || st.y + 20 > st.obsGap + 75))) {
            setActive(false);
          }
        } else {
          ctx.fillRect(st.obsX, 170, 20, 30);
          ctx.fillStyle = '#F6F0E5';
          ctx.fillRect(0, 200, 380, 2);
          if (st.obsX < 80 && st.obsX + 20 > 60 && st.y + 20 > 170) setActive(false);
        }
      } else {
        st.ballX += st.bvx;
        st.ballY += st.bvy;
        if (st.ballX < 8 || st.ballX > 372) st.bvx *= -1;
        if (st.ballY < 8) { st.bvy *= -1; st.score += 1; setScore(st.score); }
        if (st.ballY > 195 && st.ballX >= st.px && st.ballX <= st.px + 75) {
          st.bvy = -Math.abs(st.bvy);
          st.score += 5;
          setScore(st.score);
        }
        if (st.ballY > 220) setActive(false);
        ctx.fillStyle = '#D9B76E';
        ctx.fillRect(st.px, 200, 75, 10);
        ctx.fillStyle = '#F6F0E5';
        ctx.beginPath();
        ctx.arc(st.ballX, st.ballY, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }, 24);
    return () => clearInterval(id);
  }, [active, variant]);

  return (
    <div className="space-y-3 text-center">
      <div className="flex items-center justify-between">
        <span className="rounded-lg border hairline-border bg-elevated px-3 py-1.5 text-xs font-bold text-gold">Score: {score}</span>
        <button type="button" onClick={flapOrJump} className="rounded-lg bg-gold px-4 py-1.5 text-xs font-bold text-gold-ink">
          {active ? (variant === 'flappy' || variant === 'dino' ? 'Jump (Space)' : 'Playing...') : 'Start Game'}
        </button>
      </div>
      <canvas
        ref={canvasRef}
        width={380}
        height={220}
        onClick={flapOrJump}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          stateRef.current.px = Math.max(0, Math.min(305, ((e.clientX - r.left) / r.width) * 380 - 37));
        }}
        className="mx-auto w-full max-w-[380px] rounded-xl border hairline-border bg-canvas cursor-pointer"
      />
      <p className="text-[11px] text-muted">
        {variant === 'flappy' || variant === 'dino' ? 'Click canvas or press Space to jump.' : 'Move mouse or press Left/Right arrow keys to control paddle.'}
      </p>
    </div>
  );
}

/* ── 3. SPIN WHEEL / YES-NO WHEEL ───────────────────────────────────────── */
export function SpinWheelGame({ yesNo }: { yesNo?: boolean }) {
  const [optionsText, setOptionsText] = React.useState(yesNo ? 'YES\nNO\nMAYBE\nASK AGAIN\nDEFINITELY\nNOT NOW' : 'Pizza\nBiryani\nSushi\nTacos\nBurger\nPasta');
  const [rotation, setRotation] = React.useState(0);
  const [winner, setWinner] = React.useState<string | null>(null);

  const items = optionsText.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const spin = () => {
    if (items.length === 0) return;
    const extra = 1080 + Math.floor(Math.random() * 720);
    const nextRot = rotation + extra;
    setRotation(nextRot);
    const pick = items[Math.floor(Math.random() * items.length)]!;
    setTimeout(() => setWinner(pick), 800);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
      <div className="flex flex-col items-center space-y-4">
        <div
          className="h-48 w-48 rounded-full border-4 border-gold bg-elevated flex items-center justify-center shadow-xl transition-transform duration-1000 ease-out"
          style={{ transform: `rotate(${rotation}deg)` }}
        >
          <div className="text-center px-3">
            <Sparkles className="h-6 w-6 text-gold mx-auto mb-1" />
            <span className="text-xs font-bold text-ivory">{items.length} Slices</span>
          </div>
        </div>
        <button type="button" onClick={spin} className="rounded-xl bg-gold px-6 py-2.5 text-sm font-bold text-gold-ink hover:bg-gold-hover">
          Spin the Wheel!
        </button>
        {winner && (
          <div className="rounded-xl border border-gold/40 bg-gold/10 px-4 py-2 text-sm font-bold text-gold">
            Result: {winner}
          </div>
        )}
      </div>
      <label className="block text-xs text-muted">
        Wheel Options (one per line)
        <textarea rows={7} value={optionsText} onChange={e => setOptionsText(e.target.value)} className="mt-1 w-full rounded-xl border hairline-border bg-elevated p-3 text-xs text-ivory" />
      </label>
    </div>
  );
}

/* ── 4. QUIZ / TRUE-FALSE / TRUTH-OR-DARE / WOULD-YOU-RATHER ────────────── */
const QUIZ_BANK = [
  { q: 'Which HTTP status code means "Not Found"?', opts: ['200', '301', '404', '500'], ans: 2 },
  { q: 'What does CSS stand for?', opts: ['Creative Style System', 'Cascading Style Sheets', 'Computer Style Syntax', 'Color Style Sheets'], ans: 1 },
  { q: 'How many bits are in a byte?', opts: ['4', '8', '16', '32'], ans: 1 },
  { q: 'Which protocol secures HTTPS connections?', opts: ['FTP', 'TLS / SSL', 'SMTP', 'SSH'], ans: 1 },
  { q: 'What is the hex code for pure white?', opts: ['#000000', '#FFFFFF', '#D9B76E', '#FF0000'], ans: 1 },
];

export function QuizAndPartyGame({ mode }: { mode: 'quiz' | 'true-false' | 'party' }) {
  const [idx, setIdx] = React.useState(0);
  const [score, setScore] = React.useState(0);
  const [picked, setPicked] = React.useState<number | null>(null);

  if (mode === 'party') {
    const prompts = [
      'Would you rather have unlimited free flights or unlimited free gourmet meals?',
      'Truth: What is the funniest bug you ever shipped to production?',
      'Dare: Speak your next 3 sentences without using the letter "e".',
      'Would you rather code in dark mode forever or light mode forever?',
      'Truth: What skill do you want to master in the next 6 months?',
    ];
    return (
      <div className="rounded-2xl border hairline-border bg-canvas p-6 text-center space-y-4">
        <p className="text-base font-bold text-ivory">{prompts[idx % prompts.length]}</p>
        <button type="button" onClick={() => setIdx(i => i + 1)} className="rounded-xl bg-gold px-5 py-2 text-xs font-bold text-gold-ink">
          Next Prompt
        </button>
      </div>
    );
  }

  const item = QUIZ_BANK[idx % QUIZ_BANK.length]!;
  return (
    <div className="space-y-4">
      <div className="flex justify-between text-xs text-muted">
        <span>Question {(idx % QUIZ_BANK.length) + 1} of {QUIZ_BANK.length}</span>
        <span className="font-bold text-gold">Score: {score}</span>
      </div>
      <div className="rounded-2xl border hairline-border bg-canvas p-5 space-y-3">
        <p className="text-sm font-bold text-ivory">{mode === 'true-false' ? `True or False: ${item.q} Answer is ${item.opts[item.ans]}?` : item.q}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {(mode === 'true-false' ? ['True', 'False'] : item.opts).map((opt, i) => {
            const correctIdx = mode === 'true-false' ? 0 : item.ans;
            return (
              <button
                key={i}
                type="button"
                disabled={picked !== null}
                onClick={() => {
                  setPicked(i);
                  if (i === correctIdx) setScore(s => s + 1);
                }}
                className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold ${
                  picked === null ? 'hairline-border bg-elevated text-ivory hover:border-gold' :
                  i === correctIdx ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300' :
                  picked === i ? 'border-rose-500 bg-rose-500/20 text-rose-300' : 'hairline-border bg-elevated/50 text-muted'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
        {picked !== null && (
          <button type="button" onClick={() => { setPicked(null); setIdx(i => i + 1); }} className="rounded-lg bg-gold px-4 py-1.5 text-xs font-bold text-gold-ink">
            Next Question
          </button>
        )}
      </div>
    </div>
  );
}

/* ── 5. ROCK PAPER SCISSORS ─────────────────────────────────────────────── */
export function RockPaperScissorsGame() {
  const choices = ['Rock', 'Paper', 'Scissors'] as const;
  const [res, setRes] = React.useState<string>('Choose your move!');
  const [wins, setWins] = React.useState(0);

  const play = (user: typeof choices[number]) => {
    const cpu = choices[Math.floor(Math.random() * 3)]!;
    if (user === cpu) setRes(`Draw! Both chose ${user}.`);
    else if ((user === 'Rock' && cpu === 'Scissors') || (user === 'Paper' && cpu === 'Rock') || (user === 'Scissors' && cpu === 'Paper')) {
      setWins(w => w + 1);
      setRes(`You Win! ${user} beats ${cpu}.`);
    } else {
      setRes(`CPU Wins! ${cpu} beats ${user}.`);
    }
  };

  return (
    <div className="space-y-4 text-center">
      <div className="text-xs font-bold text-gold">Your Wins: {wins}</div>
      <div className="flex justify-center gap-3">
        {choices.map(c => (
          <button key={c} type="button" onClick={() => play(c)} className="rounded-xl border hairline-border bg-elevated px-5 py-3 text-sm font-bold text-ivory hover:border-gold">
            {c === 'Rock' ? '🪨 Rock' : c === 'Paper' ? '📄 Paper' : '✂️ Scissors'}
          </button>
        ))}
      </div>
      <p className="text-sm font-semibold text-ivory">{res}</p>
    </div>
  );
}

/* ── 6. COLOR GUESS / EMOJI GUESS / LOVE / NUMBER GUESSER / MATH CHALLENGE ─ */
export function QuickBrainGame({ kind }: { kind: 'color' | 'emoji' | 'number' | 'math' | 'love' | 'timer' }) {
  const [target, setTarget] = React.useState(() => Math.floor(Math.random() * 100) + 1);
  const [inputA, setInputA] = React.useState('');
  const [inputB, setInputB] = React.useState('');
  const [msg, setMsg] = React.useState('');
  const [score, setScore] = React.useState(0);
  const [timerStart, setTimerStart] = React.useState<number | null>(null);

  // Color guess state
  const [colorPair, setColorPair] = React.useState(() => {
    const opts = ['#D9B76E', '#10B981', '#3B82F6', '#F43F5E'];
    return { target: opts[Math.floor(Math.random() * opts.length)]!, opts };
  });

  if (kind === 'color') {
    return (
      <div className="space-y-4 text-center">
        <div className="text-xs text-muted">Pick the swatch matching: <strong className="font-mono text-gold text-sm">{colorPair.target}</strong> (Score: {score})</div>
        <div className="flex justify-center gap-3">
          {colorPair.opts.map(hex => (
            <button key={hex} type="button" onClick={() => {
              if (hex === colorPair.target) {
                setScore(s => s + 1);
                setMsg('Correct!');
                const next = ['#D9B76E', '#10B981', '#3B82F6', '#F43F5E', '#8B5CF6', '#F59E0B'].sort(() => Math.random() - 0.5).slice(0, 4);
                setColorPair({ target: next[Math.floor(Math.random() * 4)]!, opts: next });
              } else setMsg(`Wrong! That was ${hex}`);
            }} style={{ backgroundColor: hex }} className="h-16 w-16 rounded-xl border hairline-border hover:scale-105 transition-transform" />
          ))}
        </div>
        {msg && <p className="text-xs font-bold text-ivory">{msg}</p>}
      </div>
    );
  }

  if (kind === 'love') {
    const compute = () => {
      const combined = (inputA + inputB).toLowerCase().replace(/[^a-z]/g, '');
      const hash = Array.from(combined).reduce((a, c) => a + c.charCodeAt(0), 0);
      const pct = combined ? (hash % 51) + 50 : 88;
      setMsg(`Compatibility Score for ${inputA || 'Player 1'} & ${inputB || 'Player 2'}: ${pct}% ❤️`);
    };
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input type="text" placeholder="First Name" value={inputA} onChange={e => setInputA(e.target.value)} className="rounded-xl border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" />
          <input type="text" placeholder="Second Name" value={inputB} onChange={e => setInputB(e.target.value)} className="rounded-xl border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" />
        </div>
        <button type="button" onClick={compute} className="rounded-xl bg-gold px-5 py-2 text-xs font-bold text-gold-ink">Calculate Match</button>
        {msg && <p className="text-sm font-bold text-gold">{msg}</p>}
      </div>
    );
  }

  if (kind === 'timer') {
    return (
      <div className="text-center space-y-4">
        <p className="text-xs text-muted">Challenge: Click Start, wait mentally, and click Stop as close to <strong>5.00 seconds</strong> as possible!</p>
        <button type="button" onClick={() => {
          if (timerStart === null) { setTimerStart(performance.now()); setMsg('Counting... click again at 5.00s!'); }
          else {
            const elapsed = (performance.now() - timerStart) / 1000;
            setTimerStart(null);
            setMsg(`You stopped at ${elapsed.toFixed(3)}s (Off by ${Math.abs(5 - elapsed).toFixed(3)}s)!`);
          }
        }} className="rounded-xl bg-gold px-6 py-3 text-sm font-bold text-gold-ink">
          {timerStart === null ? 'Start 5s Challenge' : 'STOP NOW!'}
        </button>
        {msg && <p className="text-sm font-bold text-ivory">{msg}</p>}
      </div>
    );
  }

  if (kind === 'emoji') {
    const riddles = [
      { e: '🦁👑', a: 'lion king' },
      { e: '🕷️🧑', a: 'spiderman' },
      { e: '❄️👸', a: 'frozen' },
      { e: '🚀🌌', a: 'star wars' },
    ];
    const r = riddles[score % riddles.length]!;
    return (
      <div className="space-y-3 text-center">
        <div className="text-4xl">{r.e}</div>
        <div className="flex justify-center gap-2">
          <input type="text" value={inputA} onChange={e => setInputA(e.target.value)} placeholder="Guess the movie..." className="rounded-xl border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" />
          <button type="button" onClick={() => {
            if (inputA.trim().toLowerCase().includes(r.a.split(' ')[0]!)) { setScore(s => s + 1); setInputA(''); setMsg('Correct!'); }
            else setMsg('Try again!');
          }} className="rounded-xl bg-gold px-4 py-2 text-xs font-bold text-gold-ink">Check</button>
        </div>
        {msg && <p className="text-xs font-bold text-gold">{msg} (Solved: {score})</p>}
      </div>
    );
  }

  // Number guesser or Math challenge
  const aNum = (score * 7 + 12) % 30 + 3;
  const bNum = (score * 5 + 4) % 20 + 2;
  return (
    <div className="space-y-3 text-center">
      <p className="text-sm font-bold text-ivory">
        {kind === 'math' ? `Solve: ${aNum} × ${bNum} = ? (Score: ${score})` : 'Guess the secret number (1–100)'}
      </p>
      <div className="flex justify-center gap-2">
        <input type="number" value={inputA} onChange={e => setInputA(e.target.value)} className="w-32 rounded-xl border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" />
        <button type="button" onClick={() => {
          const val = Number(inputA);
          if (kind === 'math') {
            if (val === aNum * bNum) { setScore(s => s + 1); setInputA(''); setMsg('Correct!'); }
            else setMsg(`Not quite! Try again.`);
          } else {
            if (val === target) { setMsg(`Spot on! It was ${target}! Starting new round.`); setTarget(Math.floor(Math.random() * 100) + 1); }
            else setMsg(val < target ? 'Higher ▲' : 'Lower ▼');
          }
        }} className="rounded-xl bg-gold px-4 py-2 text-xs font-bold text-gold-ink">Submit</button>
      </div>
      {msg && <p className="text-xs font-bold text-gold">{msg}</p>}
    </div>
  );
}

/* ── 7. SUDOKU / PUZZLE GRID ────────────────────────────────────────────── */
export function MiniSudokuGame() {
  const solution = [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]];
  const [grid, setGrid] = React.useState<(number | '')[][]>([[1, '', 3, ''], ['', 4, '', 2], [2, '', 4, ''], ['', 3, '', 1]]);
  const [status, setStatus] = React.useState('');

  const check = () => {
    const ok = grid.every((row, r) => row.every((val, c) => Number(val) === solution[r]![c]));
    setStatus(ok ? 'Solved! Every row, column, and 2×2 box is valid!' : 'Some cells are incorrect or empty.');
  };

  return (
    <div className="space-y-4 text-center">
      <div className="mx-auto grid max-w-[220px] grid-cols-4 gap-1.5 rounded-xl border hairline-border bg-canvas p-3">
        {grid.map((row, r) => row.map((val, c) => (
          <input
            key={`${r}-${c}`}
            type="number"
            min={1}
            max={4}
            value={val}
            onChange={e => {
              const next = grid.map(rw => [...rw]);
              next[r]![c] = e.target.value ? Number(e.target.value) : '';
              setGrid(next);
            }}
            className="h-11 w-11 rounded-lg border hairline-border bg-elevated text-center font-mono text-sm font-bold text-ivory focus:border-gold"
          />
        )))}
      </div>
      <button type="button" onClick={check} className="rounded-xl bg-gold px-5 py-2 text-xs font-bold text-gold-ink">Check Solution</button>
      {status && <p className="text-xs font-bold text-gold">{status}</p>}
    </div>
  );
}
