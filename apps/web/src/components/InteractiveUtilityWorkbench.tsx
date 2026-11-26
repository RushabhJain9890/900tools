'use client';

import * as React from 'react';
import {
  Copy, Check, Play, Pause, RotateCcw, Plus, Trash2,
  ChevronUp, ChevronDown, Mic, Camera, BarChart2,
  Clipboard as ClipboardIcon, Hash, Star, Calendar,
  ListTodo, Trophy, Dice5, Zap,
} from 'lucide-react';
import type { ToolDefinition } from '@600tools/tool-registry';

function useCopy(text: string) {
  const [copied, setCopied] = React.useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return { copied, copy };
}

function CopyBtn({ text, className }: { text: string; className?: string }) {
  const { copied, copy } = useCopy(text);
  return (
    <button type="button" onClick={() => void copy()}
      className={`inline-flex items-center gap-1.5 rounded-md border hairline-border bg-surface px-2.5 py-1.5 text-xs font-medium text-ivory hover:border-gold ${className ?? ''}`}>
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-gold" />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

export function InteractiveUtilityWorkbench({ tool }: { tool: ToolDefinition }) {
  const s = tool.slug.toLowerCase();

  /* ══════════════════════════════════════════════════════════
     DEAD PIXEL TEST
  ══════════════════════════════════════════════════════════ */
  if (s.includes('dead-pixel')) {
    const colors = ['#FF0000', '#00FF00', '#0000FF', '#FFFFFF', '#000000', '#FFFF00', '#FF00FF', '#00FFFF'];
    const [idx, setIdx] = React.useState(0);
    return (
      <div className="space-y-3">
        <p className="text-xs text-muted">Click the colored panel to cycle through 8 colors. Look for pixels that appear different — those are dead or stuck pixels.</p>
        <button type="button"
          onClick={() => setIdx(i => (i + 1) % colors.length)}
          style={{ backgroundColor: colors[idx] }}
          className="h-64 w-full rounded-2xl border hairline-border transition-colors"
          aria-label="Cycle dead pixel test color" />
        <p className="text-xs text-muted">Current color: <strong className="text-ivory">{['Red', 'Green', 'Blue', 'White', 'Black', 'Yellow', 'Magenta', 'Cyan'][idx]}</strong></p>
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════
     KEYBOARD TEST / KEYBOARD SHORTCUT TESTER
  ══════════════════════════════════════════════════════════ */
  if (s.includes('keyboard')) {
    const [lastKey, setLastKey] = React.useState<{ key: string; code: string; ctrl: boolean; shift: boolean; alt: boolean; meta: boolean } | null>(null);
    const [log, setLog] = React.useState<string[]>([]);
    React.useEffect(() => {
      const handler = (e: KeyboardEvent) => {
        const entry = { key: e.key, code: e.code, ctrl: e.ctrlKey, shift: e.shiftKey, alt: e.altKey, meta: e.metaKey };
        setLastKey(entry);
        setLog(prev => [`key="${e.key}" code="${e.code}" ctrl=${e.ctrlKey} shift=${e.shiftKey} alt=${e.altKey}`, ...prev.slice(0, 19)]);
      };
      window.addEventListener('keydown', handler);
      return () => window.removeEventListener('keydown', handler);
    }, []);
    return (
      <div className="space-y-4">
        <p className="text-xs text-muted">Press any key — the details appear instantly. Useful for checking keycodes and modifier combinations.</p>
        <div className="rounded-2xl border hairline-border bg-canvas p-6 text-center">
          {lastKey ? (
            <div className="space-y-2">
              <div className="font-mono text-4xl font-bold text-gold">{lastKey.key === ' ' ? '⎵ Space' : lastKey.key}</div>
              <div className="font-mono text-xs text-muted">code: {lastKey.code}</div>
              <div className="flex justify-center gap-2 pt-1 flex-wrap">
                {(['ctrl', 'shift', 'alt', 'meta'] as const).map(mod => (
                  <span key={mod} className={`rounded px-2 py-0.5 text-xs font-medium ${lastKey[mod] ? 'bg-gold/20 text-gold' : 'bg-surface text-muted'}`}>{mod.toUpperCase()}</span>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-muted text-sm">Press any key…</p>
          )}
        </div>
        {log.length > 0 && (
          <div className="max-h-40 overflow-auto rounded-xl border hairline-border bg-canvas p-3 space-y-1">
            {log.map((entry, i) => <div key={i} className="font-mono text-xs text-ivory">{entry}</div>)}
          </div>
        )}
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════
     STOPWATCH / COUNTDOWN / POMODORO / TIMER
  ══════════════════════════════════════════════════════════ */
  if (s.includes('stopwatch') || s.includes('countdown') || s.includes('pomodoro') || s.includes('timer')) {
    const isPomodoro = s.includes('pomodoro');
    const isCountdown = s.includes('countdown') || isPomodoro;
    const initSecs = isPomodoro ? 1500 : 0;
    const [seconds, setSeconds] = React.useState(initSecs);
    const [running, setRunning] = React.useState(false);
    const [laps, setLaps] = React.useState<string[]>([]);
    const [inputSecs, setInputSecs] = React.useState(60);

    React.useEffect(() => {
      if (!running) return;
      const id = setInterval(() => {
        setSeconds(prev => {
          if (isCountdown) {
            if (prev <= 0) { setRunning(false); return 0; }
            return prev - 1;
          }
          return prev + 1;
        });
      }, 1000);
      return () => clearInterval(id);
    }, [running, isCountdown]);

    const fmt = (s: number) => `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

    return (
      <div className="space-y-5">
        {isCountdown && !isPomodoro && (
          <label className="block text-xs text-muted">Set Countdown (seconds)
            <input type="number" min={1} value={inputSecs}
              onChange={e => { setInputSecs(Number(e.target.value)); setSeconds(Number(e.target.value)); setRunning(false); }}
              className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" />
          </label>
        )}
        <div className={`rounded-2xl border hairline-border bg-canvas py-10 text-center font-mono text-5xl font-extrabold ${seconds === 0 && isCountdown ? 'text-red-400 animate-pulse' : 'text-gold'}`}>
          {fmt(seconds)}
        </div>
        {seconds === 0 && isCountdown && <p className="text-center text-sm text-red-400 font-semibold">⏰ Time's up!</p>}
        {isPomodoro && (
          <div className="text-center text-xs text-muted">
            {seconds > 0 ? `${Math.ceil(seconds / 60)} minutes remaining` : 'Session complete! Take a 5-min break.'}
          </div>
        )}
        <div className="flex justify-center gap-3 flex-wrap">
          <button type="button" onClick={() => setRunning(r => !r)}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-gold px-5 text-sm font-semibold text-gold-ink hover:bg-gold-hover">
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? 'Pause' : 'Start'}
          </button>
          <button type="button" onClick={() => { setRunning(false); setSeconds(isPomodoro ? 1500 : isCountdown ? inputSecs : 0); setLaps([]); }}
            className="inline-flex h-11 items-center gap-2 rounded-lg border hairline-border bg-elevated px-4 text-sm text-ivory">
            <RotateCcw className="h-4 w-4" /> Reset
          </button>
          {!isCountdown && (
            <button type="button" onClick={() => setLaps(prev => [fmt(seconds), ...prev])}
              className="inline-flex h-11 items-center gap-2 rounded-lg border hairline-border bg-elevated px-4 text-sm text-ivory hover:border-gold">
              Lap
            </button>
          )}
        </div>
        {laps.length > 0 && (
          <div className="rounded-xl border hairline-border bg-canvas p-3 space-y-1 max-h-40 overflow-auto">
            {laps.map((l, i) => <div key={i} className="flex justify-between font-mono text-xs text-ivory"><span>Lap {laps.length - i}</span><span>{l}</span></div>)}
          </div>
        )}
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════
     KANBAN BOARD / TODO / HABIT TRACKER
  ══════════════════════════════════════════════════════════ */
  if (s.includes('kanban') || s.includes('todo') || s.includes('habit')) {
    const [tasks, setTasks] = React.useState<Array<{ id: number; text: string; col: 'todo' | 'doing' | 'done' }>>([
      { id: 1, text: 'Launch 900 Tools', col: 'done' },
      { id: 2, text: 'Test all tools', col: 'doing' },
      { id: 3, text: 'Share with team', col: 'todo' },
    ]);
    const [newTask, setNewTask] = React.useState('');
    const cols = ['todo', 'doing', 'done'] as const;
    const colColors: Record<string, string> = { todo: 'text-muted', doing: 'text-gold', done: 'text-emerald-400' };
    const colLabels: Record<string, string> = { todo: '📋 To Do', doing: '⚡ Doing', done: '✅ Done' };
    const advance = (id: number) => setTasks(all => all.map(x => x.id === id ? { ...x, col: x.col === 'todo' ? 'doing' : x.col === 'doing' ? 'done' : 'todo' } : x));

    return (
      <div className="space-y-4">
        <form onSubmit={e => { e.preventDefault(); if (newTask.trim()) { setTasks(t => [...t, { id: Date.now(), text: newTask.trim(), col: 'todo' }]); setNewTask(''); } }} className="flex gap-2">
          <input type="text" value={newTask} onChange={e => setNewTask(e.target.value)} placeholder="Add a new task…"
            className="flex-1 rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" />
          <button type="submit" className="inline-flex items-center gap-1 rounded-lg bg-gold px-4 py-2 text-xs font-semibold text-gold-ink">
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </form>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {cols.map(col => (
            <div key={col} className="rounded-xl border hairline-border bg-canvas p-3 space-y-2">
              <p className={`text-xs font-bold uppercase tracking-wider ${colColors[col]}`}>{colLabels[col]} ({tasks.filter(t => t.col === col).length})</p>
              {tasks.filter(t => t.col === col).map(t => (
                <div key={t.id} className="flex items-center justify-between gap-2 rounded-lg bg-surface p-2.5 text-xs text-ivory shadow-sm">
                  <button type="button" onClick={() => advance(t.id)} className="text-left flex-1 hover:text-gold transition-colors" title="Click to advance">{t.text}</button>
                  <button type="button" onClick={() => setTasks(all => all.filter(x => x.id !== t.id))} aria-label="Delete" className="text-muted hover:text-red-400 shrink-0"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              ))}
              {tasks.filter(t => t.col === col).length === 0 && <p className="text-xs text-muted italic">Empty</p>}
            </div>
          ))}
        </div>
        <p className="text-xs text-muted">Click a task to advance it → Doing → Done → Back to To Do. Data stored in page memory only.</p>
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════
     NOTES / CLIPBOARD MANAGER
  ══════════════════════════════════════════════════════════ */
  if (s.includes('notes') || s.includes('clipboard')) {
    const [text, setText] = React.useState('');
    const [saved, setSaved] = React.useState<string[]>([]);
    const { copied, copy } = useCopy(text);

    return (
      <div className="space-y-4">
        <label className="block text-xs text-muted">Type or paste your notes
          <textarea rows={6} value={text} onChange={e => setText(e.target.value)}
            placeholder="Start typing…"
            className="mt-1 w-full rounded-xl border hairline-border bg-elevated p-3 text-sm text-ivory font-mono" />
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void copy()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gold px-3 text-xs font-semibold text-gold-ink">
            {copied ? <Check className="h-3.5 w-3.5" /> : <ClipboardIcon className="h-3.5 w-3.5" />} {copied ? 'Copied!' : 'Copy'}
          </button>
          <button type="button" onClick={() => { if (text.trim()) { setSaved(p => [text, ...p.slice(0, 9)]); setText(''); } }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border hairline-border bg-elevated px-3 text-xs text-ivory hover:border-gold">
            <Plus className="h-3.5 w-3.5 text-gold" /> Save Snippet
          </button>
          <button type="button" onClick={() => setText('')}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border hairline-border bg-elevated px-3 text-xs text-muted hover:text-ivory">
            <RotateCcw className="h-3.5 w-3.5" /> Clear
          </button>
        </div>
        {saved.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-muted font-semibold">Saved Snippets</p>
            {saved.map((s, i) => (
              <div key={i} className="flex items-start justify-between gap-2 rounded-lg border hairline-border bg-canvas p-2.5">
                <pre className="flex-1 text-xs text-ivory whitespace-pre-wrap break-all">{s.slice(0, 200)}{s.length > 200 ? '…' : ''}</pre>
                <div className="flex gap-1 shrink-0">
                  <button type="button" onClick={() => setText(s)} className="text-xs text-gold hover:underline">Use</button>
                  <button type="button" onClick={() => setSaved(prev => prev.filter((_, j) => j !== i))} className="text-xs text-muted hover:text-red-400">×</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════
     CSS GRID / FLEXBOX PLAYGROUND
  ══════════════════════════════════════════════════════════ */
  if (s.includes('grid') || s.includes('flexbox') || s.includes('flex')) {
    const isGrid = s.includes('grid');
    const [cols, setCols] = React.useState(3);
    const [rows, setRows] = React.useState(2);
    const [gap, setGap] = React.useState(16);
    const [itemCount, setItemCount] = React.useState(isGrid ? 6 : 5);
    const [justify, setJustify] = React.useState('flex-start');
    const [align, setAlign] = React.useState('stretch');
    const [copied, setCopied] = React.useState(false);

    const css = isGrid
      ? `display: grid;\ngrid-template-columns: repeat(${cols}, minmax(0, 1fr));\ngrid-template-rows: repeat(${rows}, auto);\ngap: ${gap}px;`
      : `display: flex;\nflex-wrap: wrap;\njustify-content: ${justify};\nalign-items: ${align};\ngap: ${gap}px;`;

    return (
      <div className="space-y-5">
        <div
          style={isGrid
            ? { display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: `${gap}px` }
            : { display: 'flex', flexWrap: 'wrap', justifyContent: justify as React.CSSProperties['justifyContent'], alignItems: align as React.CSSProperties['alignItems'], gap: `${gap}px` }
          }
          className="rounded-xl border hairline-border bg-canvas p-4 min-h-24">
          {Array.from({ length: itemCount }, (_, i) => (
            <div key={i} className="rounded-lg border border-gold/40 bg-surface p-3 text-center font-mono text-xs text-gold">Item {i + 1}</div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {isGrid ? (
            <>
              <label className="text-xs text-muted">Columns ({cols})<input type="range" min={1} max={6} value={cols} onChange={e => setCols(Number(e.target.value))} className="mt-1 w-full" /></label>
              <label className="text-xs text-muted">Rows ({rows})<input type="range" min={1} max={5} value={rows} onChange={e => setRows(Number(e.target.value))} className="mt-1 w-full" /></label>
            </>
          ) : (
            <>
              <label className="text-xs text-muted">Justify Content
                <select value={justify} onChange={e => setJustify(e.target.value)} className="mt-1 w-full rounded border hairline-border bg-elevated px-2 py-1 text-xs text-ivory">
                  {['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'].map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </label>
              <label className="text-xs text-muted">Align Items
                <select value={align} onChange={e => setAlign(e.target.value)} className="mt-1 w-full rounded border hairline-border bg-elevated px-2 py-1 text-xs text-ivory">
                  {['stretch', 'flex-start', 'center', 'flex-end', 'baseline'].map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </label>
            </>
          )}
          <label className="text-xs text-muted">Gap ({gap}px)<input type="range" min={4} max={40} value={gap} onChange={e => setGap(Number(e.target.value))} className="mt-1 w-full" /></label>
          <label className="text-xs text-muted">Items ({itemCount})<input type="range" min={1} max={12} value={itemCount} onChange={e => setItemCount(Number(e.target.value))} className="mt-1 w-full" /></label>
        </div>
        <div className="rounded-xl border hairline-border bg-canvas p-4 space-y-2">
          <pre className="font-mono text-xs text-ivory">{css}</pre>
          <button type="button"
            onClick={async () => { await navigator.clipboard.writeText(css); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
            className="inline-flex items-center gap-1.5 rounded-md border hairline-border bg-surface px-3 py-1.5 text-xs text-ivory hover:border-gold">
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-gold" />} {copied ? 'Copied' : 'Copy CSS'}
          </button>
        </div>
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════
     GLASSMORPHISM / LOADING / CSS ANIMATION GENERATORS
  ══════════════════════════════════════════════════════════ */
  if (s.includes('glass') || s.includes('loading') || s.includes('skeleton') || s.includes('animation') ||
    s.includes('shadow') || s.includes('gradient') || s.includes('hover') || s.includes('bezier') ||
    s.includes('focus-ring') || s.includes('wave') || s.includes('keyframe') || s.includes('pulse') || s.includes('button')) {
    const [radius, setRadius] = React.useState(16);
    const [blur, setBlur] = React.useState(12);
    const [opacity, setOpacity] = React.useState(0.72);
    const [color, setColor] = React.useState('#D9B76E');
    const [copied, setCopied] = React.useState(false);

    let previewStyle: React.CSSProperties = {};
    let cssCode = '';

    if (s.includes('glass')) {
      previewStyle = { borderRadius: `${radius}px`, backdropFilter: `blur(${blur}px)`, background: `rgba(24,26,34,${opacity})`, border: '1px solid rgba(217,183,110,0.3)' };
      cssCode = `backdrop-filter: blur(${blur}px);\nbackground: rgba(24, 26, 34, ${opacity});\nborder: 1px solid rgba(217, 183, 110, 0.3);\nborder-radius: ${radius}px;`;
    } else if (s.includes('shadow')) {
      previewStyle = { borderRadius: `${radius}px`, boxShadow: `0 ${Math.round(blur / 2)}px ${blur * 2}px ${color}44` };
      cssCode = `box-shadow: 0 ${Math.round(blur / 2)}px ${blur * 2}px ${color}44;\nborder-radius: ${radius}px;`;
    } else if (s.includes('gradient')) {
      previewStyle = { borderRadius: `${radius}px`, background: `linear-gradient(135deg, #101116 0%, #30313B 50%, ${color} 100%)` };
      cssCode = `background: linear-gradient(135deg, #101116 0%, #30313B 50%, ${color} 100%);\nborder-radius: ${radius}px;`;
    } else if (s.includes('hover') || s.includes('card')) {
      previewStyle = { borderRadius: `${radius}px`, transition: 'transform 0.2s, box-shadow 0.2s' };
      cssCode = `.card:hover {\n  transform: translateY(-${Math.round(blur / 3)}px);\n  box-shadow: 0 ${blur}px ${blur * 2}px rgba(0,0,0,0.3);\n}\n.card {\n  border-radius: ${radius}px;\n  transition: transform 0.2s, box-shadow 0.2s;\n}`;
    } else if (s.includes('pulse') || s.includes('keyframe')) {
      cssCode = `@keyframes pulse {\n  0%, 100% { opacity: 1; transform: scale(1); }\n  50% { opacity: 0.6; transform: scale(0.98); }\n}\n.pulse {\n  animation: pulse ${(blur / 5 + 1).toFixed(1)}s ease-in-out infinite;\n  border-radius: ${radius}px;\n}`;
      previewStyle = { borderRadius: `${radius}px`, animation: `pulse ${(blur / 5 + 1).toFixed(1)}s ease-in-out infinite` };
    } else {
      cssCode = `border-radius: ${radius}px;\nbackdrop-filter: blur(${blur}px);\nbackground: rgba(24, 26, 34, 0.75);\nborder: 1px solid rgba(255,255,255,0.1);\nopacity: ${opacity};`;
      previewStyle = { borderRadius: `${radius}px`, backdropFilter: `blur(${blur}px)`, opacity };
    }

    return (
      <div className="space-y-5">
        <div className="flex h-44 items-center justify-center rounded-2xl border hairline-border bg-gradient-to-br from-surface to-canvas p-6">
          <div style={previewStyle} className="flex h-24 w-56 items-center justify-center border border-gold/40 bg-surface text-sm font-semibold text-gold">
            Live Preview
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <label className="text-xs text-muted">Border Radius ({radius}px)<input type="range" min={0} max={48} value={radius} onChange={e => setRadius(Number(e.target.value))} className="mt-1 w-full" /></label>
          <label className="text-xs text-muted">Blur / Spread ({blur}px)<input type="range" min={0} max={40} value={blur} onChange={e => setBlur(Number(e.target.value))} className="mt-1 w-full" /></label>
          <label className="text-xs text-muted">Opacity ({opacity})<input type="range" min={0.1} max={1} step={0.05} value={opacity} onChange={e => setOpacity(Number(e.target.value))} className="mt-1 w-full" /></label>
          <label className="text-xs text-muted">Accent Color<input type="color" value={color} onChange={e => setColor(e.target.value)} className="mt-1 h-8 w-full cursor-pointer rounded border hairline-border bg-elevated" /></label>
        </div>
        <div className="rounded-xl border hairline-border bg-canvas p-4 space-y-2">
          <pre className="font-mono text-xs text-ivory whitespace-pre-wrap">{cssCode}</pre>
          <button type="button"
            onClick={async () => { await navigator.clipboard.writeText(cssCode); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
            className="inline-flex items-center gap-1.5 rounded-md border hairline-border bg-surface px-3 py-1.5 text-xs text-ivory hover:border-gold">
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-gold" />} {copied ? 'Copied' : 'Copy CSS'}
          </button>
        </div>
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════
     COIN FLIP / DICE ROLLER / RANDOM NUMBER
  ══════════════════════════════════════════════════════════ */
  if (s.includes('coin') || s.includes('dice') || s.includes('random')) {
    const isCoin = s.includes('coin');
    const isDice = s.includes('dice');
    const [result, setResult] = React.useState<string | null>(null);
    const [min, setMin] = React.useState(1);
    const [max, setMax] = React.useState(100);
    const [sides, setSides] = React.useState(6);
    const [count, setCount] = React.useState(1);
    const [history, setHistory] = React.useState<string[]>([]);

    const roll = () => {
      let r: string;
      if (isCoin) r = Math.random() < 0.5 ? '🪙 Heads' : '🪙 Tails';
      else if (isDice) {
        const rolls = Array.from({ length: count }, () => Math.floor(Math.random() * sides) + 1);
        r = `🎲 ${rolls.join(' + ')}${count > 1 ? ` = ${rolls.reduce((a, b) => a + b, 0)}` : ''}`;
      } else {
        r = `🎯 ${Math.floor(Math.random() * (max - min + 1)) + min}`;
      }
      setResult(r);
      setHistory(prev => [r, ...prev.slice(0, 9)]);
    };

    return (
      <div className="space-y-5">
        {!isCoin && !isDice && (
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs text-muted">Min<input type="number" value={min} onChange={e => setMin(Number(e.target.value))} className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" /></label>
            <label className="text-xs text-muted">Max<input type="number" value={max} onChange={e => setMax(Number(e.target.value))} className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" /></label>
          </div>
        )}
        {isDice && (
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs text-muted">Dice Sides (d{sides})<input type="number" min={2} max={100} value={sides} onChange={e => setSides(Number(e.target.value))} className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" /></label>
            <label className="text-xs text-muted">Number of Dice<input type="number" min={1} max={10} value={count} onChange={e => setCount(Number(e.target.value))} className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" /></label>
          </div>
        )}
        <button type="button" onClick={roll}
          className="w-full h-14 rounded-2xl bg-gold text-base font-bold text-gold-ink hover:bg-gold-hover transition-colors">
          {isCoin ? 'Flip Coin' : isDice ? `Roll ${count}d${sides}` : 'Generate Number'}
        </button>
        {result && (
          <div className="rounded-2xl border border-gold/40 bg-canvas p-6 text-center font-heading text-3xl font-extrabold text-gold">
            {result}
          </div>
        )}
        {history.length > 1 && (
          <div className="rounded-xl border hairline-border bg-canvas/60 p-3">
            <p className="text-xs text-muted mb-2">Last {history.length} results</p>
            <div className="flex flex-wrap gap-1.5">
              {history.slice(1).map((h, i) => <span key={i} className="rounded bg-surface px-2 py-0.5 font-mono text-xs text-ivory">{h}</span>)}
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════
     NAME PICKER / GROUP GENERATOR / RANDOM PICKER
  ══════════════════════════════════════════════════════════ */
  if (s.includes('name-picker') || s.includes('group') || s.includes('picker')) {
    const [itemsInput, setItemsInput] = React.useState('Aarav\nMeera\nRohan\nDiya\nKabir\nArjun\nSara\nVijay');
    const [groupSize, setGroupSize] = React.useState(2);
    const [result, setResult] = React.useState<string>('');

    const pick = () => {
      const list = itemsInput.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
      if (list.length === 0) return setResult('Enter names or items above.');
      if (s.includes('group')) {
        const shuffled = [...list].sort(() => Math.random() - 0.5);
        const groups: string[][] = [];
        for (let i = 0; i < shuffled.length; i += groupSize) groups.push(shuffled.slice(i, i + groupSize));
        setResult(groups.map((g, i) => `Group ${i + 1}: ${g.join(', ')}`).join('\n'));
      } else {
        setResult(`Selected: ${list[Math.floor(Math.random() * list.length)]!}`);
      }
    };

    return (
      <div className="space-y-4">
        <label className="block text-xs text-muted">Names / Items (one per line)
          <textarea rows={6} value={itemsInput} onChange={e => setItemsInput(e.target.value)}
            className="mt-1 w-full rounded-xl border hairline-border bg-elevated p-3 font-mono text-sm text-ivory" />
        </label>
        {s.includes('group') && (
          <label className="text-xs text-muted">Group Size
            <input type="number" min={2} max={20} value={groupSize} onChange={e => setGroupSize(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" />
          </label>
        )}
        <button type="button" onClick={pick}
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-gold px-5 text-sm font-semibold text-gold-ink hover:bg-gold-hover">
          <Zap className="h-4 w-4" /> {s.includes('group') ? 'Generate Groups' : 'Pick Randomly'}
        </button>
        {result && (
          <div className="space-y-2">
            <pre className="rounded-xl border border-gold/40 bg-canvas p-4 font-mono text-sm text-gold whitespace-pre-wrap">{result}</pre>
            <CopyBtn text={result} />
          </div>
        )}
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════
     TASBEEH / COUNTER
  ══════════════════════════════════════════════════════════ */
  if (s.includes('tasbeeh') || s.includes('counter')) {
    const [count, setCount] = React.useState(0);
    const [target, setTarget] = React.useState(33);
    const [log, setLog] = React.useState<{ label: string; count: number }[]>([]);
    const [label, setLabel] = React.useState('SubhanAllah');

    const increment = () => {
      setCount(prev => {
        const next = prev + 1;
        if (next >= target) {
          setLog(l => [{ label, count: next }, ...l.slice(0, 4)]);
          return 0;
        }
        return next;
      });
    };

    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs text-muted">Label (phrase to count)
            <input type="text" value={label} onChange={e => setLabel(e.target.value)}
              className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" />
          </label>
          <label className="text-xs text-muted">Target Count
            <input type="number" min={1} value={target} onChange={e => setTarget(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" />
          </label>
        </div>
        <div className="rounded-2xl border hairline-border bg-canvas py-10 text-center space-y-2">
          <div className="font-mono text-7xl font-extrabold text-gold">{count}</div>
          <div className="text-xs text-muted">of {target} · {label}</div>
          <div className="h-2 mx-6 rounded-full bg-surface overflow-hidden">
            <div className="h-full bg-gold transition-all" style={{ width: `${(count / target) * 100}%` }} />
          </div>
        </div>
        <div className="flex gap-3 justify-center">
          <button type="button" onClick={increment}
            className="h-20 w-20 rounded-full bg-gold text-xl font-bold text-gold-ink hover:bg-gold-hover active:scale-95 transition-all shadow-lg">
            +1
          </button>
          <button type="button" onClick={() => setCount(0)}
            className="h-20 w-20 rounded-full border hairline-border bg-elevated text-sm text-ivory hover:border-gold">
            Reset
          </button>
        </div>
        {log.length > 0 && (
          <div className="rounded-xl border hairline-border bg-canvas p-3 space-y-1">
            <p className="text-xs text-muted">Completed rounds</p>
            {log.map((l, i) => <div key={i} className="text-xs text-ivory">{l.label} × {l.count}</div>)}
          </div>
        )}
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════
     MIC TEST
  ══════════════════════════════════════════════════════════ */
  if (s.includes('mic-test')) {
    const [level, setLevel] = React.useState(0);
    const [active, setActive] = React.useState(false);
    const rafRef = React.useRef<number>(0);
    const analyserRef = React.useRef<AnalyserNode | null>(null);

    const startTest = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const ctx = new AudioContext();
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        analyserRef.current = analyser;
        setActive(true);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(data);
          const avg = data.reduce((a, b) => a + b, 0) / data.length;
          setLevel(avg / 128);
          rafRef.current = requestAnimationFrame(tick);
        };
        tick();
      } catch (e) {
        alert(`Mic access error: ${(e as Error).message}`);
      }
    };

    React.useEffect(() => () => { cancelAnimationFrame(rafRef.current); }, []);

    return (
      <div className="space-y-5">
        <p className="text-xs text-muted">Click <strong className="text-ivory">Start Mic Test</strong> to check if your microphone is working. The level bar shows real-time audio input.</p>
        {!active
          ? <button type="button" onClick={() => void startTest()} className="inline-flex h-11 items-center gap-2 rounded-lg bg-gold px-5 text-sm font-semibold text-gold-ink"><Mic className="h-4 w-4" /> Start Mic Test</button>
          : <p className="text-xs text-emerald-400 flex items-center gap-1.5"><Check className="h-3.5 w-3.5" /> Mic active — speak to see the level bar move</p>
        }
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted"><span>Input Level</span><span>{(level * 100).toFixed(0)}%</span></div>
          <div className="h-6 rounded-full bg-surface overflow-hidden border hairline-border">
            <div className="h-full rounded-full bg-gradient-to-r from-gold to-emerald-400 transition-all duration-100" style={{ width: `${Math.min(100, level * 100)}%` }} />
          </div>
        </div>
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════
     WEBCAM TEST
  ══════════════════════════════════════════════════════════ */
  if (s.includes('webcam')) {
    const videoRef = React.useRef<HTMLVideoElement>(null);
    const [active, setActive] = React.useState(false);

    const start = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) { videoRef.current.srcObject = stream; videoRef.current.play(); }
        setActive(true);
      } catch (e) { alert(`Camera error: ${(e as Error).message}`); }
    };

    return (
      <div className="space-y-4">
        <p className="text-xs text-muted">Test your webcam. No video is recorded or uploaded.</p>
        {!active
          ? <button type="button" onClick={() => void start()} className="inline-flex h-11 items-center gap-2 rounded-lg bg-gold px-5 text-sm font-semibold text-gold-ink"><Camera className="h-4 w-4" /> Start Webcam Test</button>
          : <p className="text-xs text-emerald-400 flex items-center gap-1.5"><Check className="h-3.5 w-3.5" /> Webcam active</p>
        }
        <video ref={videoRef} muted autoPlay playsInline className={`w-full max-h-72 rounded-2xl border hairline-border bg-canvas ${!active ? 'hidden' : ''}`} />
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════
     DECISION MATRIX / WEIGHTED DECISION
  ══════════════════════════════════════════════════════════ */
  if (s.includes('decision') || s.includes('matrix') || s.includes('eisenhower')) {
    const [options, setOptions] = React.useState([
      { name: 'Option A', importance: 8, feasibility: 7, cost: 5 },
      { name: 'Option B', importance: 6, feasibility: 9, cost: 8 },
      { name: 'Option C', importance: 9, feasibility: 5, cost: 3 },
    ]);

    const scored = options.map(o => ({ ...o, score: (o.importance * 0.4 + o.feasibility * 0.35 + o.cost * 0.25) }))
      .sort((a, b) => b.score - a.score);

    return (
      <div className="space-y-4">
        <p className="text-xs text-muted">Rate each option on three weighted criteria (1-10). Score = Importance (40%) + Feasibility (35%) + Cost Savings (25%).</p>
        {options.map((opt, i) => (
          <div key={i} className="rounded-xl border hairline-border bg-canvas p-4 space-y-3">
            <input type="text" value={opt.name} onChange={e => setOptions(o => o.map((x, j) => j === i ? { ...x, name: e.target.value } : x))}
              className="w-full rounded border hairline-border bg-elevated px-2 py-1 text-sm font-semibold text-ivory" />
            <div className="grid grid-cols-3 gap-3 text-xs text-muted">
              <label>Importance ({opt.importance})<input type="range" min={1} max={10} value={opt.importance} onChange={e => setOptions(o => o.map((x, j) => j === i ? { ...x, importance: Number(e.target.value) } : x))} className="mt-1 w-full" /></label>
              <label>Feasibility ({opt.feasibility})<input type="range" min={1} max={10} value={opt.feasibility} onChange={e => setOptions(o => o.map((x, j) => j === i ? { ...x, feasibility: Number(e.target.value) } : x))} className="mt-1 w-full" /></label>
              <label>Cost Savings ({opt.cost})<input type="range" min={1} max={10} value={opt.cost} onChange={e => setOptions(o => o.map((x, j) => j === i ? { ...x, cost: Number(e.target.value) } : x))} className="mt-1 w-full" /></label>
            </div>
          </div>
        ))}
        <div className="rounded-xl border border-gold/30 bg-canvas p-4 space-y-2">
          <p className="text-xs font-semibold text-gold">Ranked Results</p>
          {scored.map((o, i) => (
            <div key={o.name} className="flex items-center justify-between rounded-lg bg-surface px-3 py-2 text-xs text-ivory">
              <span className="flex items-center gap-2"><Trophy className={`h-3.5 w-3.5 ${i === 0 ? 'text-gold' : 'text-muted'}`} />{o.name}</span>
              <span className="font-mono text-gold">{o.score.toFixed(2)}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════
     STANDUP / BUG REPORT / MEETING AGENDA FORMATTERS
  ══════════════════════════════════════════════════════════ */
  if (s.includes('standup') || s.includes('bug-report') || s.includes('meeting') || s.includes('retro')) {
    const isBug = s.includes('bug');
    const isMeeting = s.includes('meeting');
    const [fields, setFields] = React.useState<Record<string, string>>(
      isBug
        ? { title: '', steps: '', expected: '', actual: '', env: 'Chrome 130, Windows 11', severity: 'Medium' }
        : isMeeting
          ? { agenda: '', attendees: '', duration: '30', date: new Date().toISOString().split('T')[0]! }
          : { yesterday: '', today: '', blockers: '', team: '' }
    );
    const [output, setOutput] = React.useState('');

    const generate = () => {
      let out = '';
      if (isBug) {
        const f = fields as typeof fields & { title: string; steps: string; expected: string; actual: string; env: string; severity: string };
        out = `## 🐛 Bug Report\n**Title:** ${f.title || 'Untitled'}\n**Severity:** ${f.severity}\n\n**Steps to Reproduce:**\n${f.steps || '1. …'}\n\n**Expected:** ${f.expected || '…'}\n**Actual:** ${f.actual || '…'}\n\n**Environment:** ${f.env}`;
      } else if (isMeeting) {
        const f = fields as typeof fields & { agenda: string; attendees: string; duration: string; date: string };
        out = `## 📅 Meeting Agenda — ${f.date}\n**Duration:** ${f.duration} minutes\n**Attendees:** ${f.attendees || 'TBD'}\n\n**Agenda Items:**\n${(f.agenda || '1. Opening\n2. Discussion\n3. Action Items').split('\n').map(l => l).join('\n')}\n\n---\nGenerated by 900 Tools · AnantGrow`;
      } else {
        const f = fields as typeof fields & { yesterday: string; today: string; blockers: string; team: string };
        out = `## 📋 Daily Standup — ${new Date().toLocaleDateString()}\n${f.team ? `**Team:** ${f.team}\n` : ''}\n**Yesterday:** ${f.yesterday || '…'}\n**Today:** ${f.today || '…'}\n**Blockers:** ${f.blockers || 'None'}\n\n---\nGenerated by 900 Tools`;
      }
      setOutput(out);
    };

    return (
      <div className="space-y-4">
        {isBug ? (
          <>
            {(['title', 'steps', 'expected', 'actual', 'env'] as const).map(key => (
              <label key={key} className="block text-xs text-muted capitalize">{key.replace(/([A-Z])/g, ' $1')}
                <input type="text" value={(fields as Record<string, string>)[key] ?? ''}
                  onChange={e => setFields(f => ({ ...f, [key]: e.target.value }))}
                  className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" />
              </label>
            ))}
          </>
        ) : isMeeting ? (
          <>
            <label className="block text-xs text-muted">Attendees<input type="text" value={(fields as Record<string, string>).attendees ?? ''} onChange={e => setFields(f => ({ ...f, attendees: e.target.value }))} className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" /></label>
            <label className="block text-xs text-muted">Duration (minutes)<input type="number" value={(fields as Record<string, string>).duration ?? '30'} onChange={e => setFields(f => ({ ...f, duration: e.target.value }))} className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" /></label>
            <label className="block text-xs text-muted">Agenda Items<textarea rows={4} value={(fields as Record<string, string>).agenda ?? ''} onChange={e => setFields(f => ({ ...f, agenda: e.target.value }))} placeholder="1. Opening&#10;2. Discussion&#10;3. Action Items" className="mt-1 w-full rounded-xl border hairline-border bg-elevated p-3 text-sm text-ivory" /></label>
          </>
        ) : (
          <>
            {(['yesterday', 'today', 'blockers', 'team'] as const).map(key => (
              <label key={key} className="block text-xs text-muted capitalize">{key}
                <input type="text" value={(fields as Record<string, string>)[key] ?? ''}
                  onChange={e => setFields(f => ({ ...f, [key]: e.target.value }))}
                  placeholder={key === 'blockers' ? 'None' : `What you ${key}…`}
                  className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" />
              </label>
            ))}
          </>
        )}
        <button type="button" onClick={generate}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-gold px-4 text-sm font-semibold text-gold-ink hover:bg-gold-hover">
          <Zap className="h-3.5 w-3.5" /> Generate
        </button>
        {output && (
          <div className="space-y-2">
            <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-xl border hairline-border bg-canvas p-4 font-mono text-xs text-ivory">{output}</pre>
            <CopyBtn text={output} />
          </div>
        )}
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════
     PASSWORD MANAGER (LOCAL ONLY)
  ══════════════════════════════════════════════════════════ */
  if (s.includes('password-manager')) {
    const [entries, setEntries] = React.useState<Array<{ site: string; user: string; pass: string }>>([]);
    const [form, setForm] = React.useState({ site: '', user: '', pass: '' });
    const [revealed, setRevealed] = React.useState<number | null>(null);

    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/8 px-4 py-3 text-xs text-amber-300">
          ⚠️ Entries stored in browser memory only — not saved to disk or any server. For demonstration purposes.
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {(['site', 'user', 'pass'] as const).map(k => (
            <input key={k} type={k === 'pass' ? 'password' : 'text'} placeholder={k === 'site' ? 'Site/App' : k === 'user' ? 'Username' : 'Password'}
              value={form[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}
              className="rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" />
          ))}
        </div>
        <button type="button" onClick={() => { if (form.site && form.user) { setEntries(e => [...e, form]); setForm({ site: '', user: '', pass: '' }); } }}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gold px-3 text-xs font-semibold text-gold-ink">
          <Plus className="h-3.5 w-3.5" /> Add Entry
        </button>
        {entries.map((e, i) => (
          <div key={i} className="flex items-center justify-between gap-2 rounded-xl border hairline-border bg-canvas px-4 py-3 text-sm text-ivory">
            <div className="space-y-0.5">
              <div className="font-semibold text-gold">{e.site}</div>
              <div className="text-xs text-muted">{e.user} · {revealed === i ? e.pass : '••••••••'}</div>
            </div>
            <div className="flex gap-1.5 shrink-0">
              <button type="button" onClick={() => setRevealed(revealed === i ? null : i)} className="text-xs text-muted hover:text-gold">{revealed === i ? 'Hide' : 'Show'}</button>
              <CopyBtn text={e.pass} />
              <button type="button" onClick={() => setEntries(prev => prev.filter((_, j) => j !== i))} className="text-muted hover:text-red-400"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
        {entries.length === 0 && <p className="text-xs text-muted italic">No entries yet. Add one above.</p>}
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════
     TIMETABLE / SCHEDULE BUILDER
  ══════════════════════════════════════════════════════════ */
  if (s.includes('timetable') || s.includes('schedule')) {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const [slots, setSlots] = React.useState<Record<string, Record<string, string>>>({});
    const hours = ['9AM', '10AM', '11AM', '12PM', '1PM', '2PM', '3PM', '4PM', '5PM'];

    return (
      <div className="space-y-4 overflow-x-auto">
        <table className="min-w-full border-collapse text-xs">
          <thead>
            <tr>
              <th className="p-2 text-left text-muted">Time</th>
              {days.map(d => <th key={d} className="p-2 text-center text-gold font-semibold">{d}</th>)}
            </tr>
          </thead>
          <tbody>
            {hours.map(h => (
              <tr key={h}>
                <td className="p-2 text-muted font-mono">{h}</td>
                {days.map(d => (
                  <td key={d} className="p-1">
                    <input type="text" placeholder="…"
                      value={slots[h]?.[d] ?? ''}
                      onChange={e => setSlots(s => ({ ...s, [h]: { ...s[h], [d]: e.target.value } }))}
                      className="w-full rounded border hairline-border bg-elevated px-1 py-0.5 text-[11px] text-ivory focus:border-gold" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-xs text-muted">Fill in your timetable. Data stored in page memory only.</p>
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════
     CHART MAKER (simple bar chart)
  ══════════════════════════════════════════════════════════ */
  if (s.includes('chart')) {
    const [data, setData] = React.useState('Monday: 5\nTuesday: 8\nWednesday: 3\nThursday: 10\nFriday: 7');
    const parsed = data.split(/\r?\n/).map(l => { const [k, v] = l.split(':'); return { label: k?.trim() ?? '', value: Number(v?.trim() ?? 0) || 0 }; }).filter(d => d.label);
    const maxVal = Math.max(...parsed.map(d => d.value), 1);

    return (
      <div className="space-y-4">
        <label className="block text-xs text-muted">Data (Label: Value, one per line)
          <textarea rows={6} value={data} onChange={e => setData(e.target.value)}
            className="mt-1 w-full rounded-xl border hairline-border bg-elevated p-3 font-mono text-sm text-ivory" />
        </label>
        <div className="rounded-xl border hairline-border bg-canvas p-4">
          <div className="flex items-end gap-3 h-40">
            {parsed.map((d, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-xs font-mono text-gold">{d.value}</span>
                <div className="w-full rounded-t-md bg-gold/80 hover:bg-gold transition-all" style={{ height: `${(d.value / maxVal) * 120}px` }} />
                <span className="text-[10px] text-muted truncate w-full text-center">{d.label}</span>
              </div>
            ))}
          </div>
        </div>
        <BarChart2 className="h-4 w-4 text-muted" />
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════
     NAME PRONUNCIATION (Web Speech API)
  ══════════════════════════════════════════════════════════ */
  if (s.includes('pronunciation')) {
    const [word, setWord] = React.useState('AnantGrow');
    const [rate, setRate] = React.useState(0.9);
    const speak = () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(word);
        u.rate = rate;
        window.speechSynthesis.speak(u);
      }
    };
    return (
      <div className="space-y-4">
        <label className="block text-xs text-muted">Name or Phrase to Pronounce
          <input type="text" value={word} onChange={e => setWord(e.target.value)}
            className="mt-1 w-full rounded-xl border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" />
        </label>
        <div className="flex items-center gap-3">
          <button type="button" onClick={speak} className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-gold-ink">
            <Play className="h-4 w-4" /> Pronounce Now
          </button>
          <label className="text-xs text-muted flex items-center gap-2">Speed {rate}x
            <input type="range" min={0.5} max={1.5} step={0.1} value={rate} onChange={e => setRate(Number(e.target.value))} />
          </label>
        </div>
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════
     TAILWIND COLOR SCALE / HIERARCHY / UI ANIMATION GENERATORS
  ══════════════════════════════════════════════════════════ */
  if (s.includes('tailwind-color') || s.includes('hierarchy') || s.includes('fireworks') || s.includes('slider') || s.includes('pet-') || s.includes('vibe-')) {
    const [title, setTitle] = React.useState(s.includes('tailwind') ? '#D9B76E' : s.includes('hierarchy') ? 'CEO -> VP Engineering -> Tech Lead -> Developer' : '900 Tools Interactive Card');
    const [sub, setSub] = React.useState(s.includes('pet') ? 'Golden Retriever • Chief Morale Officer' : 'Hover or interact to preview live output');
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block text-xs text-muted">{s.includes('tailwind') ? 'Base Hex Color' : s.includes('hierarchy') ? 'Nodes (use -> for levels)' : 'Title / Primary Label'}
            <input type="text" value={title} onChange={e => setTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" />
          </label>
          <label className="block text-xs text-muted">Subtitle / Config
            <input type="text" value={sub} onChange={e => setSub(e.target.value)}
              className="mt-1 w-full rounded-xl border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" />
          </label>
        </div>
        {s.includes('tailwind') ? (
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {[50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((step, i) => (
              <div key={step} className="rounded-xl border hairline-border bg-surface p-2 text-center">
                <div className="h-10 rounded-lg mb-1" style={{ backgroundColor: title, opacity: 0.15 + i * 0.09 }} />
                <span className="font-mono text-[10px] text-ivory">{step}</span>
              </div>
            ))}
          </div>
        ) : s.includes('hierarchy') ? (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border hairline-border bg-canvas p-4">
            {title.split('->').map((node, i, arr) => (
              <React.Fragment key={i}>
                <span className="rounded-lg border border-gold/40 bg-surface px-3 py-1.5 text-xs font-bold text-ivory">{node.trim()}</span>
                {i < arr.length - 1 && <span className="text-gold">→</span>}
              </React.Fragment>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-gold/40 bg-canvas p-6 text-center transition-all hover:scale-[1.01]">
            <h3 className="text-lg font-bold text-gold">{title}</h3>
            <p className="text-xs text-muted mt-1">{sub}</p>
          </div>
        )}
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════
     DEFAULT FALLBACK — Random Picker, Habit Streak, etc.
  ══════════════════════════════════════════════════════════ */
  const [itemsInput, setItemsInput] = React.useState('Aarav\nMeera\nRohan\nDiya\nKabir');
  const [picked, setPicked] = React.useState<string>('');

  return (
    <div className="space-y-4">
      <label className="block text-xs text-muted">Items / Options (one per line)
        <textarea rows={5} value={itemsInput} onChange={e => setItemsInput(e.target.value)}
          className="mt-1 w-full rounded-xl border hairline-border bg-elevated p-3 font-mono text-sm text-ivory" />
      </label>
      <button type="button" onClick={() => {
        const list = itemsInput.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
        setPicked(list.length ? `✅ Selected: ${list[Math.floor(Math.random() * list.length)]}` : 'Enter items above');
      }} className="rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-gold-ink hover:bg-gold-hover">
        {tool.name ?? 'Pick / Run'}
      </button>
      {picked && <div className="rounded-xl border border-gold/40 bg-canvas p-4 font-heading text-lg font-bold text-gold">{picked}</div>}
    </div>
  );
}
