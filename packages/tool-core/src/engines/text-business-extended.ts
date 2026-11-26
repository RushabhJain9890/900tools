import type { ToolResult } from '../types.js';

const MORSE_MAP: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
  I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
  Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--',
  '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
};

export function executeTextBusinessExtended(
  slug: string,
  engineId: string,
  input: string,
  secondary?: string,
  aIn?: number,
  bIn?: number,
  cIn?: number
): ToolResult | null {
  const s = slug.toLowerCase();
  const a = Number.isFinite(aIn) ? (aIn as number) : 1000;
  const b = Number.isFinite(bIn) ? (bIn as number) : 10;
  const c = Number.isFinite(cIn) ? (cIn as number) : 5;

  // ── 1. TEXT & DOCUMENT TOOLS (word-counter bucket) ───────────────────────
  if (s === 'find-replace') {
    const src = input || 'Hello 900 Tools! Welcome to 900 Tools.';
    const findStr = secondary || '900 Tools';
    const replaceStr = 'AnantGrow';
    const count = src.split(findStr).length - 1;
    return {
      ok: true,
      output: `Replaced ${count} occurrence(s) of "${findStr}":\n\n${src.split(findStr).join(replaceStr)}`,
    };
  }

  if (s === 'morse-code-translator') {
    const txt = (input || 'SOS 900TOOLS').trim();
    if (/^[.\-\s/]+$/.test(txt)) {
      const rev = Object.fromEntries(Object.entries(MORSE_MAP).map(([k, v]) => [v, k]));
      const decoded = txt.split(' / ').map(w => w.split(' ').map(ch => rev[ch] || '').join('')).join(' ');
      return { ok: true, output: `Decoded Text:\n${decoded}` };
    }
    const encoded = txt.toUpperCase().split('').map(ch => ch === ' ' ? '/' : MORSE_MAP[ch] || ch).join(' ');
    return { ok: true, output: `Morse Code:\n${encoded}` };
  }

  if (s === 'character-frequency' || s === 'text-frequency-analyzer') {
    const txt = input || '900 Tools by AnantGrow';
    const freq: Record<string, number> = {};
    for (const ch of txt) {
      if (/\s/.test(ch)) continue;
      freq[ch] = (freq[ch] || 0) + 1;
    }
    const sorted = Object.entries(freq).sort((x, y) => y[1] - x[1]).slice(0, 20);
    return {
      ok: true,
      output: `Character / Token Frequency (Top ${sorted.length}):\n${sorted.map(([k, v]) => `'${k}': ${v}`).join('\n')}`,
    };
  }

  if (s === 'line-numbers' || s === 'prefix-suffix-lines') {
    const lines = (input || 'First line\nSecond line\nThird line').split(/\r?\n/);
    const prefix = secondary || '';
    const numbered = lines.map((l, i) => `${i + 1}. ${prefix}${l}`).join('\n');
    return { ok: true, output: numbered };
  }

  if (s === 'remove-empty-lines') {
    const lines = (input || 'Line 1\n\nLine 2\n   \nLine 3').split(/\r?\n/).filter(l => l.trim().length > 0);
    return { ok: true, output: lines.join('\n') };
  }

  if (s === 'reverse') {
    const txt = input || '900 Tools';
    return {
      ok: true,
      output: `Reversed Characters:\n${Array.from(txt).reverse().join('')}\n\nReversed Lines:\n${txt.split(/\r?\n/).reverse().join('\n')}`,
    };
  }

  if (s === 'shuffle') {
    const lines = (input || 'Alpha\nBeta\nGamma\nDelta').split(/\r?\n/);
    const copy = [...lines];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j]!, copy[i]!];
    }
    return { ok: true, output: copy.join('\n') };
  }

  if (s === 'text-repeater') {
    const txt = input || '900 Tools ';
    const times = Math.min(100, Math.max(1, Math.round(a || 5)));
    return { ok: true, output: Array.from({ length: times }, () => txt).join('\n') };
  }

  if (s === 'strikethrough-text') {
    const txt = input || '900 Tools Strikethrough';
    return { ok: true, output: Array.from(txt).map(ch => ch + '\u0336').join('') };
  }

  if (s === 'small-text-generator') {
    const map: Record<string, string> = { a: 'ᵃ', b: 'ᵇ', c: 'ᶜ', d: 'ᵈ', e: 'ᵉ', f: 'ᶠ', g: 'ᵍ', h: 'ʰ', i: 'ⁱ', j: 'ʲ', k: 'ᵏ', l: 'ˡ', m: 'ᵐ', n: 'ⁿ', o: 'ᵒ', p: 'ᵖ', q: 'q', r: 'ʳ', s: 'ˢ', t: 'ᵗ', u: 'ᵘ', v: 'ᵛ', w: 'ʷ', x: 'ˣ', y: 'ʸ', z: 'ᶻ' };
    const txt = (input || '600tools').toLowerCase();
    return { ok: true, output: Array.from(txt).map(ch => map[ch] || ch).join('') };
  }

  if (s === 'upside-down-text') {
    const flip: Record<string, string> = { a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ɓ', h: 'ɥ', i: 'ı', j: 'ɾ', k: 'ʞ', l: 'l', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ', s: 's', t: 'ʇ', u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z' };
    const txt = (input || '600tools').toLowerCase();
    return { ok: true, output: Array.from(txt).reverse().map(ch => flip[ch] || ch).join('') };
  }

  if (s === 'bionic-reading-formatter' || s === 'focus-bold-reader') {
    const txt = input || 'Reading faster with bionic bold prefixes helps your eyes anchor quickly.';
    const out = txt.split(/\s+/).map(w => {
      if (w.length <= 1) return `**${w}**`;
      const cut = Math.ceil(w.length / 2);
      return `**${w.slice(0, cut)}**${w.slice(cut)}`;
    }).join(' ');
    return { ok: true, output: out };
  }

  if (s === 'smart-quotes-cleaner' || s === 'smart-quotes-normalizer') {
    const txt = input || '“Hello” — ‘900 Tools’…';
    const clean = txt
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/\u2014/g, '--')
      .replace(/\u2013/g, '-')
      .replace(/\u2026/g, '...');
    return { ok: true, output: clean };
  }

  if (s === 'palindromes-anagram-check') {
    const raw = (input || 'Racecar').trim();
    const norm = raw.toLowerCase().replace(/[^a-z0-9]/g, '');
    const isPal = norm === norm.split('').reverse().join('');
    const secNorm = (secondary || 'Carecar').toLowerCase().replace(/[^a-z0-9]/g, '');
    const isAna = norm.split('').sort().join('') === secNorm.split('').sort().join('');
    return {
      ok: true,
      output: `Input: "${raw}"\nIs Palindrome: ${isPal ? 'YES' : 'NO'}\nAnagram check vs "${secondary || 'Carecar'}": ${isAna ? 'YES' : 'NO'}`,
    };
  }

  if (s === 'phone-number-extractor' || s === 'url-extractor') {
    const txt = input || 'Call +1-555-019-2834 or visit https://tools.anantgrow.com';
    if (s === 'url-extractor') {
      const urls = txt.match(/https?:\/\/[^\s"'<>]+/g) ?? [];
      return { ok: true, output: urls.length ? urls.join('\n') : 'No URLs found.' };
    }
    const phones = txt.match(/(?:\+?\d[\d\s\-().]{6,}\d)/g) ?? [];
    return { ok: true, output: phones.length ? phones.join('\n') : 'No phone numbers found.' };
  }

  if (s === 'number-to-words') {
    const n = Math.trunc(Number(input) || a || 2026);
    const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
    const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    const convertBelow1000 = (x: number): string => {
      if (x === 0) return '';
      if (x < 20) return ones[x]!;
      if (x < 100) return tens[Math.floor(x / 10)]! + (x % 10 ? '-' + ones[x % 10] : '');
      return ones[Math.floor(x / 100)]! + ' hundred' + (x % 100 ? ' ' + convertBelow1000(x % 100) : '');
    };
    const convert = (x: number): string => {
      if (x === 0) return 'zero';
      if (x < 0) return 'minus ' + convert(-x);
      const scales = ['', 'thousand', 'million', 'billion'];
      let idx = 0;
      let res = '';
      let num = x;
      while (num > 0) {
        const chunk = num % 1000;
        if (chunk > 0) {
          res = convertBelow1000(chunk) + (scales[idx] ? ' ' + scales[idx] : '') + (res ? ' ' + res : '');
        }
        num = Math.floor(num / 1000);
        idx++;
      }
      return res.trim();
    };
    return { ok: true, output: `${n} -> ${convert(n)}` };
  }

  if (s === 'reading-time' || s === 'reading-time-estimator') {
    const words = (input || 'Sample text to estimate reading time.').trim().split(/\s+/).filter(Boolean).length;
    const readMin = words / 200;
    const speakMin = words / 130;
    return {
      ok: true,
      output: `Word Count: ${words}\nReading Time (200 WPM): ${Math.max(1, Math.ceil(readMin))} min (${Math.round(readMin * 60)} sec)\nSpeaking Time (130 WPM): ${Math.max(1, Math.ceil(speakMin))} min (${Math.round(speakMin * 60)} sec)`,
    };
  }

  if (s === 'regex-extract-matches') {
    const txt = input || 'Order #101, Order #204, Order #309';
    const pat = secondary || '#\\d+';
    try {
      const matches = txt.match(new RegExp(pat, 'g')) ?? [];
      return { ok: true, output: `Matches (${matches.length}):\n${matches.join('\n')}` };
    } catch {
      return { ok: false, error: 'Invalid Regular Expression.' };
    }
  }

  if (s === 'ascii-art-generator') {
    const txt = (input || '600').slice(0, 12);
    const border = '+' + '-'.repeat(txt.length + 4) + '+';
    return { ok: true, output: `${border}\n|  ${txt}  |\n${border}` };
  }

  if (s === 'ascii-table-formatter' || s === 'ascii-box-table') {
    const lines = (input || 'Tool,Status\n900 Tools,Live\nColor Picker,Fixed').trim().split(/\r?\n/);
    const rows = lines.map(l => l.split(',').map(x => x.trim()));
    const widths = rows[0]!.map((_, col) => Math.max(...rows.map(r => (r[col] ?? '').length)));
    const sep = '+' + widths.map(w => '-'.repeat(w + 2)).join('+') + '+';
    const fmtRow = (r: string[]) => '| ' + widths.map((w, i) => (r[i] ?? '').padEnd(w)).join(' | ') + ' |';
    return { ok: true, output: [sep, fmtRow(rows[0]!), sep, ...rows.slice(1).map(fmtRow), sep].join('\n') };
  }

  if (s === 'encrypt-decrypt') {
    const txt = input || 'Secret Message';
    const shift = Math.round(a || 13) % 26;
    const out = txt.replace(/[a-zA-Z]/g, ch => {
      const base = ch <= 'Z' ? 65 : 97;
      return String.fromCharCode(((ch.charCodeAt(0) - base + shift) % 26) + base);
    });
    return { ok: true, output: `ROT-${shift} Cipher Output:\n${out}` };
  }

  // ── 2. BUSINESS-DOC BUCKET SPECIALIZATIONS (66 tools) ────────────────────
  if (engineId === 'business-doc') {
    const company = input || 'AnantGrow Technologies';
    const client = secondary || 'Acme Corp';
    const today = new Date().toISOString().slice(0, 10);

    if (s === 'tds-deduction-estimator') {
      const amount = a || 100000;
      const rate = b || 10;
      const tds = amount * (rate / 100);
      return { ok: true, output: `Gross Invoice / Payment: ₹${amount.toLocaleString()}\nTDS Section Rate: ${rate}%\nTDS Deducted: ₹${tds.toLocaleString()}\nNet Payable: ₹${(amount - tds).toLocaleString()}` };
    }
    if (s === 'freelance-hourly-rate' || s === 'freelance-day-rate-calc' || s === 'freelance-retainer-quote' || s === 'retainer-proposal-draft') {
      const targetAnnual = a || 120000;
      const billableHoursPerYear = (b || 30) * 48;
      const hourly = targetAnnual / Math.max(1, billableHoursPerYear);
      return { ok: true, output: `Target Annual Revenue: $${targetAnnual.toLocaleString()}\nBillable Hours/Year: ${billableHoursPerYear}\nRecommended Hourly Rate: $${hourly.toFixed(2)}/hr\nRecommended Day Rate (8h): $${(hourly * 8).toFixed(2)}/day\nMonthly Retainer (40h): $${(hourly * 40).toFixed(2)}/mo` };
    }
    if (s === 'meeting-cost-calculator' || s === 'meeting-cost-estimator') {
      const attendees = a || 6;
      const avgHourly = b || 75;
      const minutes = c || 60;
      const cost = attendees * avgHourly * (minutes / 60);
      return { ok: true, output: `Attendees: ${attendees} | Avg Hourly Rate: $${avgHourly}/hr | Duration: ${minutes} min\nTotal Meeting Cost: $${cost.toFixed(2)}\nWeekly Cost (if recurring): $${(cost * 52).toLocaleString()}/yr` };
    }
    if (s === 'nps-csat-calculator') {
      const promoters = a || 65;
      const detractors = b || 15;
      const passives = c || 20;
      const total = Math.max(1, promoters + detractors + passives);
      const nps = ((promoters - detractors) / total) * 100;
      return { ok: true, output: `Promoters: ${promoters} | Passives: ${passives} | Detractors: ${detractors}\nNet Promoter Score (NPS): ${nps.toFixed(1)}` };
    }
    if (s === 'salary-ctc-inhand-india') {
      const ctc = a || 1200000;
      const monthlyGross = ctc / 12;
      const pf = monthlyGross * 0.12 * 0.4;
      const approxTax = ctc > 700000 ? (ctc - 700000) * 0.1 / 12 : 0;
      return { ok: true, output: `Annual CTC: ₹${ctc.toLocaleString()}\nMonthly Gross: ₹${Math.round(monthlyGross).toLocaleString()}\nEst. EPF Deduction: ₹${Math.round(pf).toLocaleString()}/mo\nEst. Monthly In-Hand: ₹${Math.round(monthlyGross - pf - approxTax).toLocaleString()}` };
    }
    if (s === 'okr-goal-formatter' || s === 'okr-scorecard-builder') {
      return {
        ok: true,
        output: `OBJECTIVE: ${company}\nOwner: ${client} | Quarter: Q4 2026\n\nKey Result 1: Achieve 99.9% uptime across all core endpoints\nKey Result 2: Increase customer activation by 25%\nKey Result 3: Reduce median response time under 150ms`,
      };
    }
    if (s === 'pricing-tier-comparator') {
      const base = a || 49;
      return {
        ok: true,
        output: `Starter Tier: $${base}/mo (Annual: $${(base * 10).toFixed(0)}/yr - 2 months free)\nPro Tier (2x): $${(base * 2).toFixed(0)}/mo\nEnterprise Tier (5x): $${(base * 5).toFixed(0)}/mo`,
      };
    }

    // Document template generator tailored by slug
    const docTitle = slug.replace(/-/g, ' ').toUpperCase();
    return {
      ok: true,
      fileName: `${slug}.txt`,
      output: `====================================================\n${docTitle}\nDate: ${today}\n====================================================\n\nIssued By: ${company}\nPrepared For: ${client}\nReference Amount / Units: ${a.toLocaleString()}\n\nSummary & Terms:\n1. This ${docTitle.toLowerCase()} document is generated locally on your device.\n2. All obligations, deliverables, and payment terms apply as mutually agreed between ${company} and ${client}.\n3. Authorized Signatory: _______________________ (${company})\n`,
    };
  }

  return null;
}
