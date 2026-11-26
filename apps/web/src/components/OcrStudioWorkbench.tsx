'use client';

import * as React from 'react';
import { createWorker } from 'tesseract.js';
import {
  Upload, Copy, Check, Download, RotateCcw, AlertCircle,
  ScanText, Languages, CheckCircle2
} from 'lucide-react';
import type { ToolDefinition } from '@600tools/tool-registry';

const LANGUAGES = [
  { code: 'eng', label: 'English (eng)' },
  { code: 'urd', label: 'Urdu (urd)' },
  { code: 'hin', label: 'Hindi (hin)' },
  { code: 'ara', label: 'Arabic (ara)' },
  { code: 'spa', label: 'Spanish (spa)' },
  { code: 'fra', label: 'French (fra)' },
  { code: 'deu', label: 'German (deu)' },
  { code: 'chi_sim', label: 'Chinese Simplified' },
  { code: 'jpn', label: 'Japanese (jpn)' },
];

export function OcrStudioWorkbench({ tool }: { tool: ToolDefinition }) {
  const s = tool.slug.toLowerCase();
  const defaultLang = s.includes('urdu') ? 'urd' : s.includes('hindi') ? 'hin' : s.includes('arabic') ? 'ara' : 'eng';

  const [file, setFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [lang, setLang] = React.useState(defaultLang);
  const [progress, setProgress] = React.useState(0);
  const [statusText, setStatusText] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [textOut, setTextOut] = React.useState('');
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Support Ctrl+V image paste for instant Screenshot OCR
  React.useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const pasted = item.getAsFile();
          if (pasted) {
            handleFile(pasted);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  });

  const handleFile = (f: File | null) => {
    if (!f) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    setTextOut('');
    setError(null);
    setProgress(0);
    setStatusText('');
  };

  const reset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setTextOut('');
    setError(null);
    setProgress(0);
    setStatusText('');
  };

  const runOcr = async () => {
    if (!file) {
      setError('Please select or paste an image first.');
      return;
    }
    setBusy(true);
    setError(null);
    setProgress(0);
    setStatusText('Initializing OCR engine...');

    try {
      const worker = await createWorker(lang, 1, {
        logger: (m) => {
          if (m.status) setStatusText(m.status);
          if (typeof m.progress === 'number') setProgress(Math.round(m.progress * 100));
        },
      });
      const { data } = await worker.recognize(file);
      await worker.terminate();

      let output = data.text.trim();
      if (s.includes('receipt')) {
        const amounts = output.match(/(?:Rs\.?|₹|\$|USD|EUR|PKR)?\s*\d+(?:,\d{3})*(?:\.\d{2})?/g) ?? [];
        output = `=== EXTRACTED RECEIPT TEXT ===\n${output}\n\n=== DETECTED AMOUNTS ===\n${amounts.slice(0, 15).join(', ') || 'None'}`;
      } else if (s.includes('business-card')) {
        const emails = output.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) ?? [];
        const phones = output.match(/(?:\+?\d[\d\s\-().]{6,}\d)/g) ?? [];
        output = `=== CONTACT DETAILS ===\nEmails: ${emails.join(', ') || 'None'}\nPhones: ${phones.join(', ') || 'None'}\n\n=== FULL CARD TEXT ===\n${output}`;
      } else if (s.includes('excel')) {
        output = output
          .split(/\r?\n/)
          .filter(Boolean)
          .map((l) => l.split(/\s{2,}|\t/).map((c) => `"${c.replace(/"/g, '""')}"`).join(','))
          .join('\n');
      }

      setTextOut(output || '(No readable text detected in this image)');
      setStatusText(`Completed (${Math.round(data.confidence)}% confidence)`);
    } catch (e) {
      setError(`OCR failed: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  const downloadText = () => {
    if (!textOut) return;
    const ext = s.includes('excel') ? 'csv' : 'txt';
    const blob = new Blob([textOut], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${file?.name.replace(/\.[^.]+$/, '') || 'ocr-output'}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gold/40 bg-canvas/60 px-5 py-6 text-center hover:border-gold">
          <Upload className="h-7 w-7 text-gold mb-2" />
          <span className="text-sm font-semibold text-ivory">
            {file ? file.name : 'Upload Image or Press Ctrl+V to Paste'}
          </span>
          <span className="mt-1 text-xs text-muted">PNG, JPG, WebP, Screenshot</span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
            className="sr-only"
          />
        </label>

        <div className="space-y-3 rounded-2xl border hairline-border bg-canvas/70 p-4">
          <label className="block text-xs text-muted">
            <span className="flex items-center gap-1.5 font-semibold text-ivory mb-1">
              <Languages className="h-3.5 w-3.5 text-gold" />
              OCR Language
            </span>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.label}</option>
              ))}
            </select>
          </label>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void runOcr()}
              disabled={busy || !file}
              className="flex-1 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-gold px-4 text-sm font-bold text-gold-ink hover:bg-gold-hover disabled:opacity-50"
            >
              <ScanText className="h-4 w-4" />
              {busy ? `Scanning (${progress}%)...` : 'Extract Text'}
            </button>
            {file && (
              <button
                type="button"
                onClick={reset}
                className="inline-flex h-10 items-center gap-1 rounded-xl border hairline-border bg-elevated px-3 text-xs text-muted hover:text-ivory"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {busy && (
        <div className="space-y-1.5 rounded-xl border hairline-border bg-canvas/80 p-3">
          <div className="flex justify-between text-xs text-muted">
            <span>{statusText}</span>
            <span className="font-mono text-gold">{progress}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-elevated overflow-hidden">
            <div className="h-full bg-gold transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {(previewUrl || textOut) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {previewUrl && (
            <div className="rounded-xl border hairline-border bg-canvas p-3">
              <div className="text-[11px] font-semibold text-muted mb-2">Source Image</div>
              <img src={previewUrl} alt="OCR Source" className="max-h-72 mx-auto rounded-lg object-contain" />
            </div>
          )}

          {textOut && (
            <div className="rounded-xl border hairline-border bg-canvas p-3 space-y-2 flex flex-col">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {statusText || 'Extracted Text'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(textOut);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1500);
                    }}
                    className="inline-flex items-center gap-1 rounded border hairline-border bg-surface px-2 py-1 text-xs text-ivory hover:text-gold"
                  >
                    {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={downloadText}
                    className="inline-flex items-center gap-1 rounded border hairline-border bg-surface px-2 py-1 text-xs text-ivory hover:text-gold"
                  >
                    <Download className="h-3 w-3" /> Save
                  </button>
                </div>
              </div>
              <textarea
                rows={10}
                value={textOut}
                onChange={(e) => setTextOut(e.target.value)}
                className="w-full flex-1 rounded-lg border hairline-border bg-elevated p-3 font-mono text-xs text-ivory"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
