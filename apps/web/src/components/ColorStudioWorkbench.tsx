'use client';

import * as React from 'react';
import {
  Pipette, Copy, Check, Sparkles, Image as ImageIcon,
  Sliders, Palette, ShieldCheck, Sun, Moon, RefreshCw,
  Plus, Trash2, Download, Eye, Layers
} from 'lucide-react';
import type { ToolDefinition } from '@600tools/tool-registry';

// Color conversion helpers
function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function hexToRgb(hex: string): { r: number; g: number; b: number; a: number } {
  let clean = hex.trim().replace(/^#/, '');
  if (clean.length === 3) {
    clean = clean.split('').map(c => c + c).join('') + 'ff';
  } else if (clean.length === 6) {
    clean += 'ff';
  } else if (clean.length !== 8) {
    return { r: 217, g: 183, b: 110, a: 1 }; // default gold #D9B76E
  }
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  const a = Math.round(((parseInt(clean.slice(6, 8), 16) || 255) / 255) * 100) / 100;
  return { r, g, b, a };
}

function rgbToHex(r: number, g: number, b: number, a = 1): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0').toUpperCase();
  const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  if (a < 1) {
    const alphaHex = clamp(Math.round(a * 255), 0, 255).toString(16).padStart(2, '0').toUpperCase();
    return `${hex}${alphaHex}`;
  }
  return hex;
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  const hn = ((h % 360) + 360) % 360 / 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;

  if (sn === 0) {
    const val = Math.round(ln * 255);
    return { r: val, g: val, b: val };
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

function rgbToHsv(r: number, g: number, b: number): { h: number; s: number; v: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  const s = max === 0 ? 0 : d / max;
  const v = max;

  if (max !== min) {
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    v: Math.round(v * 100),
  };
}

function rgbToCmyk(r: number, g: number, b: number): { c: number; m: number; y: number; k: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k === 1) {
    return { c: 0, m: 0, y: 0, k: 100 };
  }
  const c = Math.round(((1 - rn - k) / (1 - k)) * 100);
  const m = Math.round(((1 - gn - k) / (1 - k)) * 100);
  const y = Math.round(((1 - bn - k) / (1 - k)) * 100);
  return { c, m, y, k: Math.round(k * 100) };
}

// Relative luminance for WCAG contrast
function getLuminance(r: number, g: number, b: number): number {
  const a = [r, g, b].map(v => {
    const val = v / 255;
    return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * a[0]! + 0.7152 * a[1]! + 0.0722 * a[2]!;
}

function getContrastRatio(l1: number, l2: number): number {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const BRAND_PALETTES = [
  { name: 'Royal Gold', hex: '#D9B76E' },
  { name: 'Obsidian Night', hex: '#101116' },
  { name: 'Warm Ivory', hex: '#F6F0E5' },
  { name: 'Slate Velvet', hex: '#1A1D27' },
  { name: 'Electric Emerald', hex: '#10B981' },
  { name: 'Vibrant Cyan', hex: '#06B6D4' },
  { name: 'Cobalt Blue', hex: '#3B82F6' },
  { name: 'Royal Purple', hex: '#8B5CF6' },
  { name: 'Rose Crimson', hex: '#F43F5E' },
  { name: 'Sunset Amber', hex: '#F59E0B' },
];

export function ColorStudioWorkbench({ tool }: { tool: ToolDefinition }) {
  // Primary color state
  const [hex, setHex] = React.useState<string>('#D9B76E');
  const [alpha, setAlpha] = React.useState<number>(1);
  const [copiedFormat, setCopiedFormat] = React.useState<string | null>(null);

  // Active view tab
  const [activeTab, setActiveTab] = React.useState<'studio' | 'image' | 'harmonies' | 'shades'>('studio');

  // Image sampler state
  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = React.useState<string | null>(null);
  const [hoverColor, setHoverColor] = React.useState<string | null>(null);
  const [extractedPalette, setExtractedPalette] = React.useState<string[]>([]);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  // Saved swatches
  const [savedSwatches, setSavedSwatches] = React.useState<string[]>([
    '#D9B76E', '#101116', '#F6F0E5', '#10B981', '#3B82F6', '#F43F5E'
  ]);

  // Derived values
  const rgb = React.useMemo(() => hexToRgb(hex), [hex]);
  const hsl = React.useMemo(() => rgbToHsl(rgb.r, rgb.g, rgb.b), [rgb]);
  const hsv = React.useMemo(() => rgbToHsv(rgb.r, rgb.g, rgb.b), [rgb]);
  const cmyk = React.useMemo(() => rgbToCmyk(rgb.r, rgb.g, rgb.b), [rgb]);

  // Luminance & WCAG
  const lum = React.useMemo(() => getLuminance(rgb.r, rgb.g, rgb.b), [rgb]);
  const contrastWhite = React.useMemo(() => getContrastRatio(lum, 1), [lum]);
  const contrastBlack = React.useMemo(() => getContrastRatio(lum, 0), [lum]);

  const copyText = async (text: string, formatId: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedFormat(formatId);
      setTimeout(() => setCopiedFormat(null), 1800);
    } catch {
      // Fallback
    }
  };

  const updateFromHex = (newHex: string) => {
    let clean = newHex.trim();
    if (!clean.startsWith('#')) clean = '#' + clean;
    setHex(clean);
  };

  const updateFromRgb = (r: number, g: number, b: number, a = alpha) => {
    setHex(rgbToHex(r, g, b, a));
  };

  const updateFromHsl = (h: number, s: number, l: number) => {
    const newRgb = hslToRgb(h, s, l);
    setHex(rgbToHex(newRgb.r, newRgb.g, newRgb.b, alpha));
  };

  // Eyedropper API
  const handleSystemEyeDropper = async () => {
    if (typeof window !== 'undefined' && 'EyeDropper' in window) {
      try {
        const eyeDropper = new (window as any).EyeDropper();
        const result = await eyeDropper.open();
        if (result?.sRGBHex) {
          updateFromHex(result.sRGBHex);
          setSavedSwatches(prev => prev.includes(result.sRGBHex) ? prev : [result.sRGBHex, ...prev.slice(0, 15)]);
        }
      } catch {
        // User canceled or denied eyedropper
      }
    } else {
      alert('Native EyeDropper is supported in Chromium-based browsers (Chrome, Edge, Opera, Antigravity IDE). For other browsers, upload an image below to sample pixels directly!');
    }
  };

  // Image file handler & palette extractor
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const url = URL.createObjectURL(file);
    setImagePreviewUrl(url);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);

      // Extract dominant palette
      try {
        const sampleW = Math.min(100, img.width);
        const sampleH = Math.min(100, img.height);
        const smallCanvas = document.createElement('canvas');
        smallCanvas.width = sampleW;
        smallCanvas.height = sampleH;
        const sCtx = smallCanvas.getContext('2d');
        if (sCtx) {
          sCtx.drawImage(img, 0, 0, sampleW, sampleH);
          const imgData = sCtx.getImageData(0, 0, sampleW, sampleH).data;
          const colorCounts: Record<string, number> = {};

          for (let i = 0; i < imgData.length; i += 16) {
            const r = imgData[i]!;
            const g = imgData[i + 1]!;
            const b = imgData[i + 2]!;
            const a = imgData[i + 3]!;
            if (a < 128) continue;
            // Quantize to reduce near-duplicates
            const qr = Math.round(r / 32) * 32;
            const qg = Math.round(g / 32) * 32;
            const qb = Math.round(b / 32) * 32;
            const hexKey = rgbToHex(qr, qg, qb);
            colorCounts[hexKey] = (colorCounts[hexKey] || 0) + 1;
          }

          const sorted = Object.entries(colorCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8)
            .map(([c]) => c);

          if (sorted.length > 0) {
            setExtractedPalette(sorted);
            updateFromHex(sorted[0]!);
          }
        }
      } catch {
        // Quantization fallback
      }
    };
    img.src = url;
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = Math.floor((e.clientX - rect.left) * scaleX);
    const y = Math.floor((e.clientY - rect.top) * scaleY);

    if (x >= 0 && x < canvas.width && y >= 0 && y < canvas.height) {
      const pixel = ctx.getImageData(x, y, 1, 1).data;
      const sampledHex = rgbToHex(pixel[0]!, pixel[1]!, pixel[2]!);
      setHoverColor(sampledHex);
    }
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (hoverColor) {
      updateFromHex(hoverColor);
      setSavedSwatches(prev => prev.includes(hoverColor) ? prev : [hoverColor, ...prev.slice(0, 15)]);
    }
  };

  // Harmonies generator
  const harmonies = React.useMemo(() => {
    const h = hsl.h;
    const s = hsl.s;
    const l = hsl.l;

    const makeColor = (degOffset: number, sMod = 0, lMod = 0) => {
      const targetH = (h + degOffset + 360) % 360;
      const targetS = clamp(s + sMod, 0, 100);
      const targetL = clamp(l + lMod, 0, 100);
      const rgbVal = hslToRgb(targetH, targetS, targetL);
      return rgbToHex(rgbVal.r, rgbVal.g, rgbVal.b);
    };

    return {
      complementary: [hex, makeColor(180)],
      analogous: [makeColor(-30), hex, makeColor(30)],
      triadic: [hex, makeColor(120), makeColor(240)],
      tetradic: [hex, makeColor(90), makeColor(180), makeColor(270)],
      splitComplementary: [hex, makeColor(150), makeColor(210)],
      monochromatic: [
        makeColor(0, 0, -30),
        makeColor(0, 0, -15),
        hex,
        makeColor(0, 0, 15),
        makeColor(0, 0, 30),
      ],
    };
  }, [hex, hsl]);

  // Shades and Tints
  const shadesAndTints = React.useMemo(() => {
    const steps = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
    const tints = steps.map(pct => {
      const r = Math.round(rgb.r + (255 - rgb.r) * pct);
      const g = Math.round(rgb.g + (255 - rgb.g) * pct);
      const b = Math.round(rgb.b + (255 - rgb.b) * pct);
      return rgbToHex(r, g, b);
    });
    const shades = steps.map(pct => {
      const r = Math.round(rgb.r * (1 - pct));
      const g = Math.round(rgb.g * (1 - pct));
      const b = Math.round(rgb.b * (1 - pct));
      return rgbToHex(r, g, b);
    });
    return { tints: tints.reverse(), shades };
  }, [rgb]);

  const hexCode = hex.toUpperCase();
  const rgbString = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const rgbaString = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
  const hslString = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
  const hslaString = `hsla(${hsl.h}, ${hsl.s}%, ${hsl.l}%, ${alpha})`;
  const hsvString = `hsv(${hsv.h}, ${hsv.s}%, ${hsv.v}%)`;
  const cmykString = `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`;
  const cssVarString = `--color-primary: ${hexCode};`;
  const tailwindString = `'primary': '${hexCode}',`;

  return (
    <div className="space-y-6">
      {/* Top Banner / Hero Swatch Header */}
      <div className="rounded-3xl border hairline-border bg-canvas/90 p-5 md:p-6 shadow-2xl backdrop-blur-md">
        <div className="flex flex-col md:flex-row items-center gap-6">
          {/* Main Interactive Swatch Box */}
          <div className="relative group w-full md:w-56 h-36 md:h-44 rounded-2xl border hairline-border shadow-inner overflow-hidden flex flex-col justify-end p-4 transition-all"
            style={{ backgroundColor: alpha < 1 ? rgbaString : hexCode }}>
            {/* Opacity checkerboard pattern underneath */}
            <div className="absolute inset-0 -z-10 opacity-20"
              style={{
                backgroundImage: 'repeating-conic-gradient(#808080 0% 25%, transparent 0% 50%)',
                backgroundSize: '16px 16px'
              }} />

            <div className="bg-canvas/80 backdrop-blur-md rounded-xl p-2.5 border hairline-border flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-ivory tracking-wide">{hexCode}</span>
              <button
                type="button"
                onClick={() => copyText(hexCode, 'hero-hex')}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-gold hover:text-ivory transition-colors">
                {copiedFormat === 'hero-hex' ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                {copiedFormat === 'hero-hex' ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          {/* Quick Metrics & Native Color Picker */}
          <div className="flex-1 w-full space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-ivory flex items-center gap-2">
                  <Palette className="h-5 w-5 text-gold" />
                  Color Studio & Eyedropper
                </h2>
                <p className="text-xs text-muted">
                  Interactive visual color picker, screen eyedropper, image palette extractor & WCAG contrast.
                </p>
              </div>

              {/* Action Buttons: Native Eyedropper & Color Input */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSystemEyeDropper}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gold/15 text-gold border hairline-border hover:bg-gold/25 font-semibold text-xs transition-colors shadow-sm"
                  title="Pick color from any open window or screen (Chrome/Edge)">
                  <Pipette className="h-4 w-4" />
                  Screen Eyedropper
                </button>

                <label className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface border hairline-border hover:border-gold cursor-pointer text-xs font-semibold text-ivory transition-colors">
                  <input
                    type="color"
                    value={hex.slice(0, 7)}
                    onChange={(e) => updateFromHex(e.target.value)}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" />
                  <Sliders className="h-4 w-4 text-gold" />
                  Native Picker
                </label>

                <button
                  type="button"
                  onClick={() => {
                    if (!savedSwatches.includes(hexCode)) {
                      setSavedSwatches([hexCode, ...savedSwatches.slice(0, 15)]);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-surface border hairline-border hover:border-gold text-xs font-semibold text-ivory transition-colors"
                  title="Save current color">
                  <Plus className="h-3.5 w-3.5 text-gold" />
                  Pin
                </button>
              </div>
            </div>

            {/* Quick Contrast Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              <div className="rounded-xl border hairline-border bg-surface/50 p-2 text-center">
                <div className="text-[10px] text-muted font-medium">Luminance</div>
                <div className="font-mono text-xs font-bold text-ivory">{(lum * 100).toFixed(1)}%</div>
              </div>
              <div className="rounded-xl border hairline-border bg-surface/50 p-2 text-center">
                <div className="text-[10px] text-muted font-medium flex items-center justify-center gap-1">
                  <Sun className="h-3 w-3 text-gold" /> vs White
                </div>
                <div className="font-mono text-xs font-bold text-ivory">
                  {contrastWhite.toFixed(2)}:1
                  <span className={`ml-1 text-[10px] ${contrastWhite >= 4.5 ? 'text-emerald-400 font-bold' : 'text-rose-400'}`}>
                    {contrastWhite >= 7 ? 'AAA' : contrastWhite >= 4.5 ? 'AA' : 'Fail'}
                  </span>
                </div>
              </div>
              <div className="rounded-xl border hairline-border bg-surface/50 p-2 text-center">
                <div className="text-[10px] text-muted font-medium flex items-center justify-center gap-1">
                  <Moon className="h-3 w-3 text-muted" /> vs Black
                </div>
                <div className="font-mono text-xs font-bold text-ivory">
                  {contrastBlack.toFixed(2)}:1
                  <span className={`ml-1 text-[10px] ${contrastBlack >= 4.5 ? 'text-emerald-400 font-bold' : 'text-rose-400'}`}>
                    {contrastBlack >= 7 ? 'AAA' : contrastBlack >= 4.5 ? 'AA' : 'Fail'}
                  </span>
                </div>
              </div>
              <div className="rounded-xl border hairline-border bg-surface/50 p-2 text-center">
                <div className="text-[10px] text-muted font-medium">Opacity</div>
                <div className="font-mono text-xs font-bold text-gold">{Math.round(alpha * 100)}%</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b hairline-border gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('studio')}
          className={`pb-2.5 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'studio'
              ? 'border-gold text-gold'
              : 'border-transparent text-muted hover:text-ivory'
          }`}>
          <Sliders className="h-3.5 w-3.5" />
          Color Sliders & Formats
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('image')}
          className={`pb-2.5 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'image'
              ? 'border-gold text-gold'
              : 'border-transparent text-muted hover:text-ivory'
          }`}>
          <ImageIcon className="h-3.5 w-3.5" />
          Image Eyedropper & Palette
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('harmonies')}
          className={`pb-2.5 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'harmonies'
              ? 'border-gold text-gold'
              : 'border-transparent text-muted hover:text-ivory'
          }`}>
          <Sparkles className="h-3.5 w-3.5" />
          Color Harmonies
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('shades')}
          className={`pb-2.5 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'shades'
              ? 'border-gold text-gold'
              : 'border-transparent text-muted hover:text-ivory'
          }`}>
          <Layers className="h-3.5 w-3.5" />
          Tints & Shades
        </button>
      </div>

      {/* TAB 1: STUDIO & SLIDERS */}
      {activeTab === 'studio' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Direct Sliders & Manual Inputs */}
          <div className="lg:col-span-7 space-y-5 rounded-2xl border hairline-border bg-canvas/70 p-5">
            <h3 className="text-sm font-bold text-ivory flex items-center gap-2">
              <Sliders className="h-4 w-4 text-gold" />
              Fine-Tuning Controls
            </h3>

            {/* Hue Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted font-medium">Hue (H)</span>
                <span className="font-mono text-ivory font-bold">{hsl.h}°</span>
              </div>
              <input
                type="range"
                min="0"
                max="360"
                value={hsl.h}
                onChange={(e) => updateFromHsl(Number(e.target.value), hsl.s, hsl.l)}
                className="w-full h-3 rounded-lg appearance-none cursor-pointer"
                style={{
                  background: 'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)'
                }} />
            </div>

            {/* Saturation Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted font-medium">Saturation (S)</span>
                <span className="font-mono text-ivory font-bold">{hsl.s}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={hsl.s}
                onChange={(e) => updateFromHsl(hsl.h, Number(e.target.value), hsl.l)}
                className="w-full h-3 rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, hsl(${hsl.h}, 0%, ${hsl.l}%), hsl(${hsl.h}, 100%, ${hsl.l}%))`
                }} />
            </div>

            {/* Lightness Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted font-medium">Lightness (L)</span>
                <span className="font-mono text-ivory font-bold">{hsl.l}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={hsl.l}
                onChange={(e) => updateFromHsl(hsl.h, hsl.s, Number(e.target.value))}
                className="w-full h-3 rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #000000, hsl(${hsl.h}, ${hsl.s}%, 50%), #ffffff)`
                }} />
            </div>

            {/* Opacity Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted font-medium">Opacity / Alpha (A)</span>
                <span className="font-mono text-ivory font-bold">{Math.round(alpha * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={alpha}
                onChange={(e) => {
                  const newA = Number(e.target.value);
                  setAlpha(newA);
                  setHex(rgbToHex(rgb.r, rgb.g, rgb.b, newA));
                }}
                className="w-full h-3 rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, transparent, ${hex.slice(0, 7)})`
                }} />
            </div>

            {/* RGB Direct Numeric Channels */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-rose-400">Red (R)</label>
                <input
                  type="number"
                  min="0"
                  max="255"
                  value={rgb.r}
                  onChange={(e) => updateFromRgb(Number(e.target.value), rgb.g, rgb.b)}
                  className="w-full rounded-xl border hairline-border bg-surface px-3 py-1.5 font-mono text-xs text-ivory focus:border-gold outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-emerald-400">Green (G)</label>
                <input
                  type="number"
                  min="0"
                  max="255"
                  value={rgb.g}
                  onChange={(e) => updateFromRgb(rgb.r, Number(e.target.value), rgb.b)}
                  className="w-full rounded-xl border hairline-border bg-surface px-3 py-1.5 font-mono text-xs text-ivory focus:border-gold outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-sky-400">Blue (B)</label>
                <input
                  type="number"
                  min="0"
                  max="255"
                  value={rgb.b}
                  onChange={(e) => updateFromRgb(rgb.r, rgb.g, Number(e.target.value))}
                  className="w-full rounded-xl border hairline-border bg-surface px-3 py-1.5 font-mono text-xs text-ivory focus:border-gold outline-none" />
              </div>
            </div>

            {/* Preset Color Swatches */}
            <div className="space-y-2 pt-2">
              <span className="text-xs font-semibold text-muted">Curated Palette Swatches</span>
              <div className="flex flex-wrap gap-2">
                {BRAND_PALETTES.map((p) => (
                  <button
                    key={p.hex}
                    type="button"
                    onClick={() => updateFromHex(p.hex)}
                    style={{ backgroundColor: p.hex }}
                    className={`h-7 w-7 rounded-lg border transition-transform hover:scale-110 shadow-sm ${
                      hexCode.startsWith(p.hex) ? 'ring-2 ring-gold scale-105 border-ivory' : 'hairline-border'
                    }`}
                    title={`${p.name} (${p.hex})`} />
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Code Formats & Ready-to-Copy Snippets */}
          <div className="lg:col-span-5 space-y-3 rounded-2xl border hairline-border bg-canvas/70 p-5">
            <h3 className="text-sm font-bold text-ivory flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Copy className="h-4 w-4 text-gold" />
                Color Codes & Export
              </span>
            </h3>

            {/* Formats list */}
            {[
              { id: 'hex', label: 'HEX', val: hexCode },
              { id: 'rgb', label: alpha < 1 ? 'RGBA' : 'RGB', val: alpha < 1 ? rgbaString : rgbString },
              { id: 'hsl', label: alpha < 1 ? 'HSLA' : 'HSL', val: alpha < 1 ? hslaString : hslString },
              { id: 'hsv', label: 'HSV', val: hsvString },
              { id: 'cmyk', label: 'CMYK', val: cmykString },
              { id: 'css', label: 'CSS Variable', val: cssVarString },
              { id: 'tw', label: 'Tailwind Config', val: tailwindString },
            ].map((fmt) => (
              <div
                key={fmt.id}
                className="flex items-center justify-between rounded-xl border hairline-border bg-surface px-3 py-2 text-xs">
                <span className="font-medium text-muted w-24 text-[11px]">{fmt.label}</span>
                <span className="font-mono text-ivory font-semibold truncate flex-1 pr-2 text-left">
                  {fmt.val}
                </span>
                <button
                  type="button"
                  onClick={() => copyText(fmt.val, fmt.id)}
                  className="inline-flex items-center gap-1 rounded-md bg-canvas px-2 py-1 text-[11px] font-medium text-gold hover:text-ivory transition-colors border hairline-border">
                  {copiedFormat === fmt.id ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  {copiedFormat === fmt.id ? 'Copied' : 'Copy'}
                </button>
              </div>
            ))}

            {/* Pinned Swatches Container */}
            <div className="pt-3 border-t hairline-border space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-ivory">Saved & Pinned Swatches ({savedSwatches.length})</span>
                {savedSwatches.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSavedSwatches([])}
                    className="text-[11px] text-muted hover:text-rose-400 transition-colors">
                    Clear
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {savedSwatches.map((sw, i) => (
                  <button
                    key={`${sw}-${i}`}
                    type="button"
                    onClick={() => updateFromHex(sw)}
                    style={{ backgroundColor: sw }}
                    className="h-7 w-7 rounded-lg border hairline-border shadow transition-transform hover:scale-110 relative group"
                    title={sw} />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: IMAGE EYEDROPPER & PALETTE EXTRACTOR */}
      {activeTab === 'image' && (
        <div className="space-y-6 rounded-2xl border hairline-border bg-canvas/70 p-5">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-ivory flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-gold" />
                Sample Pixels from Any Image
              </h3>
              <p className="text-xs text-muted">
                Upload or drag any photo, artwork, or screenshot. Move your mouse over pixels to inspect and click to pick!
              </p>
            </div>

            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gold text-canvas font-bold text-xs hover:bg-gold/90 transition-colors cursor-pointer shadow-md">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden" />
              Upload Image (PNG, JPG, WebP)
            </label>
          </div>

          {/* Canvas or Empty State */}
          <div className="relative rounded-2xl border hairline-border bg-surface/30 min-h-[300px] flex items-center justify-center p-4 overflow-hidden">
            {imagePreviewUrl ? (
              <div className="relative inline-block max-w-full overflow-auto">
                <canvas
                  ref={canvasRef}
                  onMouseMove={handleCanvasMouseMove}
                  onClick={handleCanvasClick}
                  className="max-h-[480px] max-w-full rounded-xl cursor-crosshair shadow-lg object-contain" />

                {/* Hover indicator pill */}
                {hoverColor && (
                  <div className="absolute top-3 right-3 rounded-xl border hairline-border bg-canvas/90 backdrop-blur-md px-3 py-1.5 flex items-center gap-2 shadow-lg">
                    <div
                      className="h-4 w-4 rounded-md border hairline-border shadow-sm"
                      style={{ backgroundColor: hoverColor }} />
                    <span className="font-mono text-xs font-bold text-ivory">{hoverColor}</span>
                    <span className="text-[10px] text-gold">(Click to pick)</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 space-y-3">
                <div className="h-12 w-12 rounded-2xl bg-surface border hairline-border flex items-center justify-center mx-auto text-gold">
                  <ImageIcon className="h-6 w-6" />
                </div>
                <p className="text-sm font-medium text-ivory">No image uploaded yet</p>
                <p className="text-xs text-muted max-w-md mx-auto">
                  Click the button above to upload an image from your device. You can then pick any pixel color or extract a full color palette with 1 click.
                </p>
              </div>
            )}
          </div>

          {/* Extracted Palette Section */}
          {extractedPalette.length > 0 && (
            <div className="space-y-3 pt-3 border-t hairline-border">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-ivory flex items-center gap-2">
                  <Palette className="h-3.5 w-3.5 text-gold" />
                  Auto-Extracted Dominant Palette from Image ({extractedPalette.length} Colors)
                </h4>
                <button
                  type="button"
                  onClick={() => copyText(JSON.stringify(extractedPalette, null, 2), 'extracted-json')}
                  className="text-xs text-gold hover:text-ivory inline-flex items-center gap-1 transition-colors">
                  {copiedFormat === 'extracted-json' ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  {copiedFormat === 'extracted-json' ? 'Copied JSON' : 'Export JSON'}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
                {extractedPalette.map((col, idx) => (
                  <button
                    key={`${col}-${idx}`}
                    type="button"
                    onClick={() => updateFromHex(col)}
                    className="group flex flex-col rounded-xl border hairline-border bg-surface p-2 text-left hover:border-gold transition-all">
                    <div
                      className="h-14 w-full rounded-lg mb-2 border hairline-border shadow-inner"
                      style={{ backgroundColor: col }} />
                    <span className="font-mono text-[11px] font-bold text-ivory group-hover:text-gold">{col}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: HARMONIES */}
      {activeTab === 'harmonies' && (
        <div className="space-y-6 rounded-2xl border hairline-border bg-canvas/70 p-5">
          <div>
            <h3 className="text-sm font-bold text-ivory flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-gold" />
              Calculated Color Harmonies
            </h3>
            <p className="text-xs text-muted">
              Scientifically generated color combinations derived from the 360° color wheel. Click any swatch to load it.
            </p>
          </div>

          <div className="space-y-5">
            {[
              { title: 'Complementary (180°)', desc: 'Opposite on color wheel; high energy and maximum visual contrast.', colors: harmonies.complementary },
              { title: 'Analogous (-30°, +30°)', desc: 'Adjacent colors on the wheel; cohesive, serene, and natural.', colors: harmonies.analogous },
              { title: 'Triadic (120°, 240°)', desc: 'Equally spaced around wheel; vibrant balance even when pale.', colors: harmonies.triadic },
              { title: 'Tetradic / Square (90°, 180°, 270°)', desc: 'Two complementary pairs; rich palette with great variety.', colors: harmonies.tetradic },
              { title: 'Split-Complementary (150°, 210°)', desc: 'Base color plus two adjacent to its complement; high contrast with less tension.', colors: harmonies.splitComplementary },
              { title: 'Monochromatic', desc: 'Different lightness and saturation levels of the exact same hue.', colors: harmonies.monochromatic },
            ].map((harm, idx) => (
              <div key={idx} className="rounded-xl border hairline-border bg-surface/50 p-4 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-xs font-bold text-ivory">{harm.title}</span>
                  <span className="text-[11px] text-muted">{harm.desc}</span>
                </div>
                <div className="flex flex-wrap gap-3 pt-1">
                  {harm.colors.map((c, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => updateFromHex(c)}
                      className="group flex items-center gap-2 rounded-xl border hairline-border bg-surface px-2.5 py-1.5 hover:border-gold transition-all">
                      <div className="h-6 w-6 rounded-lg border hairline-border shadow-inner" style={{ backgroundColor: c }} />
                      <span className="font-mono text-xs font-semibold text-ivory group-hover:text-gold">{c}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SHADES & TINTS */}
      {activeTab === 'shades' && (
        <div className="space-y-6 rounded-2xl border hairline-border bg-canvas/70 p-5">
          <div>
            <h3 className="text-sm font-bold text-ivory flex items-center gap-2">
              <Layers className="h-4 w-4 text-gold" />
              Tints (Lightened) & Shades (Darkened)
            </h3>
            <p className="text-xs text-muted">
              Precise 10% step increments of your active color blended with white (tints) and black (shades).
            </p>
          </div>

          {/* Tints */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-ivory">Tints (+ White)</span>
            <div className="grid grid-cols-2 sm:grid-cols-5 md:grid-cols-9 gap-2">
              {shadesAndTints.tints.map((c, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => updateFromHex(c)}
                  className="group flex flex-col rounded-xl border hairline-border bg-surface p-2 hover:border-gold transition-all text-left">
                  <div className="h-10 w-full rounded-lg mb-1.5 border hairline-border" style={{ backgroundColor: c }} />
                  <span className="font-mono text-[10px] font-bold text-ivory group-hover:text-gold">{c}</span>
                  <span className="text-[9px] text-muted">+{ (idx + 1) * 10 }%</span>
                </button>
              ))}
            </div>
          </div>

          {/* Shades */}
          <div className="space-y-2 pt-2">
            <span className="text-xs font-bold text-ivory">Shades (+ Black)</span>
            <div className="grid grid-cols-2 sm:grid-cols-5 md:grid-cols-9 gap-2">
              {shadesAndTints.shades.map((c, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => updateFromHex(c)}
                  className="group flex flex-col rounded-xl border hairline-border bg-surface p-2 hover:border-gold transition-all text-left">
                  <div className="h-10 w-full rounded-lg mb-1.5 border hairline-border" style={{ backgroundColor: c }} />
                  <span className="font-mono text-[10px] font-bold text-ivory group-hover:text-gold">{c}</span>
                  <span className="text-[9px] text-muted">-{ (idx + 1) * 10 }%</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
