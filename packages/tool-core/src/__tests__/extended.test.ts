import { describe, it, expect } from 'vitest';
import {
  calculateBmi,
  calculateBmr,
  calculateCompoundInterest,
  calculatePpf,
  calculateBreakEven,
  calculateSaasMetrics,
  calculateHraExemption,
  calculatePrimeGcdLcm,
  convertRoman,
  calculateLinearRegression,
  stylizeUnicodeText,
  detectInvisibleChars,
  generateLoremIpsum,
  extractMarkdownToc,
  convertToNatoPhonetic,
  validateEmailSyntax,
  minifyCss,
  formatSqlBasic,
  generateTailwindScale,
  curlToFetch,
  previewCronNextRuns,
  generateBusinessDocument,
  generateJsonLd,
  generateXmlSitemap,
  lintRobotsTxt,
  buildSpfDmarc,
  analyzeKeywordDensity,
  ndjsonToCsv,
  detectMagicBytes,
} from '../index.js';

describe('Extended Engines (Calculators, Text, Dev, Business, Web, Files)', () => {
  it('computes health, finance, and math calculators', () => {
    expect(calculateBmi(70, 175).data?.cat).toBe('Normal weight');
    expect(Number(calculateBmr(70, 175, 28, 'male').data?.bmr)).toBeGreaterThan(1500);
    expect(Number(calculateCompoundInterest(10000, 10, 5, 1).data?.amount)).toBeCloseTo(16105.1, 1);
    expect(Number(calculatePpf(150000, 15, 7.1).data?.balance)).toBeGreaterThan(4000000);
    expect(calculateBreakEven(100000, 500, 300).data?.units).toBe(500);
    expect(Number(calculateSaasMetrics(1200, 100, 80, 5).data?.ltv)).toBe(1600);
    expect(calculateHraExemption(50000, 20000, 18000, true).data?.exempt).toBe(13000);
    expect(calculatePrimeGcdLcm('12, 18, 24').data?.gcd).toBe(6);
    expect(convertRoman('2026').data?.roman).toBe('MMXXVI');
    expect(convertRoman('MMXXVI').data?.value).toBe(2026);
    expect(Number(calculateLinearRegression('1,2\n2,4\n3,6').data?.r2)).toBeCloseTo(1, 4);
  });

  it('runs extended text, dev, business, web, and file engines', () => {
    expect(stylizeUnicodeText('900 Tools', 'bold').output).toContain('𝗧');
    expect(detectInvisibleChars('a\u200Bb').data?.count).toBe(1);
    expect(generateLoremIpsum(2).output?.split('\n\n')).toHaveLength(2);
    expect(extractMarkdownToc('# Intro\n## Setup').output).toContain('#setup');
    expect(convertToNatoPhonetic('AB1').output).toBe('Alfa Bravo One');
    expect(validateEmailSyntax('hi@anantgrow.com').output).toContain('VALID');
    expect(minifyCss('body { color: #fff; }').output).toBe('body{color:#fff}');
    expect(formatSqlBasic('select id from users where active=1').output).toContain('\nFROM');
    expect(generateTailwindScale('#D9B76E').data?.['500']).toBe('#d9b76e');
    expect(curlToFetch('curl -X POST https://api.anantgrow.com/v1').output).toContain('method: "POST"');
    expect(previewCronNextRuns('0 9 * * 1-5').ok).toBe(true);
    expect(generateBusinessDocument('invoice', { company: 'AnantGrow' }).output).toContain('AnantGrow');
    expect(generateJsonLd('WebApplication', '900 Tools', 'https://tools.anantgrow.com', 'Tools').output).toContain('schema.org');
    expect(generateXmlSitemap('https://tools.anantgrow.com/').output).toContain('<urlset');
    expect(lintRobotsTxt('Disallow: /admin', '/admin/login').data?.blocked).toBe(true);
    expect(buildSpfDmarc('anantgrow.com').data?.spf).toContain('v=spf1');
    expect(analyzeKeywordDensity('seo tools seo audit tools').output).toContain('seo: 2');
    expect(ndjsonToCsv('{"a":1}\n{"a":2}').output).toContain('a\n1\n2');
    expect(detectMagicBytes(new Uint8Array([0x25, 0x50, 0x44, 0x46])).data?.detected).toContain('application/pdf');
  });
});
