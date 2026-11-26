'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import { Copy, Check, Download, RotateCcw, Play, Sparkles, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@600tools/tool-registry';
import { executeToolDispatch, type ToolResult } from '@600tools/tool-core';

const MediaToolWorkbench = dynamic(() => import('./MediaToolWorkbench').then((m) => m.MediaToolWorkbench), { ssr: false });
const PdfStudioWorkbench = dynamic(() => import('./PdfStudioWorkbench').then((m) => m.PdfStudioWorkbench), { ssr: false });
const OcrStudioWorkbench = dynamic(() => import('./OcrStudioWorkbench').then((m) => m.OcrStudioWorkbench), { ssr: false });
const FakeDataWorkbench = dynamic(() => import('./FakeDataWorkbench').then((m) => m.FakeDataWorkbench), { ssr: false });
const GameWorkbench = dynamic(() => import('./GameWorkbench').then((m) => m.GameWorkbench), { ssr: false });
const AudioVideoWorkbench = dynamic(() => import('./AudioVideoWorkbench').then((m) => m.AudioVideoWorkbench), { ssr: false });
const InteractiveUtilityWorkbench = dynamic(() => import('./InteractiveUtilityWorkbench').then((m) => m.InteractiveUtilityWorkbench), { ssr: false });
import { ColorStudioWorkbench } from './ColorStudioWorkbench';

const SAMPLES: Record<string, string> = {
  'json-formatter': '{"brand":"900 Tools","parent":"AnantGrow","features":["fast","private","local"],"count":705}',
  'json-yaml': '{"service":"600tools","canonical":"https://tools.anantgrow.com","port":3000}',
  'json-to-ts': '{"id":101,"name":"AnantGrow","verified":true}',
  'json-to-zod': '{"email":"founder@anantgrow.com","plan":"pro","seats":5}',
  'jwt-decoder': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzYwMCIsIm5hbWUiOiJBbmFudEdyb3cifQ.demo',
  'base64': 'Infinite Tools. Infinite Possibilities.',
  'url-codec': 'https://tools.anantgrow.com/tools?q=json formatter',
  'html-escape': '<div class="gold">900 Tools & AnantGrow</div>',
  'regex-tester': 'Order #1042 confirmed. Order #1043 pending.',
  'cidr-calc': '192.168.10.0/24',
  'chmod-calc': '755',
  'css-minifier': 'body {\n  background: #101116;\n  color: #F6F0E5;\n}',
  'sql-formatter': 'select id, name, email from users where active = 1 order by id desc limit 20',
  'tailwind-scale': '#D9B76E',
  'curl-to-fetch': 'curl -X POST -H "Content-Type: application/json" https://tools.anantgrow.com/api/health',
  'cron-preview': '0 9 * * 1-5',
  'toml-to-json': '[brand]\nname = "900 Tools"\nversion = 2\nactive = true',
  'sri-hash': 'console.log("900 Tools");',
  'bitwise-calc': '42',
  'http-status': '404',
  'word-counter': '900 Tools is a privacy-first utilities platform powered by AnantGrow.',
  'case-converter': 'anantgrow_royal_obsidian_theme',
  'unicode-font': '900 Tools by AnantGrow',
  'slug-generator': '900 Tools by AnantGrow — Fast & Private Utilities!',
  'line-cleaner': 'apple\nbanana\napple\n  cherry  ',
  'text-diff': 'line 1\nline 2\nline 3',
  'nato-phonetic': '900TOOLS',
  'email-validator': 'team@anantgrow.com, test@mailinator.com, bad-email',
  'markdown-toc': '# 900 Tools\n## Architecture\n### Security',
  'stats-calc': '12, 18, 22, 25, 29, 34, 40',
  'prime-gcd': '12, 18, 24',
  'roman-numeral': '2026',
  'linear-regression': '1, 2\n2, 4\n3, 6\n4, 8',
  'qr-generator': 'https://tools.anantgrow.com',
  'epoch-converter': '1764055875',
  'csv-json': 'name,category\nJSON Formatter,developer\nGST Calculator,calculator',
  'ndjson-csv': '{"name":"JSON Formatter","cat":"developer"}\n{"name":"GST Calculator","cat":"calculator"}',
  'xml-sitemap': 'https://tools.anantgrow.com/\nhttps://tools.anantgrow.com/tools',
  'robots-linter': 'User-agent: *\nDisallow: /admin\nAllow: /',
  'keyword-density': '600tools builds fast privacy-first tools and seo utilities for modern teams.',
};

function getInitialSample(tool: ToolDefinition): string {
  const s = tool.slug.toLowerCase();
  if (s.includes('k8s-yaml')) return 'apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: web-900tools';
  if (s.includes('github-actions')) return 'on: [push]\njobs:\n  test:\n    runs-on: ubuntu-latest';
  if (s.includes('dockerfile')) return 'FROM node:22-alpine\nWORKDIR /app\nCOPY . .\nUSER node';
  if (s.includes('http-header')) return 'Content-Type: application/json\nCache-Control: public, max-age=3600';
  if (s.includes('semver')) return 'v1.10.0\nv1.2.1\nv2.0.0\nv1.2.0';
  if (s.includes('env-secret') || s.includes('env-validator')) return 'DATABASE_URL=postgres://user:supersecret@localhost/db\nPORT=3000';
  if (s.includes('hex-rgb-hsl') || s === 'hex-to-rgb' || s === 'hex-converter') return '#D9B76E';
  if (s === 'rgb-to-hex') return '217, 183, 110';
  if (s.includes('js-beautifier') || s.includes('js-minifier')) return 'function greet(name){return "Hello "+name;}';
  if (s.includes('xml-formatter') || s === 'xml-json') return '<root><brand>900 Tools</brand><live>true</live></root>';
  if (s === 'json-xml' || s.includes('json-flatten') || s.includes('json-schema')) return '{"app":{"name":"900 Tools","active":true}}';
  if (s === 'docker-run-to-compose') return 'docker run -d -p 3000:3000 --name 600tools node:22-alpine';
  if (s === 'markdown-table-generator' || s.includes('ascii-table') || s.includes('ascii-box')) return 'Name,Role,Status\n900 Tools,Platform,Live\nAnantGrow,Studio,Active';
  if (s === 'svg-to-data-uri') return '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><circle cx="12" cy="12" r="10" fill="#D9B76E"/></svg>';
  if (s === 'postgres-ts-mapper') return 'id SERIAL PRIMARY KEY\nemail VARCHAR(255) NOT NULL\ncreated_at TIMESTAMP';
  if (s === 'crypto-validator') return '0x742d35Cc6634C0532925a3b844Bc454e4438f44e';
  if (s === 'scientific-calculator' || s === 'math-solver') return 'sqrt(144) + 2^5';
  if (s === 'morse-code-translator') return 'SOS 900TOOLS';
  if (s === 'number-to-words') return '2026';
  if (s === 'leap-year' || s === 'leap-year-checker') return '2028';
  if (s === 'hijri-date-converter' || s === 'week-number') return '2026-11-25';
  if (s.includes('user-agent')) return 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0.0.0 Safari/537.36';
  if (s.includes('cookie-samesite') || s.includes('cookie-audit')) return 'session=abc123; Secure; HttpOnly; SameSite=Strict';
  if (s.includes('remove-html')) return '<p>Hello <strong>900 Tools</strong> by AnantGrow!</p>';
  if (s.includes('extract-urls')) return 'Visit https://tools.anantgrow.com or email support@anantgrow.com';
  if (s.includes('canonical-url')) return 'https://tools.anantgrow.com/tools?utm_source=x&id=42';
  if (s.includes('nginx-redirect')) return '900tools.com';
  return SAMPLES[tool.engineId] ?? '900Tools by AnantGrow.com';
}

export function ToolWorkbench({ tool }: { tool: ToolDefinition }) {
  const s = tool.slug.toLowerCase();
  if (
    s === 'color-picker' ||
    s === 'color-palette' ||
    s.includes('color-picker') ||
    s.includes('eyedropper') ||
    (s.includes('palette') && tool.category === 'image') ||
    tool.engineId === 'color-studio'
  ) {
    return <ColorStudioWorkbench tool={tool} />;
  }

  if (s.startsWith('fake-') || tool.engineId === 'fake-data-studio') {
    return <FakeDataWorkbench tool={tool} />;
  }

  if (
    s === 'ocr-image-to-text' ||
    s === 'urdu-ocr' ||
    s === 'receipt-scanner' ||
    s.includes('-ocr') ||
    s === 'screenshot-to-text' ||
    tool.engineId === 'ocr-studio'
  ) {
    return <OcrStudioWorkbench tool={tool} />;
  }

  if (['images-to-pdf', 'pdf-merge', 'pdf-split', 'pdf-ops'].includes(tool.engineId)) {
    return <PdfStudioWorkbench tool={tool} />;
  }
  if (['image-canvas', 'file-magic-bytes'].includes(tool.engineId)) {
    return <MediaToolWorkbench tool={tool} />;
  }
  if (tool.engineId === 'game-engine') return <GameWorkbench tool={tool} />;
  if (tool.engineId === 'audio-video-engine') return <AudioVideoWorkbench tool={tool} />;
  if (tool.engineId === 'interactive-utility') return <InteractiveUtilityWorkbench tool={tool} />;

  return <CoreTextNumericWorkbench tool={tool} />;
}

function CoreTextNumericWorkbench({ tool }: { tool: ToolDefinition }) {
  const initialSample = React.useMemo(() => getInitialSample(tool), [tool]);
  const [input, setInput] = React.useState('');
  const [secondary, setSecondary] = React.useState(
    tool.engineId === 'text-diff' ? 'line 1\nline 2 edited\nline 3' : tool.engineId === 'regex-tester' ? '#\\d+' : ''
  );
  const [mode, setMode] = React.useState<string>('default');
  const [numA, setNumA] = React.useState<string>(
    tool.engineId === 'emi-calc' ? '1000000' : tool.engineId === 'sip-calc' ? '10000' : tool.engineId === 'gst-calc' ? '1000' : tool.engineId === 'bmi-calc' ? '70' : tool.engineId === 'ppf-calc' ? '150000' : tool.engineId === 'aspect-ratio' ? '1920' : '15'
  );
  const [numB, setNumB] = React.useState<string>(
    tool.engineId === 'emi-calc' ? '8.5' : tool.engineId === 'sip-calc' ? '12' : tool.engineId === 'gst-calc' ? '18' : tool.engineId === 'bmi-calc' ? '175' : tool.engineId === 'aspect-ratio' ? '1080' : '10'
  );
  const [numC, setNumC] = React.useState<string>(
    tool.engineId === 'emi-calc' ? '120' : tool.engineId === 'sip-calc' ? '10' : '5'
  );
  const [dateA, setDateA] = React.useState('2026-01-01');
  const [dateB, setDateB] = React.useState('2026-01-31');
  const [fgHex, setFgHex] = React.useState('#F6F0E5');
  const [bgHex, setBgHex] = React.useState('#101116');
  const [result, setResult] = React.useState<ToolResult | null>(null);
  const [sampleOutput, setSampleOutput] = React.useState<string>('');
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    void executeToolDispatch({
      slug: tool.slug,
      engineId: tool.engineId,
      input: initialSample,
      secondary,
      mode,
      numA: Number(numA),
      numB: Number(numB),
      numC: Number(numC),
      dateA,
      dateB,
      fgHex,
      bgHex,
    }).then((res) => {
      if (active && res.ok && res.output) setSampleOutput(res.output);
    });
    return () => { active = false; };
  }, [tool.slug, tool.engineId, initialSample]);

  const execute = React.useCallback(async () => {
  const res = await executeToolDispatch({
    slug: tool.slug,
    engineId: tool.engineId,
    input,
    secondary,
    mode,
    numA: Number(numA),
    numB: Number(numB),
    numC: Number(numC),
    dateA,
    dateB,
    fgHex,
    bgHex,
  });
  setResult(res);
}, [tool.slug, tool.engineId, input, secondary, mode, numA, numB, numC, dateA, dateB, fgHex, bgHex]);

const copyOutput = async () => {
  if (!result?.output) return;
  await navigator.clipboard.writeText(result.output);
  setCopied(true);
  setTimeout(() => setCopied(false), 1600);
};

const downloadOutput = () => {
  if (!result?.output) return;
  const blob = new Blob([result.output], { type: result.mimeType ?? 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = result.fileName ?? `${tool.slug}-output.txt`;
  a.click();
  URL.revokeObjectURL(url);
};

const isNumericOnly = !['scientific-calculator', 'math-solver', 'crypto-validator'].includes(tool.slug) &&
  (['emi-calc', 'sip-calc', 'gst-calc', 'percentage-calc', 'aspect-ratio', 'uuid-gen', 'password-generator', 'unit-converter', 'bmi-calc', 'bmr-calc', 'compound-interest', 'ppf-calc', 'break-even', 'saas-metrics', 'hra-calc', 'lorem-ipsum'].includes(tool.engineId) ||
  ['gratuity', 'cagr', 'ohms-law', 'bandwidth-transfer', 'circle-geometry', 'pythagoras', 'triangle', 'quadratic'].some((k) => tool.slug.includes(k)));
const isDateTool = tool.engineId === 'date-diff';
const isContrastTool = tool.engineId === 'wcag-contrast';
const isSvgOutput = result?.mimeType === 'image/svg+xml' && result.output?.includes('<svg');

React.useEffect(() => {
  if (isNumericOnly || isDateTool || isContrastTool || input.trim().length > 0) {
    void execute();
  } else {
    setResult(null);
  }
}, [execute, isNumericOnly, isDateTool, isContrastTool, input]);

        return (
        <div className="space-y-5">
          {isContrastTool ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-xs text-muted">Foreground Hex
                <input type="text" value={fgHex} onChange={(e) => setFgHex(e.target.value)} className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 font-mono text-sm text-ivory" />
              </label>
              <label className="block text-xs text-muted">Background Hex
                <input type="text" value={bgHex} onChange={(e) => setBgHex(e.target.value)} className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 font-mono text-sm text-ivory" />
              </label>
            </div>
          ) : isDateTool ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-xs text-muted">Start Date<input type="date" value={dateA} onChange={(e) => setDateA(e.target.value)} className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" /></label>
              <label className="block text-xs text-muted">End Date<input type="date" value={dateB} onChange={(e) => setDateB(e.target.value)} className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" /></label>
            </div>
          ) : isNumericOnly ? (
            <div className="space-y-3">
              {tool.engineId === 'gst-calc' && (
                <div className="flex flex-wrap gap-2">
                  {['5', '12', '18', '28'].map((slab) => (
                    <button key={slab} type="button" onClick={() => setNumB(slab)} className={`rounded-lg border px-3 py-1 text-xs font-medium ${numB === slab ? 'border-gold bg-gold/15 text-gold' : 'hairline-border text-muted'}`}>
                      {slab}% GST
                    </button>
                  ))}
                  <button type="button" onClick={() => setMode(mode === 'inclusive' ? 'default' : 'inclusive')} className={`rounded-lg border px-3 py-1 text-xs font-medium ${mode === 'inclusive' ? 'border-gold bg-gold/15 text-gold' : 'hairline-border text-muted'}`}>
                    {mode === 'inclusive' ? 'Mode: Inclusive (Reverse)' : 'Mode: Exclusive (+GST)'}
                  </button>
                </div>
              )}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="block text-xs text-muted">
                  {tool.engineId === 'emi-calc' ? 'Loan Principal' : tool.engineId === 'sip-calc' ? 'Monthly Investment' : tool.engineId === 'gst-calc' ? 'Amount' : tool.engineId === 'bmi-calc' || tool.engineId === 'bmr-calc' ? 'Weight (kg)' : tool.engineId === 'ppf-calc' ? 'Yearly Deposit' : tool.engineId === 'aspect-ratio' ? 'Width (px)' : tool.engineId === 'uuid-gen' ? 'Count (1–500)' : tool.engineId === 'password-generator' ? 'Password Length' : tool.slug.includes('ohms') ? 'Voltage (V)' : tool.slug.includes('bandwidth') ? 'File Size (MB)' : tool.slug.includes('circle') ? 'Radius' : 'Primary Value'}
                  <input type="number" step="any" value={numA} onChange={(e) => setNumA(e.target.value)} className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" />
                </label>
                {!['uuid-gen', 'password-generator', 'unit-converter', 'lorem-ipsum'].includes(tool.engineId) && !tool.slug.includes('circle') && (
                  <label className="block text-xs text-muted">
                    {tool.engineId === 'emi-calc' ? 'Annual Interest (%)' : tool.engineId === 'sip-calc' ? 'Expected Return (% p.a.)' : tool.engineId === 'gst-calc' ? 'GST Rate (%)' : tool.engineId === 'bmi-calc' || tool.engineId === 'bmr-calc' ? 'Height (cm)' : tool.engineId === 'aspect-ratio' ? 'Height (px)' : tool.slug.includes('ohms') ? 'Current (A)' : tool.slug.includes('bandwidth') ? 'Speed (Mbps)' : 'Secondary Value'}
                    <input type="number" step="any" value={numB} onChange={(e) => setNumB(e.target.value)} className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" />
                  </label>
                )}
                {(['emi-calc', 'sip-calc', 'bmr-calc', 'compound-interest', 'ppf-calc', 'break-even', 'saas-metrics', 'hra-calc'].includes(tool.engineId) || tool.slug.includes('cagr') || tool.slug.includes('gratuity') || tool.slug.includes('quadratic')) && (
                  <label className="block text-xs text-muted">
                    {tool.engineId === 'emi-calc' ? 'Tenure (Months)' : tool.engineId === 'bmr-calc' ? 'Age (Years)' : 'Years / Parameter 3'}
                    <input type="number" step="any" value={numC} onChange={(e) => setNumC(e.target.value)} className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 text-sm text-ivory" />
                  </label>
                )}
              </div>
            </div>
          ) : (
        <div className="space-y-3">
          {['regex-tester', 'text-diff', 'hmac-generator', 'meta-og', 'utm-builder', 'upi-qr', 'business-doc', 'robots-linter', 'json-ld'].includes(tool.engineId) && (
            <label className="block text-xs text-muted">
              {tool.engineId === 'regex-tester' ? 'Regex Pattern' : tool.engineId === 'text-diff' ? 'Comparison Text (B)' : tool.engineId === 'hmac-generator' ? 'Secret Key' : tool.engineId === 'meta-og' ? 'Meta Description' : tool.engineId === 'utm-builder' ? 'UTM Source' : tool.engineId === 'upi-qr' ? 'Payee Name' : tool.engineId === 'robots-linter' ? 'Path to Test (e.g. /admin)' : 'Client / Secondary Value'}
              <input type="text" value={secondary} onChange={(e) => setSecondary(e.target.value)} className="mt-1 w-full rounded-lg border hairline-border bg-elevated px-3 py-2 font-mono text-sm text-ivory" />
            </label>
          )}
          <label className="block text-xs text-muted">{tool.inputLabel ?? 'Input'}
            <textarea
              rows={5}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={initialSample}
              className="mt-1 w-full rounded-xl border hairline-border bg-elevated p-3.5 font-mono text-sm text-ivory placeholder:text-muted/60 focus:border-gold"
            />
          </label>
        </div>
      )}

        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={() => void execute()} className="inline-flex h-10 items-center gap-2 rounded-lg bg-gold px-4 text-sm font-semibold text-gold-ink hover:bg-gold-hover">
            <Play className="h-3.5 w-3.5" aria-hidden="true" /> Run
          </button>
          <button type="button" onClick={() => setInput(initialSample)} className="inline-flex h-10 items-center gap-1.5 rounded-lg border hairline-border bg-elevated px-3.5 text-xs font-medium text-ivory">
            <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" /> Load Example
          </button>
          <button type="button" onClick={() => { setInput(''); setResult(null); }} className="inline-flex h-10 items-center gap-1.5 rounded-lg border hairline-border bg-elevated px-3.5 text-xs font-medium text-muted hover:text-ivory">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Clear
          </button>
        </div>

        {!result && !isNumericOnly && !isDateTool && !isContrastTool && (
          <div className="rounded-xl border hairline-border bg-canvas/40 p-4 space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              {tool.outputLabel ?? 'Output'}
            </span>
            <pre className="max-h-48 overflow-auto whitespace-pre-wrap font-mono text-xs text-muted/65">
              {sampleOutput || initialSample}
            </pre>
          </div>
        )}

        {result && !result.ok && (
          <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" /><span>{result.error}</span>
          </div>
        )}

              { result?.ok && (
                <div className="space-y-3 rounded-xl border hairline-border bg-canvas/70 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-gold">{tool.outputLabel ?? 'Result'}</span>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={copyOutput} className="inline-flex h-8 items-center gap-1.5 rounded-md border hairline-border bg-surface px-2.5 text-xs font-medium text-ivory">
                        {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-gold" />}
                        {copied ? 'Copied' : 'Copy'}
                      </button>
                      <button type="button" onClick={downloadOutput} className="inline-flex h-8 items-center gap-1.5 rounded-md border hairline-border bg-surface px-2.5 text-xs font-medium text-ivory">
                        <Download className="h-3.5 w-3.5 text-gold" /> Download
                      </button>
                    </div>
                  </div>
                  {isSvgOutput ? (
                    <div className="flex flex-col items-center gap-3 rounded-lg bg-white p-6">
                      <div dangerouslySetInnerHTML={{ __html: result.output! }} />
                      {typeof result.data?.uri === 'string' && <p className="break-all font-mono text-xs text-neutral-700">{result.data.uri}</p>}
                    </div>
                  ) : (
                    <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-surface p-3.5 font-mono text-xs leading-relaxed text-ivory">{result.output}</pre>
              )}
          </div>
        )}
  </div>
);
}
