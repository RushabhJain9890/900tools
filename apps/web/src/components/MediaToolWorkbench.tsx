'use client';

import * as React from 'react';
import { PDFDocument, degrees, rgb } from 'pdf-lib';
import {
  Upload, Download, RotateCcw, AlertCircle, CheckCircle2,
  ArrowUp, ArrowDown, Trash2, FileText, Image as ImageIcon, Sliders
} from 'lucide-react';
import { detectMagicBytes } from '@600tools/tool-core';
import type { ToolDefinition } from '@600tools/tool-registry';

interface PdfFileEntry {
  id: string;
  file: File;
  pageCount?: number;
  pageRange?: string; // e.g. "all" or "1-3"
}

export function MediaToolWorkbench({ tool }: { tool: ToolDefinition }) {
  const [files, setFiles] = React.useState<File[]>([]);
  const [pdfEntries, setPdfEntries] = React.useState<PdfFileEntry[]>([]);
  const [quality, setQuality] = React.useState(85);
  const [maxWidth, setMaxWidth] = React.useState(1600);
  const [format, setFormat] = React.useState<'image/webp' | 'image/jpeg' | 'image/png'>(
    tool.slug.includes('to-png') || tool.slug.includes('remove-background') || tool.slug.includes('circle-crop') || tool.slug.includes('rounded-corners')
      ? 'image/png'
      : tool.slug.includes('to-jpg')
      ? 'image/jpeg'
      : 'image/webp'
  );
  const [pageRange, setPageRange] = React.useState('1');
  const [watermarkText, setWatermarkText] = React.useState('900 Tools');
  const [rotateDeg, setRotateDeg] = React.useState(90);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [resultUrl, setResultUrl] = React.useState<string | null>(null);
  const [resultName, setResultName] = React.useState<string>('output');
  const [summary, setSummary] = React.useState<string | null>(null);
  const [textOut, setTextOut] = React.useState<string | null>(null);

  React.useEffect(() => {
    return () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [resultUrl]);

  const reset = () => {
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setFiles([]);
    setPdfEntries([]);
    setResultUrl(null);
    setSummary(null);
    setTextOut(null);
    setError(null);
  };

  const handleFiles = async (list: FileList | null) => {
    if (!list) return;
    setError(null);
    setResultUrl(null);
    setSummary(null);
    setTextOut(null);

    const added = Array.from(list);
    setFiles(prev => [...prev, ...added]);

    if (tool.engineId === 'pdf-merge') {
      const newEntries: PdfFileEntry[] = [];
      for (const f of added) {
        let count: number | undefined;
        try {
          const doc = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
          count = doc.getPageCount();
        } catch {}
        newEntries.push({
          id: `${f.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          file: f,
          pageCount: count,
          pageRange: 'all'
        });
      }
      setPdfEntries(prev => [...prev, ...newEntries]);
    }
  };

  const movePdfEntry = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= pdfEntries.length) return;
    const copy = [...pdfEntries];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item!);
    setPdfEntries(copy);
    setFiles(copy.map(e => e.file));
  };

  const removePdfEntry = (id: string) => {
    setPdfEntries(prev => {
      const filtered = prev.filter(e => e.id !== id);
      setFiles(filtered.map(e => e.file));
      return filtered;
    });
  };

  const moveImageFile = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= files.length) return;
    const copy = [...files];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item!);
    setFiles(copy);
  };

  const removeImageFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const runImageCanvas = async () => {
    const file = files[0];
    if (!file) {
      setError('Please select an image file first.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const bitmap = await createImageBitmap(file);
      const scale = bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
      const w = Math.max(1, Math.round(bitmap.width * scale));
      const h = Math.max(1, Math.round(bitmap.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context unavailable.');

      if (tool.slug.includes('circle-crop')) {
        const size = Math.min(w, h);
        canvas.width = size;
        canvas.height = size;
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
      } else if (tool.slug.includes('rounded-corners')) {
        const rad = Math.round(Math.min(w, h) * 0.12);
        ctx.beginPath();
        ctx.roundRect(0, 0, w, h, rad);
        ctx.closePath();
        ctx.clip();
      } else if (tool.slug.includes('ico') || tool.slug.includes('favicon')) {
        canvas.width = 64;
        canvas.height = 64;
      }

      if (tool.slug.includes('grayscale')) ctx.filter = 'grayscale(100%)';
      else if (tool.slug.includes('sepia')) ctx.filter = 'sepia(100%)';
      else if (tool.slug.includes('invert')) ctx.filter = 'invert(100%)';
      else if (tool.slug.includes('blur') || tool.slug.includes('pixelate')) ctx.filter = 'blur(8px)';
      else if (tool.slug.includes('sketch')) ctx.filter = 'grayscale(100%) contrast(200%) brightness(110%)';
      else if (tool.slug.includes('duotone')) ctx.filter = 'grayscale(100%) contrast(130%)';

      if (tool.slug.includes('before-after')) {
        ctx.filter = 'grayscale(100%)';
        ctx.drawImage(bitmap, 0, 0, canvas.width / 2, canvas.height, 0, 0, canvas.width / 2, canvas.height);
        ctx.filter = 'none';
        ctx.strokeStyle = '#D9B76E';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2, 0);
        ctx.lineTo(canvas.width / 2, canvas.height);
        ctx.stroke();
      } else if (tool.slug.includes('crop') && !tool.slug.includes('circle')) {
        const cw = Math.round(canvas.width * 0.8);
        const ch = Math.round(canvas.height * 0.8);
        const sx = Math.round((w - cw) / 2);
        const sy = Math.round((h - ch) / 2);
        canvas.width = cw;
        canvas.height = ch;
        ctx.drawImage(bitmap, sx, sy, cw, ch, 0, 0, cw, ch);
      } else if (tool.slug.includes('rotate')) {
        const rad = (rotateDeg * Math.PI) / 180;
        if (rotateDeg === 90 || rotateDeg === 270) {
          canvas.width = h;
          canvas.height = w;
        }
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(rad);
        ctx.drawImage(bitmap, -w / 2, -h / 2, w, h);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      } else {
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      }
      bitmap.close();

      if (tool.slug.includes('remove-background')) {
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = imgData.data;
        // Sample top-left corner pixel as background color
        const bgR = d[0]!, bgG = d[1]!, bgB = d[2]!;
        const tolerance = 48;
        for (let i = 0; i < d.length; i += 4) {
          const dist = Math.abs(d[i]! - bgR) + Math.abs(d[i + 1]! - bgG) + Math.abs(d[i + 2]! - bgB);
          if (dist < tolerance * 3) {
            d[i + 3] = dist < tolerance * 1.5 ? 0 : Math.round(((dist - tolerance * 1.5) / (tolerance * 1.5)) * 255);
          }
        }
        ctx.putImageData(imgData, 0, 0);
      }

      if (tool.slug.includes('duotone')) {
        ctx.filter = 'none';
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = '#D9B76E';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = 'source-over';
      }

      if (tool.slug.includes('border')) {
        ctx.filter = 'none';
        ctx.strokeStyle = '#D9B76E';
        ctx.lineWidth = Math.max(8, Math.round(canvas.width * 0.03));
        ctx.strokeRect(0, 0, canvas.width, canvas.height);
      }

      if (tool.slug.includes('ascii')) {
        const aw = 64, ah = Math.max(12, Math.round((canvas.height / canvas.width) * 32));
        const small = document.createElement('canvas');
        small.width = aw; small.height = ah;
        const sctx = small.getContext('2d')!;
        sctx.drawImage(canvas, 0, 0, aw, ah);
        const data = sctx.getImageData(0, 0, aw, ah).data;
        const ramp = ' .:-=+*#%@';
        let ascii = '';
        for (let y = 0; y < ah; y++) {
          for (let x = 0; x < aw; x++) {
            const idx = (y * aw + x) * 4;
            const lum = (data[idx]! * 0.3 + data[idx + 1]! * 0.59 + data[idx + 2]! * 0.11) / 255;
            ascii += ramp[Math.min(ramp.length - 1, Math.floor(lum * ramp.length))];
          }
          ascii += '\n';
        }
        setTextOut(ascii);
        setSummary(`Generated ${aw}×${ah} ASCII Art from ${file.name}.`);
        return;
      }

      if (tool.slug.includes('dpi') || tool.slug.includes('metadata-viewer')) {
        setTextOut(`File: ${file.name}\nType: ${file.type || 'image'}\nSize: ${(file.size / 1024).toFixed(2)} KB\nResolution: ${canvas.width} × ${canvas.height} px\nMegapixels: ${((canvas.width * canvas.height) / 1e6).toFixed(2)} MP\nPrint Size @ 300 DPI: ${(canvas.width / 300).toFixed(2)}" × ${(canvas.height / 300).toFixed(2)}"`);
        setSummary(`Inspected ${file.name} (${canvas.width}×${canvas.height}px).`);
        return;
      }

      if (tool.slug.includes('watermark') || tool.slug.includes('meme')) {
        ctx.filter = 'none';
        ctx.font = `bold ${Math.max(18, Math.round(canvas.width / 16))}px sans-serif`;
        ctx.fillStyle = tool.slug.includes('meme') ? '#FFFFFF' : 'rgba(217, 183, 110, 0.78)';
        ctx.strokeStyle = '#101116';
        ctx.lineWidth = 3;
        if (tool.slug.includes('meme')) ctx.strokeText(watermarkText, 24, canvas.height - 28);
        ctx.fillText(watermarkText, 24, canvas.height - 28);
      }

      if (tool.slug.includes('base64')) {
        const dataUrl = canvas.toDataURL(format, quality / 100);
        setTextOut(dataUrl.slice(0, 2000) + (dataUrl.length > 2000 ? '\n...[truncated preview]' : ''));
        setSummary(`Generated Base64 Data URL (${dataUrl.length.toLocaleString()} chars).`);
        return;
      }

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Failed to encode image.'))),
          format,
          quality / 100
        );
      });
      const ext = format === 'image/webp' ? 'webp' : format === 'image/jpeg' ? 'jpg' : 'png';
      setResultUrl(URL.createObjectURL(blob));
      setResultName(`${file.name.replace(/\.[^.]+$/, '')}-900tools.${ext}`);
      setSummary(
        `Original: ${(file.size / 1024).toFixed(1)} KB → Output: ${(blob.size / 1024).toFixed(1)} KB (${canvas.width}×${canvas.height}px, EXIF stripped)`
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const runImagesToPdf = async () => {
    if (files.length === 0) {
      setError('Select at least 1 image file (PNG, JPG, WebP).');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const pdf = await PDFDocument.create();
      for (const f of files) {
        // Convert any web image format via canvas to JPEG/PNG bytes for pdf-lib
        const bitmap = await createImageBitmap(f);
        const canvas = document.createElement('canvas');
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(bitmap, 0, 0);
        bitmap.close();

        const jpegBlob = await new Promise<Blob>((res, rej) =>
          canvas.toBlob(b => b ? res(b) : rej(new Error('Canvas convert failed')), 'image/jpeg', 0.92)
        );
        const imgBytes = await jpegBlob.arrayBuffer();
        const img = await pdf.embedJpg(imgBytes);

        const page = pdf.addPage([img.width, img.height]);
        page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
      }

      const outBytes = await pdf.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
      setResultUrl(URL.createObjectURL(blob));
      setResultName('images-combined-900tools.pdf');
      setSummary(`Created ${files.length}-page PDF document (${(blob.size / 1024).toFixed(1)} KB).`);
    } catch (e) {
      setError(`Could not convert images to PDF: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  const runPdfOperation = async () => {
    if (tool.engineId === 'pdf-merge') {
      const targetEntries = pdfEntries.length > 0 ? pdfEntries : files.map((f, i) => ({
        id: `${f.name}-${i}`,
        file: f,
        pageRange: 'all'
      }));

      if (targetEntries.length < 2) {
        setError('Select at least 2 PDF files to merge.');
        return;
      }
      setBusy(true);
      setError(null);
      try {
        const merged = await PDFDocument.create();
        for (const entry of targetEntries) {
          const doc = await PDFDocument.load(await entry.file.arrayBuffer(), { ignoreEncryption: true });
          const totalPages = doc.getPageCount();

          let pageIndices: number[] = [];
          if (!entry.pageRange || entry.pageRange.toLowerCase() === 'all') {
            pageIndices = doc.getPageIndices();
          } else {
            for (const part of entry.pageRange.split(',')) {
              const p = part.trim();
              if (!p) continue;
              if (p.includes('-')) {
                const [a, b] = p.split('-').map(Number);
                if (a && b && a <= b) {
                  for (let i = a; i <= b; i++) if (i >= 1 && i <= totalPages) pageIndices.push(i - 1);
                }
              } else {
                const n = Number(p);
                if (n >= 1 && n <= totalPages) pageIndices.push(n - 1);
              }
            }
            if (pageIndices.length === 0) pageIndices = doc.getPageIndices();
          }

          const copied = await merged.copyPages(doc, pageIndices);
          copied.forEach(p => merged.addPage(p));
        }

        const outBytes = await merged.save();
        const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
        setResultUrl(URL.createObjectURL(blob));
        setResultName('merged-documents-900tools.pdf');
        setSummary(`Successfully merged ${targetEntries.length} PDFs into a single ${merged.getPageCount()}-page document (${(blob.size / 1024).toFixed(1)} KB).`);
      } catch (e) {
        setError(`Merge failed: ${(e as Error).message}`);
      } finally {
        setBusy(false);
      }
      return;
    }

    const file = files[0];
    if (!file) {
      setError('Select a PDF file first.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const total = src.getPageCount();

      if (tool.slug.includes('rotate')) {
        src.getPages().forEach((p) => p.setRotation(degrees(rotateDeg)));
      } else if (tool.slug.includes('watermark')) {
        src.getPages().forEach((p) =>
          p.drawText(watermarkText, { x: 48, y: 48, size: 24, color: rgb(0.85, 0.72, 0.43), opacity: 0.45 })
        );
      } else if (tool.slug.includes('metadata')) {
        setTextOut(`Title: ${src.getTitle() ?? 'N/A'}\nAuthor: ${src.getAuthor() ?? 'N/A'}\nSubject: ${src.getSubject() ?? 'N/A'}\nPages: ${total}`);
        setSummary(`Inspected PDF metadata (${total} pages).`);
        return;
      } else {
        // PDF Split / Page Extractor
        const indices = new Set<number>();
        for (const part of pageRange.split(',')) {
          const p = part.trim();
          if (!p) continue;
          if (p.includes('-')) {
            const [a, b] = p.split('-').map(Number);
            if (a && b && a <= b) {
              for (let i = a; i <= b; i++) if (i >= 1 && i <= total) indices.add(i - 1);
            }
          } else {
            const n = Number(p);
            if (n >= 1 && n <= total) indices.add(n - 1);
          }
        }
        if (indices.size === 0) throw new Error(`No valid page numbers entered (PDF has ${total} pages).`);
        const outDoc = await PDFDocument.create();
        const copied = await outDoc.copyPages(src, Array.from(indices).sort((a, b) => a - b));
        copied.forEach((p) => outDoc.addPage(p));
        const blob = new Blob([new Uint8Array(await outDoc.save())], { type: 'application/pdf' });
        setResultUrl(URL.createObjectURL(blob));
        setResultName(`${file.name.replace(/\.pdf$/i, '')}-extracted.pdf`);
        setSummary(`Extracted ${copied.length} of ${total} pages (${(blob.size / 1024).toFixed(1)} KB).`);
        return;
      }

      const blob = new Blob([new Uint8Array(await src.save())], { type: 'application/pdf' });
      setResultUrl(URL.createObjectURL(blob));
      setResultName(`${file.name.replace(/\.pdf$/i, '')}-900tools.pdf`);
      setSummary(`Processed ${total} pages (${(blob.size / 1024).toFixed(1)} KB).`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const runMagicBytes = async () => {
    const file = files[0];
    if (!file) {
      setError('Select a file to inspect.');
      return;
    }
    const buf = new Uint8Array(await file.slice(0, 64).arrayBuffer());
    const res = detectMagicBytes(buf);
    setTextOut(res.output ?? '');
    setSummary(`Inspected ${file.name} (${file.size.toLocaleString()} bytes)`);
  };

  const run = () => {
    if (tool.engineId === 'file-magic-bytes') return runMagicBytes();
    if (tool.engineId === 'images-to-pdf') return runImagesToPdf();
    if (tool.engineId === 'image-canvas') return runImageCanvas();
    return runPdfOperation();
  };

  const isPdfMerge = tool.engineId === 'pdf-merge';
  const isImagesToPdf = tool.engineId === 'images-to-pdf';

  return (
    <div className="space-y-6">
      {/* Upload Drop Zone */}
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gold/40 bg-canvas/60 px-6 py-8 text-center transition-all hover:border-gold hover:bg-gold/5">
        <Upload className="h-8 w-8 text-gold mb-2" aria-hidden="true" />
        <span className="text-base font-semibold text-ivory">
          {files.length > 0 && !isPdfMerge && !isImagesToPdf
            ? files[0]!.name
            : isPdfMerge
            ? 'Add PDF Documents to Merge'
            : isImagesToPdf
            ? 'Add Images to Combine into PDF'
            : 'Select a File to Process'}
        </span>
        <span className="mt-1 text-xs text-muted">
          100% Client-Side. No files uploaded to any external server.
        </span>
        <input
          type="file"
          accept={
            tool.engineId === 'file-magic-bytes'
              ? '*/*'
              : tool.engineId === 'image-canvas' || tool.engineId === 'images-to-pdf'
              ? 'image/*'
              : 'application/pdf'
          }
          multiple={isPdfMerge || isImagesToPdf}
          onChange={(e) => void handleFiles(e.target.files)}
          className="sr-only"
        />
      </label>

      {/* PDF Merger Queue Manager */}
      {isPdfMerge && pdfEntries.length > 0 && (
        <div className="rounded-2xl border hairline-border bg-canvas/80 p-5 space-y-4">
          <div className="flex items-center justify-between border-b hairline-border pb-3">
            <div>
              <h3 className="text-sm font-semibold text-ivory flex items-center gap-2">
                <FileText className="h-4 w-4 text-gold" />
                Document Order ({pdfEntries.length} files)
              </h3>
              <p className="text-xs text-muted">
                Reorder PDFs or specify custom pages to merge from each file.
              </p>
            </div>
            <button
              type="button"
              onClick={reset}
              className="text-xs text-red-400 hover:text-red-300 hover:underline"
            >
              Clear all
            </button>
          </div>

          <div className="space-y-2.5">
            {pdfEntries.map((entry, idx) => (
              <div
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border hairline-border bg-surface/70 p-3.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-gold/20 font-mono text-xs font-bold text-gold">
                    #{idx + 1}
                  </span>
                  <div className="truncate">
                    <p className="text-xs font-semibold text-ivory truncate">{entry.file.name}</p>
                    <p className="text-[11px] text-muted">
                      {(entry.file.size / 1024).toFixed(0)} KB {entry.pageCount ? `• ${entry.pageCount} pages` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Pages (e.g. all or 1-3)"
                    defaultValue={entry.pageRange ?? 'all'}
                    onChange={e => { entry.pageRange = e.target.value; }}
                    className="w-28 rounded-lg border hairline-border bg-elevated px-2.5 py-1 text-xs text-ivory font-mono"
                    title="Specify pages to include from this PDF (e.g. all, 1-3, 5)"
                  />
                  <button
                    type="button"
                    onClick={() => movePdfEntry(idx, -1)}
                    disabled={idx === 0}
                    className="rounded p-1 text-muted hover:bg-elevated hover:text-gold disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => movePdfEntry(idx, 1)}
                    disabled={idx === pdfEntries.length - 1}
                    className="rounded p-1 text-muted hover:bg-elevated hover:text-gold disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removePdfEntry(entry.id)}
                    className="rounded p-1 text-muted hover:bg-elevated hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Images to PDF Queue Manager */}
      {isImagesToPdf && files.length > 0 && (
        <div className="rounded-2xl border hairline-border bg-canvas/80 p-5 space-y-4">
          <div className="flex items-center justify-between border-b hairline-border pb-3">
            <h3 className="text-sm font-semibold text-ivory flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-gold" />
              Page Sequence ({files.length} images)
            </h3>
            <button type="button" onClick={reset} className="text-xs text-red-400 hover:underline">
              Clear all
            </button>
          </div>
          <div className="space-y-2">
            {files.map((f, idx) => (
              <div key={`${f.name}-${idx}`} className="flex items-center justify-between rounded-xl bg-surface/70 px-3 py-2 text-xs text-ivory">
                <span className="truncate font-mono">
                  {idx + 1}. {f.name} ({(f.size / 1024).toFixed(0)} KB)
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveImageFile(idx, -1)}
                    disabled={idx === 0}
                    className="p-1 text-muted hover:text-gold disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveImageFile(idx, 1)}
                    disabled={idx === files.length - 1}
                    className="p-1 text-muted hover:text-gold disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeImageFile(idx)}
                    className="p-1 text-muted hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Single Image Processing Options */}
      {tool.engineId === 'image-canvas' && files.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 rounded-2xl border hairline-border bg-canvas/80 p-5">
          <label className="block text-xs text-muted">
            Output Format
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as typeof format)}
              className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory"
            >
              <option value="image/webp">WebP (Smallest file)</option>
              <option value="image/jpeg">JPEG (Standard photo)</option>
              <option value="image/png">PNG (Lossless clean)</option>
            </select>
          </label>
          <label className="block text-xs text-muted">
            Quality ({quality}%)
            <input
              type="range"
              min={10}
              max={100}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="mt-2 w-full accent-gold"
            />
          </label>
          <label className="block text-xs text-muted">
            Max Width (px)
            <input
              type="number"
              min={64}
              max={8000}
              value={maxWidth}
              onChange={(e) => setMaxWidth(Number(e.target.value) || 1600)}
              className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory"
            />
          </label>
        </div>
      )}

      {/* PDF Single Page Extraction */}
      {(tool.engineId === 'pdf-split' || (tool.engineId === 'pdf-ops' && !tool.slug.includes('rotate') && !tool.slug.includes('watermark') && !tool.slug.includes('metadata'))) && (
        <label className="block text-xs text-muted">
          Pages to Extract (e.g. 1-3, 5)
          <input
            type="text"
            value={pageRange}
            onChange={(e) => setPageRange(e.target.value)}
            className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory font-mono"
          />
        </label>
      )}

      {/* PDF Watermark */}
      {tool.slug.includes('watermark') && (
        <label className="block text-xs text-muted">
          Watermark Text
          <input
            type="text"
            value={watermarkText}
            onChange={(e) => setWatermarkText(e.target.value)}
            className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory"
          />
        </label>
      )}

      {/* PDF Rotation */}
      {tool.slug.includes('rotate') && tool.category === 'pdf' && (
        <label className="block text-xs text-muted">
          Rotation Angle
          <select
            value={rotateDeg}
            onChange={(e) => setRotateDeg(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory"
          >
            <option value={90}>90° Clockwise</option>
            <option value={180}>180° Upside Down</option>
            <option value={270}>270° Counter-Clockwise</option>
          </select>
        </label>
      )}

      {/* Run Buttons */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={run}
          disabled={busy || files.length === 0}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-gold px-6 text-sm font-semibold text-gold-ink hover:bg-gold-hover disabled:opacity-50 cursor-pointer shadow-md"
        >
          {busy
            ? 'Processing Document...'
            : isPdfMerge
            ? `Merge ${pdfEntries.length || files.length} PDFs into One`
            : isImagesToPdf
            ? `Convert ${files.length} Images to PDF`
            : 'Process File'}
        </button>
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-11 items-center gap-2 rounded-xl border hairline-border bg-elevated px-4 text-sm text-muted hover:text-ivory"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset
        </button>
      </div>

      {/* Error display */}
      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-xs text-red-300">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Text Output / Metadata */}
      {textOut && (
        <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-all rounded-xl border hairline-border bg-canvas p-4 font-mono text-xs text-ivory">
          {textOut}
        </pre>
      )}

      {/* Result Output and Download */}
      {resultUrl && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{summary}</span>
          </div>
          <a
            href={resultUrl}
            download={resultName}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-gold px-6 text-sm font-semibold text-gold-ink hover:bg-gold-hover shadow-md"
          >
            <Download className="h-4 w-4" aria-hidden="true" /> Download {resultName}
          </a>
        </div>
      )}
    </div>
  );
}
