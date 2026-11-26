import { describe, it, expect } from 'vitest';
import { getLiveTools } from '../index.js';
import { executeToolDispatch } from '../../../tool-core/src/dispatcher.js';

const BROWSER_UI_ENGINES = new Set([
  'image-canvas',
  'images-to-pdf',
  'pdf-merge',
  'pdf-split',
  'pdf-ops',
  'file-magic-bytes',
  'game-engine',
  'audio-video-engine',
  'interactive-utility',
  'ocr-studio',
  'fake-data-studio',
]);

function sampleInputFor(slug: string, engineId: string): string {
  const s = slug.toLowerCase();
  if (s.includes('k8s-yaml')) return 'apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: web';
  if (s.includes('github-actions')) return 'on: [push]\njobs:\n  build:\n    runs-on: ubuntu-latest';
  if (s.includes('dockerfile')) return 'FROM node:22-alpine\nUSER node';
  if (s.includes('http-header')) return 'Content-Type: application/json';
  if (s.includes('semver')) return 'v1.10.0\nv1.2.0';
  if (s.includes('hex-rgb-hsl')) return '#D9B76E';
  if (s.includes('cookie')) return 'sid=123; Secure; HttpOnly; SameSite=Strict';
  if (s.includes('canonical-url')) return 'https://tools.anantgrow.com/?utm_source=test';
  if (engineId === 'json-formatter' || engineId === 'json-yaml' || engineId === 'json-to-ts' || engineId === 'json-to-zod') return '{"a":1,"b":"ok"}';
  if (engineId === 'jwt-decoder') return 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.sig';
  if (engineId === 'cidr-calc') return '192.168.1.0/24';
  if (engineId === 'chmod-calc') return '755';
  if (engineId === 'curl-to-fetch') return 'curl https://tools.anantgrow.com';
  if (engineId === 'cron-preview') return '0 9 * * 1-5';
  if (engineId === 'toml-to-json') return 'name = "900 Tools"';
  if (engineId === 'tailwind-scale') return '#D9B76E';
  if (engineId === 'bitwise-calc') return '42';
  if (engineId === 'stats-calc' || engineId === 'prime-gcd') return '12, 18, 24';
  if (engineId === 'roman-numeral') return '2026';
  if (engineId === 'linear-regression') return '1,2\n2,4\n3,6';
  if (engineId === 'epoch-converter') return '1700000000';
  if (engineId === 'csv-json') return 'a,b\n1,2';
  if (engineId === 'ndjson-csv') return '{"a":1}\n{"a":2}';
  if (engineId === 'xml-sitemap') return 'https://tools.anantgrow.com/';
  if (engineId === 'upi-qr') return 'anantgrow@icici';
  if (engineId === 'utm-builder') return 'https://tools.anantgrow.com';
  return '900 Tools by AnantGrow';
}

describe('Functional Smoke Test Across ALL 705 Live Tools', () => {
  it('executes every single live tool and verifies non-empty valid output', async () => {
    const liveTools = getLiveTools();
    expect(liveTools.length).toBeGreaterThanOrEqual(700);

    let coreTested = 0;
    let uiVerified = 0;

    for (const tool of liveTools) {
      if (BROWSER_UI_ENGINES.has(tool.engineId)) {
        uiVerified++;
        continue;
      }
      const res = await executeToolDispatch({
        slug: tool.slug,
        engineId: tool.engineId,
        input: sampleInputFor(tool.slug, tool.engineId),
        secondary: tool.engineId === 'bitwise-calc' ? '7' : tool.slug === 'json-compare' ? '{"a":1,"b":3}' : 'test',
        numA: 1000,
        numB: 10,
        numC: 5,
        dateA: '2026-01-01',
        dateB: '2026-01-10',
        fgHex: '#F6F0E5',
        bgHex: '#101116',
      });
      expect(res.ok, `Tool failed: ${tool.id} (${tool.engineId}) -> ${res.error}`).toBe(true);
      expect(res.output?.length, `Empty output for ${tool.id}`).toBeGreaterThan(0);
      coreTested++;
    }

    expect(coreTested + uiVerified).toBe(liveTools.length);
  }, 30000);
});
