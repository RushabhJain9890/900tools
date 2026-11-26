import type { ToolResult } from './types.js';
import {
  formatJson, minifyJson, jsonToYaml, yamlToJson, jsonToTypeScript, jsonToZod,
  decodeJwt, base64Encode, base64Decode, urlEncode, urlDecode, htmlEscape, htmlUnescape,
  generateUuids, testRegex, calculateCidr, calculateChmod,
} from './engines/developer.js';
import { minifyCss, formatSqlBasic, generateTailwindScale, curlToFetch, previewCronNextRuns } from './engines/developer-extended.js';
import { countTextStats, convertCase, generateSlug, cleanSortDedupeLines, diffLines, type TextCaseMode } from './engines/text.js';
import { stylizeUnicodeText, detectInvisibleChars, generateLoremIpsum, extractMarkdownToc, convertToNatoPhonetic, validateEmailSyntax, type FancyFontStyle } from './engines/text-extended.js';
import { hashText, hmacText, generatePassword, analyzePasswordStrength } from './engines/security.js';
import { calculateEmi, calculateSip, calculateGst, calculatePercentage, convertUnit, calculateStatistics, calculateAspectRatio } from './engines/math-finance.js';
import { calculateBmi, calculateBmr, calculateCompoundInterest, calculatePpf, calculateBreakEven, calculateSaasMetrics, calculateHraExemption, calculatePrimeGcdLcm, convertRoman, calculateLinearRegression } from './engines/calculators.js';
import { convertTimestamp, calculateDateDiff } from './engines/datetime.js';
import { checkWcagContrast, generateMetaTags, buildUtmUrl } from './engines/web-seo.js';
import { generateJsonLd, generateXmlSitemap, lintRobotsTxt, buildSpfDmarc, analyzeKeywordDensity } from './engines/web-seo-extended.js';
import { generateQrCodeSvg, buildUpiUri } from './engines/qr-barcode.js';
import { csvToJson, jsonToCsv } from './engines/files-data.js';
import { ndjsonToCsv } from './engines/zip-files.js';
import { generateBusinessDocument } from './engines/business-templates.js';
import { parseTomlToJson, generateSriHash, bitwiseCalculate, lookupHttpStatus } from './engines/more-engines.js';
import {
  validateK8sOrWorkflowYaml, lintDockerfile, parseHttpHeaders, sortSemver, maskEnvSecrets,
  sortJsonKeys, convertColorHexRgbHsl, parseUserAgent, encodeHexBinary, auditSetCookie,
  calculateGratuityIndia, calculateCagr, calculateOhmsLaw, calculateBandwidthTime,
  calculateCircleGeometry, calculatePythagoras, solveQuadratic,
  stripHtmlTags, extractUrlsAndEmails, reverseTextOrLines, stripTrackingParams,
  buildNginxRedirect, calculateReadabilityFlesch,
} from './engines/specialized.js';
import { executeExtendedCalculator } from './engines/calculators-extended.js';
import { executeDevSecurityExtended } from './engines/dev-security-extended.js';
import { executeTextBusinessExtended } from './engines/text-business-extended.js';
import { executeOnlineTextTool } from './engines/onlinetext-engines.js';

export interface DispatchParams {
  slug: string;
  engineId: string;
  input: string;
  secondary?: string;
  mode?: string;
  numA?: number;
  numB?: number;
  numC?: number;
  dateA?: string;
  dateB?: string;
  fgHex?: string;
  bgHex?: string;
}

export async function executeToolDispatch(p: DispatchParams): Promise<ToolResult> {
  const s = p.slug.toLowerCase();
  const a = p.numA ?? 15;
  const b = p.numB ?? 10;
  const c = p.numC ?? 5;

  // Slug-specific specialized dispatches first (eliminates generic fallbacks)
  if (s.includes('k8s-yaml')) return validateK8sOrWorkflowYaml(p.input, 'k8s');
  if (s.includes('github-actions')) return validateK8sOrWorkflowYaml(p.input, 'gha');
  if (s.includes('dockerfile')) return lintDockerfile(p.input);
  if (s.includes('http-header')) return parseHttpHeaders(p.input);
  if (s.includes('semver')) return sortSemver(p.input);
  if (s.includes('env-secret') || s.includes('env-validator')) return maskEnvSecrets(p.input);
  if (s.includes('json-key-sorter')) return sortJsonKeys(p.input);
  if (s.includes('hex-rgb-hsl')) return convertColorHexRgbHsl(p.input);
  if (s.includes('user-agent')) return parseUserAgent(p.input);
  if (s.includes('hex-string-encoder')) return encodeHexBinary(p.input);
  if (s.includes('cookie-samesite') || s.includes('cookie-audit')) return auditSetCookie(p.input);
  if (s.includes('gratuity')) return calculateGratuityIndia(a, c);
  if (s.includes('cagr')) return calculateCagr(a, b, c);
  if (s.includes('ohms-law')) return calculateOhmsLaw(a, b);
  if (s.includes('bandwidth-transfer')) return calculateBandwidthTime(a, b);
  if (s.includes('circle-geometry')) return calculateCircleGeometry(a);
  if (s.includes('pythagoras') || s.includes('triangle')) return calculatePythagoras(a, b);
  if (s.includes('quadratic')) return solveQuadratic(a || 1, b, c);
  if (s.includes('remove-html')) return stripHtmlTags(p.input);
  if (s.includes('extract-urls')) return extractUrlsAndEmails(p.input);
  if (s.includes('text-reverse')) return reverseTextOrLines(p.input);
  if (s.includes('canonical-url')) return stripTrackingParams(p.input);
  if (s.includes('nginx-redirect')) return buildNginxRedirect(p.input, p.secondary ?? 'https://tools.anantgrow.com');
  if (s.includes('readability-flesch')) return calculateReadabilityFlesch(p.input);

  // Extended specialized engines (eliminates generic fallbacks across all 705 tools)
  const calcExt = executeExtendedCalculator(p.slug, p.input, p.numA, p.numB, p.numC, p.mode);
  if (calcExt) return calcExt;

  const devSecExt = await executeDevSecurityExtended(p.slug, p.engineId, p.input, p.secondary, p.numA);
  if (devSecExt) return devSecExt;

  const textBizExt = executeTextBusinessExtended(p.slug, p.engineId, p.input, p.secondary, p.numA, p.numB, p.numC);
  if (textBizExt) return textBizExt;

  switch (p.engineId) {
    case 'json-formatter': return p.mode === 'minify' ? minifyJson(p.input) : formatJson(p.input, 2);
    case 'json-yaml': return p.mode === 'yaml2json' ? yamlToJson(p.input) : jsonToYaml(p.input);
    case 'json-to-ts': return jsonToTypeScript(p.input);
    case 'json-to-zod': return jsonToZod(p.input);
    case 'jwt-decoder': return decodeJwt(p.input);
    case 'base64': return p.mode === 'decode' ? base64Decode(p.input) : base64Encode(p.input);
    case 'url-codec': return p.mode === 'decode' ? urlDecode(p.input) : urlEncode(p.input);
    case 'html-escape': return p.mode === 'unescape' ? htmlUnescape(p.input) : htmlEscape(p.input);
    case 'uuid-gen': return generateUuids(a || 5);
    case 'regex-tester': return testRegex(p.secondary || '\\d+', 'g', p.input);
    case 'cidr-calc': return calculateCidr(p.input);
    case 'chmod-calc': return calculateChmod(p.input);
    case 'css-minifier': return minifyCss(p.input);
    case 'sql-formatter': return formatSqlBasic(p.input);
    case 'tailwind-scale': return generateTailwindScale(p.input);
    case 'curl-to-fetch': return curlToFetch(p.input);
    case 'cron-preview': return previewCronNextRuns(p.input);
    case 'toml-to-json': return parseTomlToJson(p.input);
    case 'sri-hash': return generateSriHash(p.input);
    case 'bitwise-calc': return bitwiseCalculate(p.input, p.secondary || '7');
    case 'http-status': return lookupHttpStatus(p.input);
    case 'word-counter': return countTextStats(p.input);
    case 'case-converter': return convertCase(p.input, (p.mode && p.mode !== 'default' ? p.mode : 'camel') as TextCaseMode);
    case 'unicode-font': {
      const style: FancyFontStyle = s.includes('italic') ? 'italic' : s.includes('cursive') ? 'cursive' : s.includes('bubble') ? 'bubble' : s.includes('small') ? 'smallcaps' : s.includes('upside') ? 'upsidedown' : 'bold';
      return stylizeUnicodeText(p.input, style);
    }
    case 'invisible-chars': return detectInvisibleChars(p.input);
    case 'lorem-ipsum': return generateLoremIpsum(a || 3);
    case 'markdown-toc': return extractMarkdownToc(p.input);
    case 'nato-phonetic': return convertToNatoPhonetic(p.input);
    case 'email-validator': return validateEmailSyntax(p.input);
    case 'slug-generator': return generateSlug(p.input);
    case 'line-cleaner': return cleanSortDedupeLines(p.input, { sort: 'asc', dedupe: true, trim: true, removeEmpty: true });
    case 'text-diff': return diffLines(p.input, p.secondary ?? '');
    case 'hash-generator': return hashText(p.input, (p.mode && p.mode !== 'default' ? p.mode : 'SHA-256') as 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512');
    case 'hmac-generator': return hmacText(p.input, p.secondary || 'secret-key', 'SHA-256');
    case 'password-generator': return generatePassword(a || 16);
    case 'password-strength': return analyzePasswordStrength(p.input);
    case 'emi-calc': return calculateEmi(a, b, c);
    case 'sip-calc': return calculateSip(a, b, c, 0);
    case 'gst-calc': return calculateGst(a, b, p.mode === 'inclusive' ? 'inclusive' : 'exclusive');
    case 'percentage-calc': return calculatePercentage(a, b, p.mode === 'change' ? 'change' : 'of');
    case 'unit-converter': return convertUnit(a || 1, 'km', 'm', 'length');
    case 'bmi-calc': return calculateBmi(a, b);
    case 'bmr-calc': return calculateBmr(a, b, c || 28, 'male');
    case 'compound-interest': return calculateCompoundInterest(a, b, c || 5, 12);
    case 'ppf-calc': return calculatePpf(a, c || 15, 7.1);
    case 'break-even': return calculateBreakEven(a, b, c);
    case 'saas-metrics': return calculateSaasMetrics(a, b, 80, c || 5);
    case 'hra-calc': return calculateHraExemption(a, b, c, true);
    case 'prime-gcd': return calculatePrimeGcdLcm(p.input);
    case 'roman-numeral': return convertRoman(p.input);
    case 'linear-regression': return calculateLinearRegression(p.input);
    case 'stats-calc': return calculateStatistics(p.input);
    case 'aspect-ratio': return calculateAspectRatio(a, b);
    case 'wcag-contrast': return checkWcagContrast(p.fgHex ?? '#F6F0E5', p.bgHex ?? '#101116');
    case 'meta-og': return generateMetaTags({ title: p.input || '900 Tools', description: p.secondary || 'Privacy-first utilities.', url: 'https://tools.anantgrow.com' });
    case 'utm-builder': return buildUtmUrl(p.input || 'https://tools.anantgrow.com', { source: p.secondary || 'google', medium: 'cpc', campaign: 'launch' });
    case 'json-ld': return generateJsonLd('WebApplication', p.input || '900 Tools', 'https://tools.anantgrow.com', p.secondary || 'Utilities platform');
    case 'xml-sitemap': return generateXmlSitemap(p.input);
    case 'robots-linter': return lintRobotsTxt(p.input, p.secondary || '/admin');
    case 'spf-dmarc': return buildSpfDmarc(p.input || 'anantgrow.com');
    case 'keyword-density': return analyzeKeywordDensity(p.input);
    case 'qr-generator': return generateQrCodeSvg(p.input || 'https://tools.anantgrow.com');
    case 'upi-qr': {
      const uriRes = buildUpiUri(p.input.includes('@') ? p.input : 'anantgrow@icici', p.secondary || 'AnantGrow', String(a));
      if (!uriRes.ok) return uriRes;
      const qr = await generateQrCodeSvg(uriRes.output!);
      return { ok: true, output: qr.output, data: { uri: uriRes.output }, mimeType: 'image/svg+xml', fileName: 'upi-qr.svg' };
    }
    case 'epoch-converter': return convertTimestamp(p.input);
    case 'date-diff': return calculateDateDiff(p.dateA ?? '2026-01-01', p.dateB ?? '2026-01-31');
    case 'csv-json': return p.mode === 'json2csv' ? jsonToCsv(p.input) : csvToJson(p.input);
    case 'ndjson-csv': return ndjsonToCsv(p.input);
    case 'business-doc': {
      const docType = s.includes('nda') ? 'nda' : s.includes('privacy') ? 'privacy' : s.includes('terms') ? 'terms' : s.includes('certificate') ? 'certificate' : s.includes('signature') ? 'signature' : 'invoice';
      return generateBusinessDocument(docType, { company: p.input || 'AnantGrow', client: p.secondary || 'Client', amount: String(a) });
    }
    case 'online-text-tool': {
      const res = executeOnlineTextTool(p.slug, p.input, p.secondary, p.numA);
      if (res) return res;
      return { ok: false, error: `Unknown online text tool: ${p.slug}` };
    }
    default:
      return { ok: false, error: `No engine registered for ${p.engineId} (${p.slug})` };
  }
}
