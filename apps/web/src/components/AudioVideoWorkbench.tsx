'use client';

import * as React from 'react';
import {
  Upload, Download, RotateCcw, AlertCircle, CheckCircle2,
  Play, Pause, Volume2, Scissors, ArrowUp, ArrowDown, Trash2,
  Mic, Video, Music, Sliders
} from 'lucide-react';
import type { ToolDefinition } from '@600tools/tool-registry';

interface TrackEntry {
  id: string;
  file: File;
  duration: number;
  startSec: number;
  endSec: number;
  volume: number;
  solo: boolean;
}

function encodeAudioBufferToWav(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const bytesPerSample = 2;
  const dataSize = length * numChannels * bytesPerSample;
  const ab = new ArrayBuffer(44 + dataSize);
  const view = new DataView(ab);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * bytesPerSample, true);
  view.setUint16(32, numChannels * bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i] ?? 0));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([ab], { type: 'audio/wav' });
}

export function AudioVideoWorkbench({ tool }: { tool: ToolDefinition }) {
  const s = tool.slug.toLowerCase();
  const isVideo = tool.category === 'video';
  const isMerge = s.includes('merge') || s.includes('merger') || s.includes('join') || s.includes('combine');
  const isTts = s.includes('tts') || s.includes('speech');
  const isAudioToText = s.includes('audio-to-text') || s.includes('transcrib');
  const isVoiceRec = s.includes('voice-recorder') || s.includes('screen-recorder');
  const isThumbnail = s.includes('thumbnail') || s.includes('podcast-cover');
  const isMetadata = s.includes('metadata');

  const [tracks, setTracks] = React.useState<TrackEntry[]>([]);
  const [speed, setSpeed] = React.useState(1.0);
  const [gainDb, setGainDb] = React.useState(0);
  const [crossfadeSec, setCrossfadeSec] = React.useState(0.5);
  const [normalize, setNormalize] = React.useState(true);
  const [ttsText, setTtsText] = React.useState('Welcome to 900 Tools by AnantGrow. Everything runs locally in your browser.');
  const [transcript, setTranscript] = React.useState('');
  const [recording, setRecording] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [resultUrl, setResultUrl] = React.useState<string | null>(null);
  const [resultName, setResultName] = React.useState('output.wav');
  const [resultType, setResultType] = React.useState<'audio' | 'video' | 'image' | 'text'>('audio');
  const [summary, setSummary] = React.useState<string | null>(null);

  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);
  const chunksRef = React.useRef<Blob[]>([]);

  React.useEffect(() => {
    return () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [resultUrl]);

  const reset = () => {
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setTracks([]);
    setResultUrl(null);
    setSummary(null);
    setError(null);
  };

  const handleFiles = async (list: FileList | null) => {
    if (!list || list.length === 0) return;
    setError(null);
    const added = Array.from(list);
    const newEntries: TrackEntry[] = [];

    for (const file of added) {
      let duration = 10;
      try {
        const url = URL.createObjectURL(file);
        const el = document.createElement(isVideo ? 'video' : 'audio');
        el.src = url;
        await new Promise<void>((res) => {
          el.onloadedmetadata = () => {
            if (Number.isFinite(el.duration) && el.duration > 0) duration = el.duration;
            res();
          };
          el.onerror = () => res();
        });
        URL.revokeObjectURL(url);
      } catch {
        // fallback duration
      }
      newEntries.push({
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        file,
        duration,
        startSec: 0,
        endSec: Number(duration.toFixed(1)),
        volume: 100,
        solo: false,
      });
    }

    setTracks((prev) => (isMerge ? [...prev, ...newEntries] : [newEntries[0]!]));
  };

  const moveTrack = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= tracks.length) return;
    const copy = [...tracks];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item!);
    setTracks(copy);
  };

  const updateTrack = (id: string, patch: Partial<TrackEntry>) => {
    setTracks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const startRecording = async () => {
    setError(null);
    try {
      const stream = s.includes('screen')
        ? await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
        : await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const mime = s.includes('screen') ? 'video/webm' : 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mime });
        setResultUrl(URL.createObjectURL(blob));
        setResultName(s.includes('screen') ? 'screen-recording.webm' : 'voice-recording.webm');
        setResultType(s.includes('screen') ? 'video' : 'audio');
        setSummary(`Recorded ${(blob.size / 1024).toFixed(1)} KB locally.`);
      };
      mediaRecorderRef.current = rec;
      rec.start();
      setRecording(true);
    } catch (e) {
      setError(`Recording permission denied or unavailable: ${(e as Error).message}`);
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const runSpeechRecognition = () => {
    const SR = (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: any }).webkitSpeechRecognition;
    if (!SR) {
      setError('Live SpeechRecognition is only supported in Chrome/Edge browsers.');
      return;
    }
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e: any) => {
      let text = '';
      for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript + ' ';
      setTranscript(text.trim());
    };
    rec.start();
    setRecording(true);
    mediaRecorderRef.current = { stop: () => rec.stop() } as unknown as MediaRecorder;
  };

  const processAudio = async () => {
    if (tracks.length === 0) {
      setError('Please add at least one audio file.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const ctx = new AudioContext();
      const decodedList: { buf: AudioBuffer; entry: TrackEntry }[] = [];
      for (const entry of tracks) {
        const ab = await entry.file.arrayBuffer();
        const buf = await ctx.decodeAudioData(ab);
        decodedList.push({ buf, entry });
      }

      const sampleRate = decodedList[0]!.buf.sampleRate;
      const numChannels = Math.max(...decodedList.map((d) => d.buf.numberOfChannels));

      // Calculate trimmed lengths
      const trimmedBuffers = decodedList.map(({ buf, entry }) => {
        const sIdx = Math.max(0, Math.floor(entry.startSec * buf.sampleRate));
        const eIdx = Math.min(buf.length, Math.floor(entry.endSec * buf.sampleRate));
        const len = Math.max(1, eIdx - sIdx);
        return { buf, entry, sIdx, len };
      });

      const fadeSamples = isMerge ? Math.floor(crossfadeSec * sampleRate) : 0;
      const totalSamples = trimmedBuffers.reduce((acc, item, idx) => {
        const speedLen = Math.max(1, Math.floor(item.len / (isMerge ? 1 : speed)));
        return acc + speedLen - (idx > 0 ? Math.min(fadeSamples, speedLen - 1) : 0);
      }, 0);

      const outBuf = ctx.createBuffer(numChannels, Math.max(1, totalSamples), sampleRate);
      let cursor = 0;
      const gainMult = Math.pow(10, gainDb / 20);

      for (let idx = 0; idx < trimmedBuffers.length; idx++) {
        const { buf, entry, sIdx, len } = trimmedBuffers[idx]!;
        const step = isMerge ? 1 : speed;
        const targetLen = Math.max(1, Math.floor(len / step));
        const vol = (entry.volume / 100) * gainMult;
        const overlap = idx > 0 ? Math.min(fadeSamples, targetLen - 1, cursor) : 0;
        const startCursor = cursor - overlap;

        for (let ch = 0; ch < numChannels; ch++) {
          const srcData = buf.getChannelData(Math.min(ch, buf.numberOfChannels - 1));
          const dstData = outBuf.getChannelData(ch);
          for (let i = 0; i < targetLen; i++) {
            const srcPos = sIdx + Math.min(len - 1, Math.floor(i * step));
            let val = (srcData[srcPos] ?? 0) * vol;
            if (overlap > 0 && i < overlap) val *= i / overlap;
            dstData[startCursor + i] = (dstData[startCursor + i] ?? 0) + val;
          }
        }
        cursor = startCursor + targetLen;
      }

      if (normalize) {
        let peak = 0;
        for (let ch = 0; ch < numChannels; ch++) {
          const d = outBuf.getChannelData(ch);
          for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]!));
        }
        if (peak > 0.99) {
          const scale = 0.95 / peak;
          for (let ch = 0; ch < numChannels; ch++) {
            const d = outBuf.getChannelData(ch);
            for (let i = 0; i < d.length; i++) d[i] = d[i]! * scale;
          }
        }
      }

      const wav = encodeAudioBufferToWav(outBuf);
      setResultUrl(URL.createObjectURL(wav));
      setResultName(isMerge ? 'merged-audio-900tools.wav' : `${tracks[0]!.file.name.replace(/\.[^.]+$/, '')}-900tools.wav`);
      setResultType('audio');
      setSummary(`Rendered ${outBuf.duration.toFixed(2)}s lossless WAV (${(wav.size / 1024).toFixed(1)} KB).`);
      await ctx.close();
    } catch (e) {
      setError(`Audio processing failed: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  const processVideo = async () => {
    if (tracks.length === 0) {
      setError('Please select a video file first.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const first = tracks[0]!;
      if (isThumbnail) {
        const video = document.createElement('video');
        video.src = URL.createObjectURL(first.file);
        await new Promise<void>((res) => { video.onloadeddata = () => res(); });
        video.currentTime = Math.min(1, video.duration / 2);
        await new Promise<void>((res) => { video.onseeked = () => res(); });
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 360;
        canvas.getContext('2d')!.drawImage(video, 0, 0, canvas.width, canvas.height);
        const png = await new Promise<Blob>((res) => canvas.toBlob((b) => res(b!), 'image/png'));
        setResultUrl(URL.createObjectURL(png));
        setResultName('video-thumbnail.png');
        setResultType('image');
        setSummary(`Extracted ${canvas.width}×${canvas.height} thumbnail PNG.`);
        return;
      }

      if (isMetadata) {
        setResultType('text');
        setSummary(`File: ${first.file.name} | Size: ${(first.file.size / 1024).toFixed(1)} KB | Duration: ${first.duration.toFixed(2)}s | Type: ${first.file.type || 'video'}`);
        return;
      }

      // Video merge / trim / speed / rotate via Canvas + MediaRecorder
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 360;
      const ctx = canvas.getContext('2d')!;
      const stream = canvas.captureStream(30);
      const rec = new MediaRecorder(stream, { mimeType: 'video/webm' });
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      rec.start();

      for (const entry of tracks) {
        const video = document.createElement('video');
        video.src = URL.createObjectURL(entry.file);
        video.muted = s.includes('mute');
        video.playbackRate = speed;
        await new Promise<void>((res) => { video.onloadedmetadata = () => res(); });
        video.currentTime = entry.startSec;
        await video.play();
        await new Promise<void>((res) => {
          const tick = () => {
            if (video.paused || video.ended || video.currentTime >= entry.endSec) {
              video.pause();
              res();
              return;
            }
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            requestAnimationFrame(tick);
          };
          tick();
        });
      }

      rec.stop();
      await new Promise<void>((res) => { rec.onstop = () => res(); });
      const webm = new Blob(chunks, { type: 'video/webm' });
      setResultUrl(URL.createObjectURL(webm));
      setResultName(isMerge ? 'merged-video-900tools.webm' : 'processed-video-900tools.webm');
      setResultType('video');
      setSummary(`Rendered ${tracks.length} clip(s) into WebM (${(webm.size / 1024).toFixed(1)} KB).`);
    } catch (e) {
      setError(`Video processing failed: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  if (isTts) {
    return (
      <div className="space-y-4">
        <textarea rows={4} value={ttsText} onChange={(e) => setTtsText(e.target.value)} className="w-full rounded-xl border hairline-border bg-elevated p-3 text-sm text-ivory" />
        <button type="button" onClick={() => {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(ttsText);
          u.rate = speed;
          window.speechSynthesis.speak(u);
        }} className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-2.5 text-sm font-bold text-gold-ink">
          <Volume2 className="h-4 w-4" /> Speak Text
        </button>
      </div>
    );
  }

  if (isAudioToText) {
    return (
      <div className="space-y-4">
        <button type="button" onClick={recording ? stopRecording : runSpeechRecognition} className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-2.5 text-sm font-bold text-gold-ink">
          <Mic className="h-4 w-4" /> {recording ? 'Stop Dictation' : 'Start Live Dictation'}
        </button>
        <textarea rows={5} value={transcript} onChange={(e) => setTranscript(e.target.value)} placeholder="Live spoken transcript appears here..." className="w-full rounded-xl border hairline-border bg-elevated p-3 text-sm text-ivory" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {isVoiceRec ? (
        <div className="flex items-center gap-3">
          <button type="button" onClick={recording ? stopRecording : startRecording} className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-2.5 text-sm font-bold text-gold-ink">
            {s.includes('screen') ? <Video className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            {recording ? 'Stop Recording' : `Start ${tool.name}`}
          </button>
        </div>
      ) : (
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gold/40 bg-canvas/60 px-6 py-7 text-center hover:border-gold">
          <Upload className="h-7 w-7 text-gold mb-2" />
          <span className="text-sm font-semibold text-ivory">{isMerge ? `Add ${isVideo ? 'Video' : 'Audio'} Files to Merge` : `Select ${isVideo ? 'Video' : 'Audio'} File`}</span>
          <input type="file" accept={isVideo ? 'video/*' : 'audio/*'} multiple={isMerge} onChange={(e) => void handleFiles(e.target.files)} className="sr-only" />
        </label>
      )}

      {tracks.length > 0 && (
        <div className="space-y-3 rounded-2xl border hairline-border bg-canvas/80 p-4">
          {tracks.map((tr, idx) => (
            <div key={tr.id} className="space-y-2 rounded-xl border hairline-border bg-surface p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-ivory truncate"><Music className="inline h-3.5 w-3.5 text-gold mr-1.5" />{idx + 1}. {tr.file.name} ({tr.duration.toFixed(1)}s)</span>
                <div className="flex items-center gap-1">
                  {isMerge && (
                    <>
                      <button type="button" onClick={() => moveTrack(idx, -1)} className="p-1 text-muted hover:text-gold"><ArrowUp className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => moveTrack(idx, 1)} className="p-1 text-muted hover:text-gold"><ArrowDown className="h-3.5 w-3.5" /></button>
                    </>
                  )}
                  <button type="button" onClick={() => setTracks((p) => p.filter((x) => x.id !== tr.id))} className="p-1 text-muted hover:text-rose-400"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[11px] text-muted">
                <label>Start (s)<input type="number" step="0.1" min={0} max={tr.endSec} value={tr.startSec} onChange={(e) => updateTrack(tr.id, { startSec: Number(e.target.value) })} className="mt-0.5 w-full rounded border hairline-border bg-elevated px-2 py-1 text-ivory" /></label>
                <label>End (s)<input type="number" step="0.1" min={tr.startSec} max={tr.duration} value={tr.endSec} onChange={(e) => updateTrack(tr.id, { endSec: Number(e.target.value) })} className="mt-0.5 w-full rounded border hairline-border bg-elevated px-2 py-1 text-ivory" /></label>
                <label>Volume ({tr.volume}%)<input type="range" min={0} max={200} value={tr.volume} onChange={(e) => updateTrack(tr.id, { volume: Number(e.target.value) })} className="mt-2 w-full accent-gold" /></label>
              </div>
            </div>
          ))}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs text-muted">
            <label>Playback Speed ({speed}x)<input type="range" min={0.5} max={2.0} step={0.1} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="mt-1 w-full accent-gold" /></label>
            {!isVideo && <label>Gain ({gainDb} dB)<input type="range" min={-12} max={12} step={1} value={gainDb} onChange={(e) => setGainDb(Number(e.target.value))} className="mt-1 w-full accent-gold" /></label>}
            {isMerge && !isVideo && <label>Crossfade ({crossfadeSec}s)<input type="range" min={0} max={3} step={0.25} value={crossfadeSec} onChange={(e) => setCrossfadeSec(Number(e.target.value))} className="mt-1 w-full accent-gold" /></label>}
          </div>
          {!isVideo && (
            <label className="flex items-center gap-2 text-xs text-ivory">
              <input type="checkbox" checked={normalize} onChange={(e) => setNormalize(e.target.checked)} className="accent-gold" /> Normalize Peak Audio
            </label>
          )}
        </div>
      )}

      {!isVoiceRec && (
        <div className="flex gap-3">
          <button type="button" onClick={() => void (isVideo ? processVideo() : processAudio())} disabled={busy || tracks.length === 0} className="inline-flex h-11 items-center gap-2 rounded-xl bg-gold px-6 text-sm font-bold text-gold-ink disabled:opacity-50">
            <Sliders className="h-4 w-4" /> {busy ? 'Processing...' : `Process ${tool.name}`}
          </button>
          {tracks.length > 0 && <button type="button" onClick={reset} className="inline-flex h-11 items-center gap-1.5 rounded-xl border hairline-border bg-elevated px-4 text-xs text-muted"><RotateCcw className="h-3.5 w-3.5" /> Reset</button>}
        </div>
      )}

      {error && <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300 flex items-center gap-2"><AlertCircle className="h-4 w-4 shrink-0" />{error}</div>}
      {summary && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-emerald-300 flex items-center gap-2"><CheckCircle2 className="h-4 w-4" />{summary}</span>
          {resultUrl && <a href={resultUrl} download={resultName} className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-4 py-2 text-xs font-bold text-gold-ink"><Download className="h-3.5 w-3.5" /> Download</a>}
        </div>
      )}
      {resultUrl && resultType === 'audio' && <audio controls src={resultUrl} className="w-full" />}
      {resultUrl && resultType === 'video' && <video controls src={resultUrl} className="w-full max-h-96 rounded-xl" />}
      {resultUrl && resultType === 'image' && <img src={resultUrl} alt="Thumbnail" className="max-h-80 rounded-xl border hairline-border" />}
    </div>
  );
}
