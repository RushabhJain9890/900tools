'use client';

import * as React from 'react';
import { PDFDocument, StandardFonts, degrees, rgb } from '@cantoo/pdf-lib';
import JSZip from 'jszip';
import {
  Upload, Download, RotateCcw, AlertCircle, CheckCircle2,
  ArrowUp, ArrowDown, Trash2, FileText, Lock, Unlock, Scissors, Copy, Check
} from 'lucide-react';
import type { ToolDefinition } from '@600tools/tool-registry';

interface PdfFileEntry {
  id: string;
  file: File;
  pageCount?: number;
  pageRange: string;
}

function parsePageIndices(rangeStr: string, totalPages: number): number[] {
  const clean = rangeStr.trim().toLowerCase();
  if (!clean || clean === 'all') {
    return Array.from({ length: totalPages }, (_, i) => i);
  }
  const indices: number[] = [];
  for (const part of clean.split(',')) {
    const p = part.trim();
    if (!p) continue;
    if (p.includes('-')) {
      const [aStr, bStr] = p.split('-');
      const a = Number(aStr?.trim());
      const b = Number(bStr?.trim());
      if (Number.isFinite(a) && Number.isFinite(b) && a >= 1 && b >= a) {
        for (let i = a; i <= Math.min(b, totalPages); i++) indices.push(i - 1);
      }
    } else {
      const n = Number(p);
      if (Number.isFinite(n) && n >= 1 && n <= totalPages) indices.push(n - 1);
    }
  }
  return indices;
}

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case "'": return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}

async function buildDocxBlob(pagesText: string[]): Promise<Blob> {
  const zip = new JSZip();
  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/contenttypes">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`
  );
  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  );

  const paragraphs: string[] = [];
  pagesText.forEach((pageTxt, idx) => {
    paragraphs.push(
      `<w:p><w:r><w:rPr><w:b/></w:rPr><w:t>--- Page ${idx + 1} ---</w:t></w:r></w:p>`
    );
    const lines = pageTxt.split(/\r?\n/);
    for (const line of lines) {
      paragraphs.push(`<w:p><w:r><w:t xml:space="preserve">${escapeXml(line)}</w:t></w:r></w:p>`);
    }
  });

  zip.file(
    'word/document.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>${paragraphs.join('')}<w:sectPr/></w:body>
</w:document>`
  );

  return zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
}

async function loadPdfJs() {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
  return pdfjs;
}

async function extractPdfTextPages(file: File): Promise<string[]> {
  const pdfjs = await loadPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await pdfjs.getDocument({ data }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    let lastY: number | null = null;
    let lines = '';
    for (const item of content.items as Array<{ str?: string; transform?: number[] }>) {
      const str = item.str ?? '';
      const y = item.transform?.[5] ?? 0;
      if (lastY !== null && Math.abs(y - lastY) > 5) {
        lines += '\n';
      } else if (lines.length > 0 && !lines.endsWith(' ') && !lines.endsWith('\n')) {
        lines += ' ';
      }
      lines += str;
      lastY = y;
    }
    pages.push(lines.trim());
  }
  return pages;
}

export function PdfStudioWorkbench({ tool }: { tool: ToolDefinition }) {
  const s = tool.slug.toLowerCase();
  const isMerge = tool.engineId === 'pdf-merge' || s.includes('merge');
  const isImagesToPdf = s === 'jpg-to-pdf' || s === 'png-to-pdf' || s === 'scan-to-pdf';
  const isDocToPdf = s === 'word-to-pdf' || s === 'excel-to-pdf' || s === 'ppt-to-pdf';
  const isPdfToImages = s === 'pdf-to-images';
  const isPdfToWord = s === 'pdf-to-word';
  const isPdfToText = s === 'pdf-to-text' || s === 'pdf-to-ocr' || s === 'ocr-to-pdf' || s === 'bank-statement' || s === 'compare';
  const isPdfToExcel = s === 'pdf-to-excel';
  const isPdfToPpt = s === 'pdf-to-ppt';
  const isProtect = s.includes('password') || s.includes('protect');
  const isUnlock = s.includes('unlock');
  const isSplit = tool.engineId === 'pdf-split' || s.includes('split') || s.includes('extractor');
  const isRotate = s.includes('rotate');
  const isWatermark = s.includes('watermark');
  const isPageNumbers = s.includes('page-numbering');
  const isMetadata = s.includes('metadata');
  const isCompress = s.includes('compress');
  const isSignOrEdit = s.includes('e-sign') || s.includes('editor') || s.includes('fill-form') || s.includes('redact');
  const isReorder = s.includes('reorder');
  const isPrintCheck = s.includes('print-size');

  const [files, setFiles] = React.useState<File[]>([]);
  const [pdfEntries, setPdfEntries] = React.useState<PdfFileEntry[]>([]);
  const [splitMode, setSplitMode] = React.useState<'range' | 'all-zip'>('all-zip');
  const [pageRange, setPageRange] = React.useState('1');
  const [reorderOrder, setReorderOrder] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [allowCopy, setAllowCopy] = React.useState(true);
  const [watermarkText, setWatermarkText] = React.useState('CONFIDENTIAL — 900 Tools');
  const [rotateDeg, setRotateDeg] = React.useState(90);
  const [compressQuality, setCompressQuality] = React.useState(65);
  const [metaTitle, setMetaTitle] = React.useState('');
  const [metaAuthor, setMetaAuthor] = React.useState('');
  const [metaSubject, setMetaSubject] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [resultUrl, setResultUrl] = React.useState<string | null>(null);
  const [resultName, setResultName] = React.useState('output.pdf');
  const [resultMime, setResultMime] = React.useState('application/pdf');
  const [summary, setSummary] = React.useState<string | null>(null);
  const [textOut, setTextOut] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);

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
    if (!list || list.length === 0) return;
    setError(null);
    if (resultUrl) {
      URL.revokeObjectURL(resultUrl);
      setResultUrl(null);
    }
    setSummary(null);
    setTextOut(null);

    const added = Array.from(list);
    if (isMerge || isImagesToPdf) {
      setFiles((prev) => [...prev, ...added]);
    } else {
      setFiles([added[0]!]);
    }

    if (isMerge) {
      const entries: PdfFileEntry[] = [];
      for (const f of added) {
        let count: number | undefined;
        try {
          const doc = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
          count = doc.getPageCount();
        } catch {
          // ignore
        }
        entries.push({
          id: `${f.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          file: f,
          pageCount: count,
          pageRange: 'all',
        });
      }
      setPdfEntries((prev) => [...prev, ...entries]);
    } else if (!isImagesToPdf && !isDocToPdf && added[0]) {
      try {
        const doc = await PDFDocument.load(await added[0].arrayBuffer(), { ignoreEncryption: true });
        const total = doc.getPageCount();
        setPageRange(total > 1 ? `1-${Math.min(2, total)}` : '1');
        setReorderOrder(Array.from({ length: total }, (_, i) => i + 1).join(', '));
        if (isMetadata) {
          setMetaTitle(doc.getTitle() ?? '');
          setMetaAuthor(doc.getAuthor() ?? '');
          setMetaSubject(doc.getSubject() ?? '');
        }
      } catch {
        // encrypted PDF (valid for unlock)
      }
    }
  };

  const updateEntryRange = (id: string, val: string) => {
    setPdfEntries((prev) => prev.map((e) => (e.id === id ? { ...e, pageRange: val } : e)));
  };

  const movePdfEntry = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= pdfEntries.length) return;
    const copy = [...pdfEntries];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item!);
    setPdfEntries(copy);
    setFiles(copy.map((e) => e.file));
  };

  const removePdfEntry = (id: string) => {
    setPdfEntries((prev) => {
      const next = prev.filter((e) => e.id !== id);
      setFiles(next.map((e) => e.file));
      return next;
    });
  };

  const setOutputBlob = (blob: Blob, name: string, summaryText: string) => {
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setResultUrl(URL.createObjectURL(blob));
    setResultName(name);
    setResultMime(blob.type);
    setSummary(summaryText);
  };

  const run = async () => {
    setError(null);
    setSummary(null);
    setTextOut(null);

    if (files.length === 0) {
      setError('Please select a file first.');
      return;
    }

    setBusy(true);
    try {
      // 1. MERGE PDF
      if (isMerge) {
        if (pdfEntries.length < 2) {
          throw new Error('Select at least 2 PDF files to merge.');
        }
        const merged = await PDFDocument.create();
        for (const entry of pdfEntries) {
          const doc = await PDFDocument.load(await entry.file.arrayBuffer(), { ignoreEncryption: true });
          const indices = parsePageIndices(entry.pageRange, doc.getPageCount());
          if (indices.length === 0) {
            throw new Error(`No valid pages matched "${entry.pageRange}" in ${entry.file.name}.`);
          }
          const copied = await merged.copyPages(doc, indices);
          copied.forEach((p) => merged.addPage(p));
        }
        const outBytes = await merged.save();
        const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
        setOutputBlob(
          blob,
          'merged-900tools.pdf',
          `Merged ${pdfEntries.length} PDFs cleanly into 1 document (${merged.getPageCount()} pages, ${(blob.size / 1024).toFixed(1)} KB).`
        );
        return;
      }

      // 2. IMAGES TO PDF
      if (isImagesToPdf) {
        const pdf = await PDFDocument.create();
        for (const f of files) {
          const bitmap = await createImageBitmap(f);
          const canvas = document.createElement('canvas');
          canvas.width = bitmap.width;
          canvas.height = bitmap.height;
          const ctx = canvas.getContext('2d')!;
          ctx.drawImage(bitmap, 0, 0);
          bitmap.close();
          const jpegBlob = await new Promise<Blob>((res, rej) =>
            canvas.toBlob((b) => (b ? res(b) : rej(new Error('Image conversion failed'))), 'image/jpeg', 0.92)
          );
          const img = await pdf.embedJpg(await jpegBlob.arrayBuffer());
          const page = pdf.addPage([img.width, img.height]);
          page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
        }
        const blob = new Blob([new Uint8Array(await pdf.save())], { type: 'application/pdf' });
        setOutputBlob(blob, 'images-to-pdf-900tools.pdf', `Created ${files.length}-page PDF (${(blob.size / 1024).toFixed(1)} KB).`);
        return;
      }

      // 3. WORD / EXCEL / PPT TO PDF
      if (isDocToPdf) {
        const f = files[0]!;
        let plainText = '';
        if (f.name.toLowerCase().endsWith('.docx')) {
          const zip = await JSZip.loadAsync(await f.arrayBuffer());
          const xml = await zip.file('word/document.xml')?.async('string');
          if (!xml) throw new Error('Could not read document.xml from DOCX archive.');
          plainText = xml.replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '').trim();
        } else {
          plainText = await f.text();
        }
        if (!plainText.trim()) throw new Error('The uploaded document appears to be empty.');

        const pdf = await PDFDocument.create();
        const font = await pdf.embedFont(StandardFonts.Helvetica);
        const fontSize = 11;
        const margin = 50;
        const pageW = 595;
        const pageH = 842;
        const maxChars = 82;

        const wrappedLines: string[] = [];
        for (const rawLine of plainText.split(/\r?\n/)) {
          if (rawLine.length <= maxChars) {
            wrappedLines.push(rawLine);
          } else {
            for (let i = 0; i < rawLine.length; i += maxChars) {
              wrappedLines.push(rawLine.slice(i, i + maxChars));
            }
          }
        }

        let page = pdf.addPage([pageW, pageH]);
        let y = pageH - margin;
        for (const line of wrappedLines) {
          if (y < margin + 16) {
            page = pdf.addPage([pageW, pageH]);
            y = pageH - margin;
          }
          // Strip characters outside WinAnsi safely
          const safeLine = line.replace(/[^\x20-\x7E]/g, ' ');
          page.drawText(safeLine, { x: margin, y, size: fontSize, font, color: rgb(0.1, 0.1, 0.1) });
          y -= 16;
        }
        const blob = new Blob([new Uint8Array(await pdf.save())], { type: 'application/pdf' });
        setOutputBlob(blob, `${f.name.replace(/\.[^.]+$/, '')}.pdf`, `Converted ${f.name} to ${pdf.getPageCount()}-page PDF (${(blob.size / 1024).toFixed(1)} KB).`);
        return;
      }

      const file = files[0]!;
      const baseName = file.name.replace(/\.pdf$/i, '');

      // 4. PDF TO WORD (.docx)
      if (isPdfToWord) {
        const pages = await extractPdfTextPages(file);
        const combined = pages.map((t, i) => `--- Page ${i + 1} ---\n${t}`).join('\n\n');
        setTextOut(combined || '(No selectable text found — PDF may contain scanned images)');
        const docxBlob = await buildDocxBlob(pages);
        setOutputBlob(docxBlob, `${baseName}.docx`, `Extracted ${pages.length} page(s) into Word document (${baseName}.docx, ${(docxBlob.size / 1024).toFixed(1)} KB).`);
        return;
      }

      // 5. PDF TO TEXT / OCR / COMPARE / BANK STATEMENT
      if (isPdfToText || isPdfToPpt) {
        const pages = await extractPdfTextPages(file);
        const combined = pages.map((t, i) => `=== Page ${i + 1} ===\n${t}`).join('\n\n');
        setTextOut(combined || '(No selectable text found in PDF)');
        const txtBlob = new Blob([combined], { type: 'text/plain;charset=utf-8' });
        setOutputBlob(txtBlob, `${baseName}.txt`, `Extracted text from ${pages.length} page(s).`);
        return;
      }

      // 6. PDF TO EXCEL (.csv)
      if (isPdfToExcel) {
        const pages = await extractPdfTextPages(file);
        const csvLines = pages.flatMap((p) =>
          p.split(/\r?\n/).filter(Boolean).map((line) =>
            line.split(/\s{2,}|\t/).map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')
          )
        );
        const csv = csvLines.join('\n');
        setTextOut(csv);
        const csvBlob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        setOutputBlob(csvBlob, `${baseName}.csv`, `Exported ${csvLines.length} rows to CSV for Excel.`);
        return;
      }

      // 7. PDF TO IMAGES (.zip of PNGs)
      if (isPdfToImages) {
        const pdfjs = await loadPdfJs();
        const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
        const zip = new JSZip();
        for (let i = 1; i <= doc.numPages; i++) {
          const page = await doc.getPage(i);
          const viewport = page.getViewport({ scale: 1.75 });
          const canvas = document.createElement('canvas');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          const ctx = canvas.getContext('2d')!;
          await page.render({ canvasContext: ctx, viewport, canvas }).promise;
          const pngBlob = await new Promise<Blob>((res, rej) =>
            canvas.toBlob((b) => (b ? res(b) : rej(new Error('PNG render failed'))), 'image/png')
          );
          zip.file(`${baseName}-page-${i}.png`, pngBlob);
        }
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        setOutputBlob(zipBlob, `${baseName}-images.zip`, `Rendered ${doc.numPages} page(s) to PNG inside ${baseName}-images.zip.`);
        return;
      }

      // 8. UNLOCK PDF
      if (isUnlock) {
        if (!password) throw new Error('Enter the current PDF password to unlock it.');
        const src = await PDFDocument.load(await file.arrayBuffer(), { password });
        const clean = await PDFDocument.create();
        const copied = await clean.copyPages(src, src.getPageIndices());
        copied.forEach((p) => clean.addPage(p));
        const blob = new Blob([new Uint8Array(await clean.save())], { type: 'application/pdf' });
        setOutputBlob(blob, `${baseName}-unlocked.pdf`, `Successfully unlocked PDF (${clean.getPageCount()} pages).`);
        return;
      }

      // 9. PASSWORD PROTECT PDF
      if (isProtect) {
        if (!password || password.length < 3) throw new Error('Enter a password (at least 3 characters).');
        const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
        await src.encrypt({
          userPassword: password,
          ownerPassword: `${password}_owner`,
          permissions: {
            printing: 'highResolution',
            modifying: false,
            copying: allowCopy,
            annotating: false,
            fillingForms: true,
            contentAccessibility: true,
            documentAssembly: false,
          },
        });
        const outBytes = await src.save({ useObjectStreams: false });
        const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
        setOutputBlob(
          blob,
          `${baseName}-protected.pdf`,
          `Password protection applied to ${src.getPageCount()} page(s). Opening this PDF now requires your password.`
        );
        return;
      }

      // 10. SPLIT PDF
      if (isSplit) {
        const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
        const total = src.getPageCount();
        if (splitMode === 'all-zip') {
          const zip = new JSZip();
          for (let i = 0; i < total; i++) {
            const single = await PDFDocument.create();
            const [copied] = await single.copyPages(src, [i]);
            single.addPage(copied);
            zip.file(`${baseName}-page-${i + 1}.pdf`, await single.save());
          }
          const zipBlob = await zip.generateAsync({ type: 'blob' });
          setOutputBlob(
            zipBlob,
            `${baseName}-split-pages.zip`,
            `Split all ${total} pages into separate PDFs inside ${baseName}-split-pages.zip.`
          );
        } else {
          const indices = Array.from(new Set(parsePageIndices(pageRange, total))).sort((a, b) => a - b);
          if (indices.length === 0) throw new Error(`Enter valid page numbers (1–${total}).`);
          const outDoc = await PDFDocument.create();
          const copied = await outDoc.copyPages(src, indices);
          copied.forEach((p) => outDoc.addPage(p));
          const blob = new Blob([new Uint8Array(await outDoc.save())], { type: 'application/pdf' });
          setOutputBlob(
            blob,
            `${baseName}-pages.pdf`,
            `Extracted ${copied.length} of ${total} page(s) into ${baseName}-pages.pdf.`
          );
        }
        return;
      }

      // 11. COMPRESS PDF (lossless object-stream optimization + smart rasterize only if smaller)
      if (isCompress) {
        const origBytes = new Uint8Array(await file.arrayBuffer());
        let bestBytes: Uint8Array = origBytes;

        // Pass 1: Lossless structural & object-stream optimization
        try {
          const srcDoc = await PDFDocument.load(origBytes, { ignoreEncryption: true });
          const cleanDoc = await PDFDocument.create();
          const copied = await cleanDoc.copyPages(srcDoc, srcDoc.getPageIndices());
          copied.forEach((p) => cleanDoc.addPage(p));
          const optBytes = new Uint8Array(await cleanDoc.save({ useObjectStreams: true }));
          if (optBytes.length < bestBytes.length) bestBytes = optBytes;
        } catch {
          // ignore
        }

        // Pass 2: Rasterized JPEG compression (only kept if strictly smaller than Pass 1)
        const pdfjs = await loadPdfJs();
        const jsDoc = await pdfjs.getDocument({ data: origBytes }).promise;
        const scale = compressQuality < 55 ? 0.75 : compressQuality < 80 ? 0.9 : 1.0;
        const outPdf = await PDFDocument.create();
        for (let i = 1; i <= jsDoc.numPages; i++) {
          const page = await jsDoc.getPage(i);
          const viewport = page.getViewport({ scale });
          const canvas = document.createElement('canvas');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          const ctx = canvas.getContext('2d')!;
          await page.render({ canvasContext: ctx, viewport, canvas }).promise;
          const jpegBlob = await new Promise<Blob>((res, rej) =>
            canvas.toBlob((b) => (b ? res(b) : rej(new Error('Compress render failed'))), 'image/jpeg', compressQuality / 100)
          );
          const jpgImg = await outPdf.embedJpg(await jpegBlob.arrayBuffer());
          const p = outPdf.addPage([viewport.width, viewport.height]);
          p.drawImage(jpgImg, { x: 0, y: 0, width: viewport.width, height: viewport.height });
        }
        const rasterBytes = new Uint8Array(await outPdf.save({ useObjectStreams: true }));
        if (rasterBytes.length < bestBytes.length) bestBytes = rasterBytes;

        const blob = new Blob([new Uint8Array(bestBytes)], { type: 'application/pdf' });
        const savedPct = Math.max(0, (1 - blob.size / file.size) * 100).toFixed(1);
        const note = blob.size >= file.size ? 'Already optimally compressed' : `${savedPct}% smaller`;
        setOutputBlob(
          blob,
          `${baseName}-compressed.pdf`,
          `Original: ${(file.size / 1024).toFixed(1)} KB → Compressed: ${(blob.size / 1024).toFixed(1)} KB (${note}, ${jsDoc.numPages} pages).`
        );
        return;
      }

      // 12. ALL OTHER PDF OPS (Rotate, Watermark, Page Numbers, Metadata, Reorder, Print Size, Sign/Redact)
      const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const total = src.getPageCount();

      if (isPrintCheck) {
        const lines = src.getPages().map((p, idx) => {
          const { width, height } = p.getSize();
          return `Page ${idx + 1}: ${(width / 72).toFixed(2)}" × ${(height / 72).toFixed(2)}" (${Math.round((width / 72) * 25.4)} × ${Math.round((height / 72) * 25.4)} mm)`;
        });
        setTextOut(lines.join('\n'));
        setSummary(`Checked print dimensions for ${total} page(s).`);
        return;
      }

      if (isMetadata) {
        if (s.includes('viewer')) {
          setTextOut(`Title: ${src.getTitle() ?? 'N/A'}\nAuthor: ${src.getAuthor() ?? 'N/A'}\nSubject: ${src.getSubject() ?? 'N/A'}\nPages: ${total}`);
          setSummary(`Inspected metadata (${total} pages).`);
          return;
        }
        src.setTitle(metaTitle || baseName);
        src.setAuthor(metaAuthor || '900 Tools');
        src.setSubject(metaSubject || 'Updated PDF Metadata');
      } else if (isRotate) {
        src.getPages().forEach((p) => p.setRotation(degrees(rotateDeg)));
      } else if (isWatermark || isSignOrEdit) {
        const font = await src.embedFont(StandardFonts.HelveticaBold);
        src.getPages().forEach((p) =>
          p.drawText(watermarkText || 'Signed via 900 Tools', {
            x: 48,
            y: isSignOrEdit ? 40 : p.getHeight() / 2,
            size: isSignOrEdit ? 16 : 26,
            font,
            color: rgb(0.85, 0.72, 0.43),
            opacity: isSignOrEdit ? 0.9 : 0.45,
          })
        );
      } else if (isPageNumbers) {
        const font = await src.embedFont(StandardFonts.Helvetica);
        src.getPages().forEach((p, idx) =>
          p.drawText(`Page ${idx + 1} of ${total}`, {
            x: p.getWidth() / 2 - 30,
            y: 24,
            size: 10,
            font,
            color: rgb(0.25, 0.25, 0.25),
          })
        );
      } else if (isReorder) {
        const order = parsePageIndices(reorderOrder, total);
        if (order.length === 0) throw new Error(`Enter valid page numbers (e.g. 2, 1).`);
        const reordered = await PDFDocument.create();
        const copied = await reordered.copyPages(src, order);
        copied.forEach((p) => reordered.addPage(p));
        const blob = new Blob([new Uint8Array(await reordered.save())], { type: 'application/pdf' });
        setOutputBlob(blob, `${baseName}-reordered.pdf`, `Reordered ${copied.length} pages.`);
        return;
      }

      const blob = new Blob([new Uint8Array(await src.save())], { type: 'application/pdf' });
      setOutputBlob(blob, `${baseName}-updated.pdf`, `Processed ${total} page(s) (${(blob.size / 1024).toFixed(1)} KB).`);
    } catch (e) {
      setError((e as Error).message || 'Operation failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gold/40 bg-canvas/60 px-6 py-7 text-center transition-all hover:border-gold hover:bg-gold/5">
        <Upload className="h-7 w-7 text-gold mb-2" aria-hidden="true" />
        <span className="text-sm font-semibold text-ivory">
          {files.length > 0 && !isMerge && !isImagesToPdf
            ? files[0]!.name
            : isMerge
            ? 'Select 2 or more PDF files to merge'
            : isImagesToPdf
            ? 'Select images (JPG, PNG, WebP) to combine into PDF'
            : isDocToPdf
            ? 'Select document (.docx, .txt, .md, .csv) to convert to PDF'
            : 'Select a PDF file'}
        </span>
        <span className="mt-1 text-xs text-muted">100% On-Device — Zero files leave your browser</span>
        <input
          type="file"
          accept={
            isImagesToPdf
              ? 'image/*'
              : isDocToPdf
              ? '.docx,.txt,.md,.csv,text/plain'
              : 'application/pdf'
          }
          multiple={isMerge || isImagesToPdf}
          onChange={(e) => void handleFiles(e.target.files)}
          className="sr-only"
        />
      </label>

      {/* MERGE PDF QUEUE */}
      {isMerge && pdfEntries.length > 0 && (
        <div className="rounded-2xl border hairline-border bg-canvas/80 p-4 space-y-3">
          <div className="flex items-center justify-between border-b hairline-border pb-2.5">
            <h3 className="text-xs font-bold text-ivory flex items-center gap-2">
              <FileText className="h-4 w-4 text-gold" />
              Merge Queue ({pdfEntries.length} PDFs)
            </h3>
            <button type="button" onClick={reset} className="text-xs text-rose-400 hover:underline">Clear all</button>
          </div>
          <div className="space-y-2">
            {pdfEntries.map((entry, idx) => (
              <div key={entry.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border hairline-border bg-surface p-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-gold/20 font-mono text-xs font-bold text-gold">#{idx + 1}</span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ivory truncate">{entry.file.name}</p>
                    <p className="text-[11px] text-muted">{(entry.file.size / 1024).toFixed(1)} KB {entry.pageCount ? `• ${entry.pageCount} pages` : ''}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={entry.pageRange}
                    onChange={(e) => updateEntryRange(entry.id, e.target.value)}
                    placeholder="all or 1-3"
                    className="w-24 rounded-lg border hairline-border bg-elevated px-2 py-1 font-mono text-xs text-ivory"
                    title="Pages to include (e.g. all, 1-3, 5)"
                  />
                  <button type="button" onClick={() => movePdfEntry(idx, -1)} disabled={idx === 0} className="rounded p-1 text-muted hover:text-gold disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" onClick={() => movePdfEntry(idx, 1)} disabled={idx === pdfEntries.length - 1} className="rounded p-1 text-muted hover:text-gold disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
                  <button type="button" onClick={() => removePdfEntry(entry.id)} className="rounded p-1 text-muted hover:text-rose-400"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SPLIT PDF OPTIONS */}
      {isSplit && (
        <div className="rounded-xl border hairline-border bg-canvas/80 p-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setSplitMode('all-zip')} className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${splitMode === 'all-zip' ? 'border-gold bg-gold/15 text-gold' : 'hairline-border text-muted'}`}>
              <Scissors className="inline h-3.5 w-3.5 mr-1" /> Split Every Page (ZIP)
            </button>
            <button type="button" onClick={() => setSplitMode('range')} className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${splitMode === 'range' ? 'border-gold bg-gold/15 text-gold' : 'hairline-border text-muted'}`}>
              Extract Page Range (Single PDF)
            </button>
          </div>
          {splitMode === 'range' && (
            <label className="block text-xs text-muted">
              Pages to Extract (e.g. 1-3, 5)
              <input type="text" value={pageRange} onChange={(e) => setPageRange(e.target.value)} className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 font-mono text-sm text-ivory" />
            </label>
          )}
        </div>
      )}

      {/* PASSWORD PROTECT / UNLOCK */}
      {(isProtect || isUnlock) && (
        <div className="rounded-xl border hairline-border bg-canvas/80 p-4 space-y-3">
          <label className="block text-xs text-muted">
            {isProtect ? 'Set PDF Password' : 'Enter Current PDF Password'}
            <div className="relative mt-1">
              {isProtect ? <Lock className="absolute left-3 top-2.5 h-4 w-4 text-gold" /> : <Unlock className="absolute left-3 top-2.5 h-4 w-4 text-gold" />}
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isProtect ? 'Enter strong password...' : 'Enter password to unlock...'}
                className="w-full rounded-lg border hairline-border bg-elevated pl-9 pr-3 py-2 text-sm text-ivory"
              />
            </div>
          </label>
          {isProtect && (
            <label className="flex items-center gap-2 text-xs text-ivory cursor-pointer">
              <input type="checkbox" checked={allowCopy} onChange={(e) => setAllowCopy(e.target.checked)} className="accent-gold" />
              Allow text copying
            </label>
          )}
        </div>
      )}

      {/* COMPRESS QUALITY */}
      {isCompress && (
        <label className="block rounded-xl border hairline-border bg-canvas/80 p-4 text-xs text-muted">
          Compression Quality ({compressQuality}%) — Lower means smaller file size
          <input type="range" min={20} max={95} value={compressQuality} onChange={(e) => setCompressQuality(Number(e.target.value))} className="mt-2 w-full accent-gold" />
        </label>
      )}

      {/* ROTATE / WATERMARK / REORDER / METADATA */}
      {isRotate && (
        <label className="block text-xs text-muted">Rotation Angle
          <select value={rotateDeg} onChange={(e) => setRotateDeg(Number(e.target.value))} className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory">
            <option value={90}>90° Clockwise</option>
            <option value={180}>180° Upside Down</option>
            <option value={270}>270° Counter-Clockwise</option>
          </select>
        </label>
      )}
      {(isWatermark || isSignOrEdit) && (
        <label className="block text-xs text-muted">{isSignOrEdit ? 'Signature / Annotation Text' : 'Watermark Text'}
          <input type="text" value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" />
        </label>
      )}
      {isReorder && (
        <label className="block text-xs text-muted">New Page Order (comma-separated, e.g. 3, 1, 2)
          <input type="text" value={reorderOrder} onChange={(e) => setReorderOrder(e.target.value)} className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 font-mono text-sm text-ivory" />
        </label>
      )}
      {isMetadata && !s.includes('viewer') && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="block text-xs text-muted">Title<input type="text" value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-xs text-ivory" /></label>
          <label className="block text-xs text-muted">Author<input type="text" value={metaAuthor} onChange={(e) => setMetaAuthor(e.target.value)} className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-xs text-ivory" /></label>
          <label className="block text-xs text-muted">Subject<input type="text" value={metaSubject} onChange={(e) => setMetaSubject(e.target.value)} className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-xs text-ivory" /></label>
        </div>
      )}

      {/* ACTIONS */}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => void run()} disabled={busy || files.length === 0} className="inline-flex h-11 items-center gap-2 rounded-xl bg-gold px-6 text-sm font-semibold text-gold-ink hover:bg-gold-hover disabled:opacity-50">
          {busy ? 'Processing...' : `Run ${tool.name}`}
        </button>
        {files.length > 0 && (
          <button type="button" onClick={reset} className="inline-flex h-11 items-center gap-1.5 rounded-xl border hairline-border bg-elevated px-4 text-xs font-medium text-muted hover:text-ivory">
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {summary && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{summary}</span>
          </div>
          {resultUrl && (
            <a href={resultUrl} download={resultName} className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-4 py-2 text-xs font-bold text-gold-ink hover:bg-gold-hover">
              <Download className="h-3.5 w-3.5" /> Download {resultName}
            </a>
          )}
        </div>
      )}

      {textOut && (
        <div className="space-y-2 rounded-xl border hairline-border bg-canvas/80 p-4">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-gold">Extracted Output</span>
            <button type="button" onClick={() => { navigator.clipboard.writeText(textOut); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="inline-flex items-center gap-1 text-xs text-ivory hover:text-gold">
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />} {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="max-h-72 overflow-auto whitespace-pre-wrap font-mono text-xs text-ivory">{textOut}</pre>
        </div>
      )}

      {resultUrl && resultMime === 'application/pdf' && !isProtect && (
        <div className="rounded-2xl border hairline-border bg-canvas overflow-hidden">
          <div className="px-4 py-2 border-b hairline-border text-xs font-semibold text-muted">PDF Preview</div>
          <iframe src={resultUrl} title="PDF Output Preview" className="w-full h-[460px] bg-white" />
        </div>
      )}
    </div>
  );
}
