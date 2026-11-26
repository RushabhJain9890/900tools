import { describe, it, expect } from 'vitest';
import {
  formatJson,
  minifyJson,
  jsonToYaml,
  yamlToJson,
  jsonToTypeScript,
  jsonToZod,
  base64Encode,
  base64Decode,
  urlEncode,
  urlDecode,
  htmlEscape,
  htmlUnescape,
  decodeJwt,
  generateUuids,
  testRegex,
  calculateChmod,
  calculateCidr,
  countTextStats,
  convertCase,
  generateSlug,
  cleanSortDedupeLines,
  diffLines,
  hashText,
  hmacText,
  generatePassword,
  analyzePasswordStrength,
  calculateEmi,
  calculateSip,
  calculateGst,
  calculateStatistics,
  calculatePercentage,
  convertUnit,
  calculateAspectRatio,
  convertTimestamp,
  calculateDateDiff,
  checkWcagContrast,
  buildUtmUrl,
  generateMetaTags,
  generateQrCodeSvg,
  buildUpiUri,
  csvToJson,
  jsonToCsv,
} from '../index.js';

describe('Developer engines', () => {
  it('formats and minifies JSON', () => {
    const res = formatJson('{"a":1,"b":[2,3]}');
    expect(res.ok).toBe(true);
    expect(res.output).toContain('\n  "a": 1');
    expect(minifyJson(res.output!).output).toBe('{"a":1,"b":[2,3]}');
    expect(formatJson('{bad').ok).toBe(false);
  });

  it('converts JSON <-> YAML and JSON -> TS / Zod', () => {
    const yamlRes = jsonToYaml('{"name":"900 Tools","active":true}');
    expect(yamlRes.ok).toBe(true);
    expect(yamlToJson(yamlRes.output!).output).toContain('"900 Tools"');
    const ts = jsonToTypeScript('{"id":1,"tags":["a"]}');
    expect(ts.ok).toBe(true);
    expect(ts.output).toContain('export interface RootObject');
    const zod = jsonToZod('{"id":1,"name":"test"}');
    expect(zod.ok).toBe(true);
    expect(zod.output).toContain('z.number().int()');
  });

  it('handles Base64, URL, HTML, JWT, UUID, Regex, Chmod, CIDR', () => {
    const b64 = base64Encode('900 Tools ₹');
    expect(base64Decode(b64.output!).output).toBe('900 Tools ₹');
    expect(urlDecode(urlEncode('a b&c=1').output!).output).toBe('a b&c=1');
    expect(htmlUnescape(htmlEscape('<script>"hi"</script>').output!).output).toBe('<script>"hi"</script>');

    const sampleJwt = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFuYW50R3JvdyJ9.sig';
    const jwt = decodeJwt(sampleJwt);
    expect(jwt.ok).toBe(true);
    expect(jwt.output).toContain('AnantGrow');

    expect(generateUuids(3).output?.split('\n')).toHaveLength(3);
    expect(testRegex('\\d+', 'g', 'a1 b22').data?.count).toBe(2);
    expect(calculateChmod('755').data?.symbolic).toBe('-rwxr-xr-x');
    expect(calculateCidr('192.168.1.0/24').data?.usableHosts).toBe(254);
  });
});

describe('Text & Security engines', () => {
  it('counts words, converts case, slugs, cleans lines, diffs', () => {
    expect(countTextStats('Hello world.\nSecond line!').data?.words).toBe(4);
    expect(convertCase('hello_world_test', 'camel').output).toBe('helloWorldTest');
    expect(generateSlug('900 Tools by AnantGrow!').output).toBe('900-tools-by-anantgrow');
    expect(cleanSortDedupeLines('b\na\nb\n\n c ', { sort: 'asc' }).output).toBe('a\nb\nc');
    expect(diffLines('a\nb', 'a\nc').data?.added).toBe(1);
  });

  it('computes SHA-256, HMAC, Password, Strength', async () => {
    const h = await hashText('900 Tools', 'SHA-256');
    expect(h.ok).toBe(true);
    expect(h.output).toHaveLength(64);

    const hm = await hmacText('payload', 'secret', 'SHA-256');
    expect(hm.ok).toBe(true);
    expect(hm.output).toHaveLength(64);

    const pwd = generatePassword(20);
    expect(pwd.ok).toBe(true);
    expect(pwd.output).toHaveLength(20);
    expect(analyzePasswordStrength(pwd.output!).data?.rating).toBe('Very Strong');
  });
});

describe('Math, Finance, DateTime, Web, QR & CSV engines', () => {
  it('computes EMI, SIP, GST, stats, percentage, units, aspect ratio', () => {
    const emi = calculateEmi(1000000, 8.5, 120);
    expect(emi.ok).toBe(true);
    expect(Number(emi.data?.emi)).toBeCloseTo(12398.57, 1);

    const sip = calculateSip(10000, 12, 10);
    expect(sip.ok).toBe(true);
    expect(Number(sip.data?.corpus)).toBeGreaterThan(2000000);

    const gst = calculateGst(1000, 18, 'exclusive');
    expect(gst.data?.total).toBe(1180);

    expect(calculateStatistics('10, 20, 30').data?.mean).toBe(20);
    expect(calculatePercentage(15, 200, 'of').data?.result).toBe(30);
    expect(convertUnit(1, 'km', 'm', 'length').data?.result).toBe(1000);
    expect(calculateAspectRatio(1920, 1080).data?.rw).toBe(16);
  });

  it('computes timestamps, date diffs, WCAG contrast, UTM, Meta, QR, UPI, CSV', async () => {
    expect(convertTimestamp('1700000000').data?.sec).toBe(1700000000);
    expect(calculateDateDiff('2026-01-01', '2026-01-08').data?.totalDays).toBe(7);
    expect(checkWcagContrast('#F6F0E5', '#101116').data?.aaaNormal).toBe(true);
    expect(buildUtmUrl('https://tools.anantgrow.com', { source: 'google', campaign: 'launch' }).output).toContain('utm_source=google');
    expect(generateMetaTags({ title: '900 Tools', description: 'Tools', url: 'https://tools.anantgrow.com' }).output).toContain('<title>900 Tools</title>');

    const qr = await generateQrCodeSvg('https://tools.anantgrow.com');
    expect(qr.ok).toBe(true);
    expect(qr.output).toContain('<svg');

    expect(buildUpiUri('anantgrow@icici', 'AnantGrow', '500').output).toContain('upi://pay?');

    const json = csvToJson('name,role\nAarav,Dev\nMeera,Design');
    expect(json.ok).toBe(true);
    expect(jsonToCsv(json.output!).output).toContain('Aarav,Dev');
  });
});
