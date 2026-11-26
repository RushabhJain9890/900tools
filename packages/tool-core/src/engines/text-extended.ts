import type { ToolResult } from '../types.js';

export type FancyFontStyle = 'bold' | 'italic' | 'cursive' | 'monospace' | 'bubble' | 'smallcaps' | 'upsidedown';

const BOLD_UPPER = '𝗔𝗕𝗖𝗗𝗘𝗙𝗚𝗛𝗜𝗝𝗞𝗟𝗠𝗡𝗢𝗣𝗤𝗥𝗦𝗧𝗨𝗩𝗪𝗫𝗬𝗭';
const BOLD_LOWER = '𝗮𝗯𝗰𝗱𝗲𝗳𝗴𝗵𝗶𝗷𝗸𝗹𝗺𝗻𝗼𝗽𝗾𝗿𝘀𝘁𝘂𝘃𝘄𝘅𝘆𝘇';
const ITALIC_UPPER = '𝘈𝘉𝘊𝘋𝘌𝘍𝘎𝘏𝘐𝘑𝘒𝘓𝘔𝘕𝘖𝘗𝘘𝘙𝘚𝘛𝘜𝘝𝘞𝘟𝘠𝘡';
const ITALIC_LOWER = '𝘢𝘣𝘤𝘥𝘦𝘧𝘨𝘩𝘪𝘫𝘬𝘭𝘮𝘯𝘰𝘱𝘲𝘳𝘴𝘵𝘶𝘷𝘸𝘹𝘺𝘻';
const SCRIPT_UPPER = '𝒜𝐵𝒞𝒟𝐸𝐹𝒢𝐻𝐼𝒥𝒦𝐿𝑀𝒩𝒪𝒫𝒬𝑅𝒮𝒯𝒰𝒱𝒲𝒳𝒴𝒵';
const SCRIPT_LOWER = '𝒶𝒷𝒸𝒹𝑒𝒻𝑔𝒽𝒾𝒿𝓀𝓁𝓂𝓃𝑜𝓅𝓆𝓇𝓈𝓉𝓊𝓋𝓌𝓍𝓎𝓏';
const MONO_UPPER = '𝙰𝙱𝙲𝙳𝙴𝙵𝙶𝙷𝙸𝙹𝙺𝙻𝙼𝙽𝙾𝙿𝚀𝚁𝚂𝚃𝚄𝚅𝚆𝕏𝚈𝚉';
const MONO_LOWER = '𝚊𝚋𝚌𝚍𝚎𝚏𝚐𝚑𝚒𝚓𝚔𝚕𝚖𝚗𝚘𝚙𝚚𝚛𝚜𝚝𝚞𝚟𝚠𝚡𝚢𝚣';

function mapAlphabet(text: string, upper: string, lower: string): string {
  const uArr = Array.from(upper);
  const lArr = Array.from(lower);
  return Array.from(text)
    .map((ch) => {
      const c = ch.charCodeAt(0);
      if (c >= 65 && c <= 90) return uArr[c - 65] ?? ch;
      if (c >= 97 && c <= 122) return lArr[c - 97] ?? ch;
      return ch;
    })
    .join('');
}

export function stylizeUnicodeText(input: string, style: FancyFontStyle = 'bold'): ToolResult {
  if (!input) return { ok: false, error: 'Enter text to stylize.' };
  let output = input;
  switch (style) {
    case 'bold': output = mapAlphabet(input, BOLD_UPPER, BOLD_LOWER); break;
    case 'italic': output = mapAlphabet(input, ITALIC_UPPER, ITALIC_LOWER); break;
    case 'cursive': output = mapAlphabet(input, SCRIPT_UPPER, SCRIPT_LOWER); break;
    case 'monospace': output = mapAlphabet(input, MONO_UPPER, MONO_LOWER); break;
    case 'bubble':
      output = Array.from(input).map((ch) => {
        const c = ch.charCodeAt(0);
        if (c >= 65 && c <= 90) return String.fromCodePoint(0x24b6 + (c - 65));
        if (c >= 97 && c <= 122) return String.fromCodePoint(0x24d0 + (c - 97));
        return ch;
      }).join('');
      break;
    case 'smallcaps': {
      const sc = 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ';
      output = Array.from(input.toLowerCase()).map((ch) => {
        const idx = ch.charCodeAt(0) - 97;
        return idx >= 0 && idx < 26 ? sc[idx]! : ch;
      }).join('');
      break;
    }
    case 'upsidedown': {
      const flip: Record<string, string> = { a:'ɐ',b:'q',c:'ɔ',d:'p',e:'ǝ',f:'ɟ',g:'ƃ',h:'ɥ',i:'ᴉ',j:'ɾ',k:'ʞ',l:'l',m:'ɯ',n:'u',o:'o',p:'d',q:'b',r:'ɹ',s:'s',t:'ʇ',u:'n',v:'ʌ',w:'ʍ',x:'x',y:'ʎ',z:'z' };
      output = Array.from(input.toLowerCase()).reverse().map((c) => flip[c] ?? c).join('');
      break;
    }
  }
  return { ok: true, output };
}

export function detectInvisibleChars(input: string): ToolResult {
  const zeroWidthRe = /[\u200B-\u200D\uFEFF\u2060\u00AD]/g;
  const matches = input.match(zeroWidthRe) ?? [];
  const cleaned = input.replace(zeroWidthRe, '');
  return {
    ok: true,
    output: `Hidden/Zero-Width Characters Found: ${matches.length}\n\nCleaned Text:\n${cleaned}`,
    data: { count: matches.length, cleaned },
  };
}

export function generateLoremIpsum(paragraphs = 3): ToolResult {
  const count = Math.min(Math.max(1, Math.floor(paragraphs)), 20);
  const base = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.';
  return { ok: true, output: Array.from({ length: count }, () => base).join('\n\n') };
}

export function extractMarkdownToc(markdown: string): ToolResult {
  const lines = markdown.split(/\r?\n/);
  const toc: string[] = [];
  for (const line of lines) {
    const m = line.match(/^(#{1,6})\s+(.+)$/);
    if (m) {
      const level = m[1]!.length;
      const title = m[2]!.trim();
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      toc.push(`${'  '.repeat(level - 1)}- [${title}](#${slug})`);
    }
  }
  return { ok: true, output: toc.length ? toc.join('\n') : 'No Markdown headings (# .. ######) found.' };
}

export function convertToNatoPhonetic(input: string): ToolResult {
  const nato: Record<string, string> = {
    A:'Alfa',B:'Bravo',C:'Charlie',D:'Delta',E:'Echo',F:'Foxtrot',G:'Golf',H:'Hotel',I:'India',J:'Juliett',
    K:'Kilo',L:'Lima',M:'Mike',N:'November',O:'Oscar',P:'Papa',Q:'Quebec',R:'Romeo',S:'Sierra',T:'Tango',
    U:'Uniform',V:'Victor',W:'Whiskey',X:'X-ray',Y:'Yankee',Z:'Zulu',
    '0':'Zero','1':'One','2':'Two','3':'Three','4':'Four','5':'Five','6':'Six','7':'Seven','8':'Eight','9':'Nine',
  };
  const out = Array.from(input.toUpperCase()).map((c) => nato[c] ?? (c === ' ' ? '/' : c)).join(' ');
  return { ok: true, output: out };
}

export function validateEmailSyntax(input: string): ToolResult {
  const emails = input.split(/[\s,;]+/).filter(Boolean);
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const disposable = new Set(['mailinator.com', 'tempmail.com', '10minutemail.com', 'guerrillamail.com', 'yopmail.com']);
  const rows = emails.map((e) => {
    const valid = re.test(e);
    const domain = e.split('@')[1]?.toLowerCase() ?? '';
    const isDisp = disposable.has(domain);
    return `${e} -> ${valid ? (isDisp ? 'VALID (Disposable Domain)' : 'VALID') : 'INVALID'}`;
  });
  return { ok: true, output: rows.join('\n') || 'Enter one or more email addresses.' };
}
