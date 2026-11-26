'use client';

import * as React from 'react';
import { RotateCcw, Trophy } from 'lucide-react';
import type { ToolDefinition } from '@600tools/tool-registry';
import {
  SnakeGame,
  ArcadeCanvasGame,
  SpinWheelGame,
  QuizAndPartyGame,
  RockPaperScissorsGame,
  QuickBrainGame,
  MiniSudokuGame,
} from './ExtendedGames';

function Game2048() {
  const initBoard = () => {
    const b = Array(16).fill(0);
    b[Math.floor(Math.random() * 16)] = 2;
    let second = Math.floor(Math.random() * 16);
    while (b[second] !== 0) second = Math.floor(Math.random() * 16);
    b[second] = 2;
    return b;
  };
  const [grid, setGrid] = React.useState<number[]>(initBoard);
  const [score, setScore] = React.useState(0);

  const slideRow = (row: number[]): [number[], number] => {
    const nz = row.filter((x) => x !== 0);
    let gained = 0;
    for (let i = 0; i < nz.length - 1; i++) {
      if (nz[i] === nz[i + 1]) {
        nz[i] = nz[i]! * 2;
        gained += nz[i]!;
        nz[i + 1] = 0;
      }
    }
    const merged = nz.filter((x) => x !== 0);
    while (merged.length < 4) merged.push(0);
    return [merged, gained];
  };

  const move = React.useCallback((dir: 'left' | 'right' | 'up' | 'down') => {
    setGrid((prev) => {
      const next = [...prev];
      let totalGain = 0;
      for (let i = 0; i < 4; i++) {
        let line: number[] = [];
        for (let j = 0; j < 4; j++) {
          const idx = dir === 'left' || dir === 'right' ? i * 4 + j : j * 4 + i;
          line.push(next[idx]!);
        }
        if (dir === 'right' || dir === 'down') line.reverse();
        const [slid, g] = slideRow(line);
        totalGain += g;
        if (dir === 'right' || dir === 'down') slid.reverse();
        for (let j = 0; j < 4; j++) {
          const idx = dir === 'left' || dir === 'right' ? i * 4 + j : j * 4 + i;
          next[idx] = slid[j]!;
        }
      }
      if (next.some((v, i) => v !== prev[i])) {
        const empties = next.map((v, i) => (v === 0 ? i : -1)).filter((i) => i >= 0);
        if (empties.length > 0) {
          const pick = empties[Math.floor(Math.random() * empties.length)]!;
          next[pick] = Math.random() < 0.9 ? 2 : 4;
        }
        if (totalGain > 0) setScore((s) => s + totalGain);
      }
      return next;
    });
  }, []);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); move('left'); }
      if (e.key === 'ArrowRight') { e.preventDefault(); move('right'); }
      if (e.key === 'ArrowUp') { e.preventDefault(); move('up'); }
      if (e.key === 'ArrowDown') { e.preventDefault(); move('down'); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between max-w-[280px]">
        <span className="font-mono text-sm font-bold text-gold">Score: {score}</span>
        <button type="button" onClick={() => { setGrid(initBoard()); setScore(0); }} className="rounded border hairline-border px-2.5 py-1 text-xs text-ivory">New Game</button>
      </div>
      <div className="grid grid-cols-4 gap-2 max-w-[280px] rounded-xl border hairline-border bg-canvas p-2.5">
        {grid.map((val, i) => (
          <div key={i} className={`flex aspect-square items-center justify-center rounded-lg font-mono text-base font-extrabold ${val ? 'bg-gold/20 text-gold border border-gold/40' : 'bg-surface text-transparent'}`}>
            {val || '.'}
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        {(['left', 'up', 'down', 'right'] as const).map((d) => (
          <button key={d} type="button" onClick={() => move(d)} className="rounded-lg border hairline-border bg-elevated px-3 py-1.5 text-xs uppercase text-ivory">{d}</button>
        ))}
      </div>
    </div>
  );
}

function MinesweeperGame() {
  const size = 6;
  const makeBoard = () => {
    const mines = new Set<number>();
    while (mines.size < 6) mines.add(Math.floor(Math.random() * (size * size)));
    return Array.from({ length: size * size }, (_, i) => {
      const r = Math.floor(i / size), c = i % size;
      let adj = 0;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size && mines.has(nr * size + nc)) adj++;
      }
      return { mine: mines.has(i), adj, open: false };
    });
  };
  const [cells, setCells] = React.useState(makeBoard);
  const [lost, setLost] = React.useState(false);

  const reveal = (idx: number) => {
    if (lost || cells[idx]!.open) return;
    const next = cells.map((c, i) => (i === idx ? { ...c, open: true } : c));
    setCells(next);
    if (cells[idx]!.mine) setLost(true);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between max-w-[260px]">
        <span className="text-xs font-semibold text-gold">{lost ? 'Boom! Hit a mine.' : 'Avoid 6 hidden mines'}</span>
        <button type="button" onClick={() => { setCells(makeBoard()); setLost(false); }} className="rounded border hairline-border px-2.5 py-1 text-xs text-ivory">Reset</button>
      </div>
      <div className="grid grid-cols-6 gap-1.5 max-w-[260px]">
        {cells.map((c, i) => (
          <button key={i} type="button" onClick={() => reveal(i)} className={`aspect-square rounded border font-mono text-xs font-bold ${c.open ? (c.mine ? 'border-red-500 bg-red-500/30 text-red-200' : 'hairline-border bg-surface text-gold') : 'border-gold/30 bg-canvas text-transparent'}`}>
            {c.open ? (c.mine ? '*' : c.adj || '') : ''}
          </button>
        ))}
      </div>
    </div>
  );
}

function WordGuessGame() {
  const words = ['TOOLS', 'CRAFT', 'SMART', 'CLOUD', 'PIXEL', 'STACK', 'BUILD', 'LOGIC'];
  const [target, setTarget] = React.useState(() => words[Math.floor(Math.random() * words.length)]!);
  const [guesses, setGuesses] = React.useState<string[]>([]);
  const [input, setInput] = React.useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const g = input.trim().toUpperCase().slice(0, 5);
    if (g.length !== 5) return;
    setGuesses((prev) => [...prev, g]);
    setInput('');
  };

  return (
    <div className="space-y-3 max-w-xs">
      <div className="flex justify-between text-xs text-muted">
        <span>Guess the 5-letter word</span>
        <button type="button" onClick={() => { setTarget(words[Math.floor(Math.random() * words.length)]!); setGuesses([]); }} className="text-gold">New Word</button>
      </div>
      <div className="space-y-1.5">
        {guesses.map((g, gi) => (
          <div key={gi} className="grid grid-cols-5 gap-1.5">
            {Array.from(g).map((ch, ci) => {
              const exact = target[ci] === ch;
              const has = !exact && target.includes(ch);
              return (
                <div key={ci} className={`flex aspect-square items-center justify-center rounded border font-mono text-sm font-bold ${exact ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300' : has ? 'border-amber-400 bg-amber-400/20 text-amber-200' : 'hairline-border bg-surface text-muted'}`}>
                  {ch}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <form onSubmit={submit} className="flex gap-2">
        <input type="text" maxLength={5} value={input} onChange={(e) => setInput(e.target.value)} placeholder="5 letters" className="w-full rounded-lg border hairline-border bg-elevated px-3 py-2 font-mono text-sm uppercase text-ivory" />
        <button type="submit" className="rounded-lg bg-gold px-4 py-2 text-xs font-semibold text-gold-ink">Try</button>
      </form>
    </div>
  );
}

function TicTacToeGame() {
  const [board, setBoard] = React.useState<Array<string | null>>(Array(9).fill(null));
  const [xTurn, setXTurn] = React.useState(true);
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const winner = wins.map(([a,b,c]) => (board[a!] && board[a!] === board[b!] && board[a!] === board[c!] ? board[a!] : null)).find(Boolean);
  const draw = !winner && board.every(Boolean);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between max-w-[240px]">
        <span className="text-sm font-semibold text-ivory">{winner ? `Winner: ${winner}` : draw ? 'Draw!' : `Turn: ${xTurn ? 'X' : 'O'}`}</span>
        <button type="button" onClick={() => { setBoard(Array(9).fill(null)); setXTurn(true); }} className="inline-flex items-center gap-1 rounded border hairline-border px-2.5 py-1 text-xs text-ivory"><RotateCcw className="h-3 w-3" />Reset</button>
      </div>
      <div className="grid grid-cols-3 gap-2 max-w-[240px]">
        {board.map((cell, i) => (
          <button key={i} type="button" onClick={() => { if (!board[i] && !winner) { const n = [...board]; n[i] = xTurn ? 'X' : 'O'; setBoard(n); setXTurn(!xTurn); } }} className="aspect-square rounded-xl border hairline-border bg-canvas text-2xl font-bold text-gold hover:border-gold/50">
            {cell}
          </button>
        ))}
      </div>
    </div>
  );
}

function MemoryMatchGame() {
  const symbols = ['◆', '★', '●', '▲', '♦', '♣', '♠', '♥'];
  const [cards, setCards] = React.useState(() => [...symbols, ...symbols].sort(() => Math.random() - 0.5));
  const [flipped, setFlipped] = React.useState<number[]>([]);
  const [matched, setMatched] = React.useState<number[]>([]);
  const [moves, setMoves] = React.useState(0);

  const flip = (idx: number) => {
    if (flipped.length === 2 || flipped.includes(idx) || matched.includes(idx)) return;
    const next = [...flipped, idx];
    setFlipped(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      if (cards[next[0]!] === cards[next[1]!]) { setMatched((m) => [...m, next[0]!, next[1]!]); setFlipped([]); }
      else setTimeout(() => setFlipped([]), 600);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between max-w-[280px] text-xs text-muted">
        <span>Moves: {moves} | {matched.length / 2}/8</span>
        <button type="button" onClick={() => { setCards([...symbols, ...symbols].sort(() => Math.random() - 0.5)); setFlipped([]); setMatched([]); setMoves(0); }} className="rounded border hairline-border px-2.5 py-1 text-ivory">New Game</button>
      </div>
      <div className="grid grid-cols-4 gap-2 max-w-[280px]">
        {cards.map((sym, i) => {
          const show = flipped.includes(i) || matched.includes(i);
          return <button key={i} type="button" onClick={() => flip(i)} className={`aspect-square rounded-xl border text-lg font-bold ${show ? 'border-gold bg-gold/15 text-gold' : 'hairline-border bg-canvas text-transparent'}`}>{show ? sym : '?'}</button>;
        })}
      </div>
    </div>
  );
}

function ReactionClickGame({ mode }: { mode: 'reaction' | 'cps' }) {
  const [state, setState] = React.useState<'idle' | 'waiting' | 'ready' | 'done'>('idle');
  const [startMs, setStartMs] = React.useState(0);
  const [score, setScore] = React.useState('');
  const [clicks, setClicks] = React.useState(0);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  if (mode === 'cps') {
    return (
      <button type="button" onClick={() => {
        if (state === 'idle' || state === 'done') { setClicks(1); setState('ready'); timerRef.current = setTimeout(() => setState('done'), 5000); }
        else setClicks((c) => c + 1);
      }} className="flex h-36 w-full items-center justify-center rounded-2xl border border-gold/40 bg-canvas text-lg font-bold text-gold">
        {state === 'idle' ? 'Click to Start 5s CPS Test' : state === 'done' ? `Result: ${(clicks / 5).toFixed(2)} CPS (${clicks} clicks) — Retry` : `Clicks: ${clicks}`}
      </button>
    );
  }

  return (
    <button type="button" onClick={() => {
      if (state === 'idle' || state === 'done') { setState('waiting'); timerRef.current = setTimeout(() => { setStartMs(performance.now()); setState('ready'); }, 1200 + Math.random() * 2000); }
      else if (state === 'waiting') { if (timerRef.current) clearTimeout(timerRef.current); setState('done'); setScore('Too early!'); }
      else if (state === 'ready') { setState('done'); setScore(`${Math.round(performance.now() - startMs)} ms`); }
    }} className={`flex h-40 w-full items-center justify-center rounded-2xl border text-lg font-bold ${state === 'ready' ? 'border-gold bg-gold text-gold-ink' : 'hairline-border bg-canvas text-ivory'}`}>
      {state === 'idle' ? 'Click to Start Reaction Test' : state === 'waiting' ? 'Wait for Gold...' : state === 'ready' ? 'CLICK NOW!' : `${score} — Retry`}
    </button>
  );
}

function TypingTestGame() {
  const promptText = '900 Tools by AnantGrow delivers fast privacy-first utilities directly in your browser.';
  const [typed, setTyped] = React.useState('');
  const [startTime, setStartTime] = React.useState<number | null>(null);
  const wpm = startTime ? Math.round((typed.trim().split(/\s+/).filter(Boolean).length) / Math.max(0.01, (Date.now() - startTime) / 60000)) : 0;
  return (
    <div className="space-y-3">
      <div className="rounded-xl border hairline-border bg-canvas p-4 font-mono text-sm text-ivory">{promptText}</div>
      <textarea rows={3} value={typed} onChange={(e) => { if (!startTime) setStartTime(Date.now()); setTyped(e.target.value); }} placeholder="Start typing..." className="w-full rounded-xl border hairline-border bg-elevated p-3 font-mono text-sm text-ivory" />
      <p className="font-mono text-xs text-gold">Speed: {wpm} WPM</p>
    </div>
  );
}

export function GameWorkbench({ tool }: { tool: ToolDefinition }) {
  const s = tool.slug.toLowerCase();
  if (s.includes('2048')) return <Game2048 />;
  if (s.includes('snake')) return <SnakeGame />;
  if (s.includes('flappy')) return <ArcadeCanvasGame variant="flappy" />;
  if (s.includes('dino') || s.includes('arrow-escape') || s.includes('barricade')) return <ArcadeCanvasGame variant="dino" />;
  if (s.includes('pong')) return <ArcadeCanvasGame variant="pong" />;
  if (s.includes('brick') || s.includes('ball-bounce')) return <ArcadeCanvasGame variant="breaker" />;
  if (s.includes('space-shooter')) return <ArcadeCanvasGame variant="shooter" />;
  if (s.includes('spin-wheel')) return <SpinWheelGame />;
  if (s.includes('yes-or-no')) return <SpinWheelGame yesNo />;
  if (s.includes('quiz')) return <QuizAndPartyGame mode="quiz" />;
  if (s.includes('true-false')) return <QuizAndPartyGame mode="true-false" />;
  if (s.includes('truth-or-dare') || s.includes('would-you-rather')) return <QuizAndPartyGame mode="party" />;
  if (s.includes('rock-paper')) return <RockPaperScissorsGame />;
  if (s.includes('color-guess') || s.includes('colour-ball')) return <QuickBrainGame kind="color" />;
  if (s.includes('emoji-guess')) return <QuickBrainGame kind="emoji" />;
  if (s.includes('love-calculator')) return <QuickBrainGame kind="love" />;
  if (s.includes('math-challenge')) return <QuickBrainGame kind="math" />;
  if (s.includes('number-guesser')) return <QuickBrainGame kind="number" />;
  if (s.includes('perfect-timer')) return <QuickBrainGame kind="timer" />;
  if (s.includes('sudoku') || s.includes('maze') || s.includes('crossword') || s.includes('jigsaw')) return <MiniSudokuGame />;
  if (s.includes('mine')) return <MinesweeperGame />;
  if (s.includes('word') || s.includes('hangman')) return <WordGuessGame />;
  if (s.includes('tic-tac-toe') || s.includes('connect') || s.includes('chess')) return <TicTacToeGame />;
  if (s.includes('click-speed') || s.includes('cps') || s.includes('spacebar')) return <ReactionClickGame mode="cps" />;
  if (s.includes('reaction') || s.includes('aim')) return <ReactionClickGame mode="reaction" />;
  if (s.includes('typing')) return <TypingTestGame />;
  if (s.includes('memory') || s.includes('match') || s.includes('simon')) return <MemoryMatchGame />;

  return <QuickBrainGame kind="number" />;
}
