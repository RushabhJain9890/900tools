const TOOLS = [
  { id: 'json-formatter', name: 'JSON Formatter', sample: '{"brand":"900Tools","live":true}' },
  { id: 'json-minify', name: 'JSON Minifier', sample: '{\n  "brand": "900Tools",\n  "count": 913\n}' },
  { id: 'base64-encode', name: 'Base64 Encode', sample: '900Tools by AnantGrow.com' },
  { id: 'base64-decode', name: 'Base64 Decode', sample: 'OTAwVG9vbHMgYnkgQW5hbnRHcm93LmNvbQ==' },
  { id: 'url-encode', name: 'URL Encode', sample: 'https://tools.anantgrow.com/?q=hello world' },
  { id: 'url-decode', name: 'URL Decode', sample: 'https%3A%2F%2Ftools.anantgrow.com%2F%3Fq%3Dhello%20world' },
  { id: 'jwt-decoder', name: 'JWT Decoder', sample: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI5MDAiLCJuYW1lIjoiOTAwVG9vbHMifQ.sig' },
  { id: 'word-counter', name: 'Word Counter', sample: '900Tools by AnantGrow.com' },
  { id: 'uppercase', name: 'UPPERCASE', sample: '900Tools by AnantGrow.com' },
  { id: 'lowercase', name: 'lowercase', sample: '900Tools by AnantGrow.com' },
  { id: 'title-case', name: 'Title Case', sample: '900tools by anantgrow.com' },
  { id: 'camel-case', name: 'camelCase', sample: '900tools by anantgrow' },
  { id: 'snake-case', name: 'snake_case', sample: '900tools by anantgrow' },
  { id: 'kebab-case', name: 'kebab-case', sample: '900tools by anantgrow' },
  { id: 'reverse-text', name: 'Reverse Text', sample: '900Tools' },
  { id: 'sort-lines', name: 'Sort Lines A-Z', sample: 'Zebra\nApple\nMango' },
  { id: 'dedupe-lines', name: 'Remove Duplicates', sample: 'Apple\nBanana\nApple' },
  { id: 'text-to-binary', name: 'Text to Binary', sample: '900Tools' },
  { id: 'binary-to-text', name: 'Binary to Text', sample: '00111001 00110000 00110000' },
  { id: 'text-to-hex', name: 'Text to Hex', sample: '900Tools' },
  { id: 'rot13', name: 'ROT13 Cipher', sample: '900Tools Secret' },
  { id: 'color-picker', name: 'Color Converter', sample: '#D9B76E' },
  { id: 'sha256', name: 'SHA-256 Hash', sample: '900Tools by AnantGrow.com' },
  { id: 'uuid-generator', name: 'UUID Generator', sample: '5' },
  { id: 'password-generator', name: 'Password Gen', sample: '16' },
  { id: 'timestamp', name: 'Unix Timestamp', sample: '1764055875' },
  { id: 'percentage', name: 'Percentage Calc', sample: '15% of 2000' },
  { id: 'url-slug', name: 'URL Slug', sample: '900Tools by AnantGrow!' },
  { id: 'fake-address', name: 'Fake Address', sample: 'US' },
  { id: 'fake-name', name: 'Fake Name', sample: 'US' },
];

let favorites = ['json-formatter', 'base64-encode', 'color-picker', 'password-generator'];
let activeTool = null;

const searchInput = document.getElementById('searchInput');
const toolList = document.getElementById('toolList');
const workbench = document.getElementById('workbench');
const wbTitle = document.getElementById('wbTitle');
const wbInput = document.getElementById('wbInput');
const wbOutput = document.getElementById('wbOutput');
const favBtn = document.getElementById('favBtn');
const colorPickerRow = document.getElementById('colorPickerRow');
const nativeColor = document.getElementById('nativeColor');
const openWebBtn = document.getElementById('openWebBtn');

function loadFavorites() {
  if (typeof chrome !== 'undefined' && chrome.storage?.local) {
    chrome.storage.local.get(['favorites'], (res) => {
      if (Array.isArray(res.favorites)) favorites = res.favorites;
      renderList();
    });
  } else {
    renderList();
  }
}

function saveFavorites() {
  if (typeof chrome !== 'undefined' && chrome.storage?.local) {
    chrome.storage.local.set({ favorites });
  }
}

async function runTool(tool, raw) {
  const txt = raw || tool.sample;
  try {
    switch (tool.id) {
      case 'json-formatter': return JSON.stringify(JSON.parse(txt), null, 2);
      case 'json-minify': return JSON.stringify(JSON.parse(txt));
      case 'base64-encode': return btoa(unescape(encodeURIComponent(txt)));
      case 'base64-decode': return decodeURIComponent(escape(atob(txt.trim())));
      case 'url-encode': return encodeURIComponent(txt);
      case 'url-decode': return decodeURIComponent(txt);
      case 'jwt-decoder': {
        const parts = txt.split('.');
        if (parts.length < 2) return 'Invalid JWT';
        const dec = (s) => JSON.stringify(JSON.parse(atob(s.replace(/-/g, '+').replace(/_/g, '/'))), null, 2);
        return `HEADER:\n${dec(parts[0])}\n\nPAYLOAD:\n${dec(parts[1])}`;
      }
      case 'word-counter': {
        const words = txt.trim() ? txt.trim().split(/\s+/).length : 0;
        return `Words: ${words}\nCharacters: ${txt.length}\nLines: ${txt.split(/\r?\n/).length}`;
      }
      case 'uppercase': return txt.toUpperCase();
      case 'lowercase': return txt.toLowerCase();
      case 'title-case': return txt.replace(/\b\w/g, (c) => c.toUpperCase());
      case 'camel-case': return txt.trim().toLowerCase().replace(/[^a-z0-9]+(.)/g, (_, c) => c.toUpperCase());
      case 'snake-case': return txt.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
      case 'kebab-case': return txt.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      case 'reverse-text': return Array.from(txt).reverse().join('');
      case 'sort-lines': return txt.split(/\r?\n/).sort((a, b) => a.localeCompare(b)).join('\n');
      case 'dedupe-lines': return Array.from(new Set(txt.split(/\r?\n/))).join('\n');
      case 'text-to-binary': return Array.from(new TextEncoder().encode(txt)).map((b) => b.toString(2).padStart(8, '0')).join(' ');
      case 'binary-to-text': {
        const bins = txt.trim().split(/\s+/).filter((b) => /^[01]+$/.test(b));
        return new TextDecoder().decode(new Uint8Array(bins.map((b) => parseInt(b, 2))));
      }
      case 'text-to-hex': return Array.from(new TextEncoder().encode(txt)).map((b) => b.toString(16).padStart(2, '0')).join(' ');
      case 'rot13': return txt.replace(/[a-zA-Z]/g, (c) => String.fromCharCode((c <= 'Z' ? 90 : 122) >= c.charCodeAt(0) + 13 ? c.charCodeAt(0) + 13 : c.charCodeAt(0) - 13));
      case 'color-picker': {
        const clean = txt.trim().replace(/^#/, '');
        const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
        if (!/^[0-9a-fA-F]{6}$/.test(full)) return 'Enter a valid 6-digit hex (e.g. #D9B76E)';
        const r = parseInt(full.slice(0, 2), 16), g = parseInt(full.slice(2, 4), 16), b = parseInt(full.slice(4, 6), 16);
        return `HEX: #${full.toUpperCase()}\nRGB: rgb(${r}, ${g}, ${b})`;
      }
      case 'sha256': {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
        return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
      }
      case 'uuid-generator': {
        const count = Math.min(20, Math.max(1, parseInt(txt, 10) || 5));
        return Array.from({ length: count }, () => crypto.randomUUID()).join('\n');
      }
      case 'password-generator': {
        const len = Math.min(64, Math.max(6, parseInt(txt, 10) || 16));
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*';
        const arr = crypto.getRandomValues(new Uint32Array(len));
        return Array.from(arr, (v) => chars[v % chars.length]).join('');
      }
      case 'timestamp': {
        const num = Number(txt.trim());
        const d = Number.isFinite(num) ? new Date(num < 1e12 ? num * 1000 : num) : new Date();
        return `UTC: ${d.toUTCString()}\nISO: ${d.toISOString()}\nUnix (s): ${Math.floor(d.getTime() / 1000)}`;
      }
      case 'percentage': {
        const m = txt.match(/([\d.]+)\s*%?\s*(?:of)?\s*([\d.]+)/i);
        if (!m) return 'Format: 15% of 2000';
        const pct = Number(m[1]), val = Number(m[2]);
        return `${pct}% of ${val} = ${((pct / 100) * val).toFixed(4)}`;
      }
      case 'url-slug': return txt.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      case 'fake-address':
      case 'fake-name': {
        const COUNTRIES = [
          { keys: ['us', 'usa', 'united states', 'america'], name: 'United States', first: ['Liam', 'Emma', 'Noah', 'Olivia', 'Ethan'], mid: ['Alexander', 'Grace', 'James', 'Marie'], last: ['Smith', 'Johnson', 'Williams', 'Brown'], streets: ['Oak Ave', 'Maple St', 'Sunset Blvd'], cities: ['Austin, TX 78701', 'Seattle, WA 98101', 'New York, NY 10001'], phone: '+1-555-' },
          { keys: ['in', 'india', 'ind'], name: 'India', first: ['Aarav', 'Diya', 'Rohan', 'Ananya', 'Kabir'], mid: ['Kumar', 'Rajesh', 'Devi', 'Vikram'], last: ['Sharma', 'Patel', 'Verma', 'Singh'], streets: ['MG Road', 'Linking Rd', 'Brigade Rd'], cities: ['Mumbai, MH 400001', 'Bengaluru, KA 560001', 'New Delhi, DL 110001'], phone: '+91-98' },
          { keys: ['uk', 'gb', 'united kingdom', 'england', 'britain'], name: 'United Kingdom', first: ['Oliver', 'Amelia', 'George', 'Isla'], mid: ['Edward', 'Rose', 'Arthur', 'Elizabeth'], last: ['Taylor', 'Davies', 'Evans', 'Wilson'], streets: ['Baker St', 'High St', 'King Rd'], cities: ['London SW1A 1AA', 'Manchester M1 1AE'], phone: '+44-7700-' },
          { keys: ['ca', 'canada'], name: 'Canada', first: ['Lucas', 'Charlotte', 'Benjamin', 'Mia'], mid: ['Thomas', 'Claire', 'Henry'], last: ['Tremblay', 'Roy', 'Lee', 'Martin'], streets: ['Yonge St', 'Robson St', 'Queen St'], cities: ['Toronto, ON M5V 2T6', 'Vancouver, BC V6B 1A1'], phone: '+1-416-' },
          { keys: ['au', 'australia'], name: 'Australia', first: ['Jack', 'Chloe', 'William', 'Grace'], mid: ['Lachlan', 'Ruby', 'Samuel'], last: ['Kelly', 'Ryan', 'White', 'Harris'], streets: ['George St', 'Collins St', 'Bourke St'], cities: ['Sydney NSW 2000', 'Melbourne VIC 3000'], phone: '+61-400-' },
          { keys: ['de', 'germany', 'deutschland'], name: 'Germany', first: ['Lukas', 'Hannah', 'Leon', 'Mia'], mid: ['Maximilian', 'Sophie', 'Paul'], last: ['Müller', 'Schmidt', 'Schneider', 'Weber'], streets: ['Hauptstraße', 'Bahnhofstraße'], cities: ['10115 Berlin', '80331 München'], phone: '+49-151-' },
          { keys: ['fr', 'france'], name: 'France', first: ['Gabriel', 'Louise', 'Raphaël', 'Jade'], mid: ['Louis', 'Camille', 'Antoine'], last: ['Martin', 'Bernard', 'Dubois', 'Moreau'], streets: ['Rue de Rivoli', 'Avenue Montaigne'], cities: ['75001 Paris', '69002 Lyon'], phone: '+33-6-' },
          { keys: ['jp', 'japan'], name: 'Japan', first: ['Haruto', 'Yui', 'Sota', 'Hina'], mid: ['Kenji', 'Aoi', 'Ren'], last: ['Sato', 'Suzuki', 'Takahashi', 'Tanaka'], streets: ['Omotesando', 'Chuo-dori'], cities: ['Shibuya-ku, Tokyo 150-0001', 'Kita-ku, Osaka 530-0001'], phone: '+81-90-' },
          { keys: ['br', 'brazil'], name: 'Brazil', first: ['Miguel', 'Alice', 'Arthur', 'Sophia'], mid: ['Henrique', 'Beatriz', 'Gabriel'], last: ['Silva', 'Santos', 'Oliveira', 'Souza'], streets: ['Av. Paulista', 'Rua Augusta'], cities: ['São Paulo, SP 01310-100', 'Rio de Janeiro, RJ 20040-002'], phone: '+55-11-9' },
          { keys: ['sg', 'singapore'], name: 'Singapore', first: ['Ethan', 'Chloe', 'Ryan', 'Ashley'], mid: ['Wei', 'Min', 'Jia'], last: ['Tan', 'Lim', 'Lee', 'Ng'], streets: ['Orchard Rd', 'Marina Blvd'], cities: ['Singapore 238801', 'Singapore 018989'], phone: '+65-81' },
          { keys: ['nl', 'netherlands'], name: 'Netherlands', first: ['Daan', 'Emma', 'Sem', 'Julia'], mid: ['van', 'de', 'Johannes'], last: ['Jansen', 'Bakker', 'Visser'], streets: ['Damrak', 'Keizersgracht'], cities: ['1012 LP Amsterdam', '3011 AD Rotterdam'], phone: '+31-6-' },
          { keys: ['pk', 'pakistan'], name: 'Pakistan', first: ['Zain', 'Ayesha', 'Bilal', 'Fatima'], mid: ['Tariq', 'Noor', 'Usman'], last: ['Khan', 'Ahmed', 'Ali', 'Raza'], streets: ['Shahrah-e-Faisal', 'Mall Road', 'Jinnah Ave'], cities: ['Karachi 75500', 'Lahore 54000', 'Islamabad 44000'], phone: '+92-300-' },
          { keys: ['ae', 'uae', 'dubai', 'emirates'], name: 'UAE', first: ['Omar', 'Mariam', 'Rashid', 'Noor'], mid: ['Saeed', 'Khalid', 'Fatima'], last: ['Al Maktoum', 'Hassan', 'Mansoor'], streets: ['Sheikh Zayed Rd', 'Jumeirah Beach Rd'], cities: ['Dubai, UAE', 'Abu Dhabi, UAE'], phone: '+971-50-' },
          { keys: ['sa', 'saudi', 'saudi arabia'], name: 'Saudi Arabia', first: ['Mohammed', 'Sara', 'Abdullah', 'Lama'], mid: ['Faisal', 'Salman', 'Nasser'], last: ['Al-Saud', 'Al-Qahtani', 'Al-Harbi'], streets: ['King Fahd Rd', 'Olaya St'], cities: ['Riyadh 11564', 'Jeddah 21442'], phone: '+966-50-' },
        ];
        const q = txt.trim().toLowerCase();
        const c = COUNTRIES.find((x) => x.keys.some((k) => q === k || q.includes(k))) || {
          name: txt.trim() || 'International',
          first: ['Alex', 'Jordan', 'Taylor', 'Sam'],
          mid: ['Michael', 'Lee', 'Marie', 'James'],
          last: ['Morgan', 'Reed', 'Cole', 'Parker'],
          streets: ['Central Ave', 'Main St', 'Park Blvd'],
          cities: [`Capital City, ${txt.trim() || 'Global'} 10001`],
          phone: '+1-555-',
        };
        const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
        if (tool.id === 'fake-name') return `${pick(c.first)} ${pick(c.mid)} ${pick(c.last)}`;
        const house = Math.floor(10 + Math.random() * 980);
        const phone = `${c.phone}${Math.floor(1000000 + Math.random() * 8999999)}`;
        return `${c.name}\n${house} ${pick(c.streets)}\n${pick(c.cities)}\nPhone: ${phone}`;
      }
      default: return txt;
    }
  } catch (e) {
    return `Error: ${e.message}`;
  }
}

function renderList() {
  const q = searchInput.value.trim().toLowerCase();
  const sorted = [...TOOLS].sort((a, b) => {
    const af = favorites.includes(a.id) ? 0 : 1;
    const bf = favorites.includes(b.id) ? 0 : 1;
    return af - bf;
  });
  const filtered = sorted.filter((t) => t.name.toLowerCase().includes(q) || t.id.includes(q));
  toolList.innerHTML = '';
  for (const t of filtered) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tool-card';
    const isFav = favorites.includes(t.id);
    btn.innerHTML = `<span>${t.name}</span><span class="star ${isFav ? 'active' : ''}">★</span>`;
    btn.onclick = () => openTool(t);
    toolList.appendChild(btn);
  }
}

async function openTool(tool) {
  activeTool = tool;
  toolList.classList.add('hidden');
  workbench.classList.remove('hidden');
  wbTitle.textContent = tool.name;
  wbInput.value = '';
  wbInput.placeholder = tool.sample;
  openWebBtn.href = `https://tools.anantgrow.com/tool/${tool.id}`;
  colorPickerRow.classList.toggle('hidden', tool.id !== 'color-picker');
  favBtn.classList.toggle('active', favorites.includes(tool.id));
  wbOutput.textContent = await runTool(tool, tool.sample);
}

searchInput.addEventListener('input', renderList);
document.getElementById('backBtn').onclick = () => {
  activeTool = null;
  workbench.classList.add('hidden');
  toolList.classList.remove('hidden');
  openWebBtn.href = 'https://tools.anantgrow.com';
};
document.getElementById('runBtn').onclick = async () => {
  if (activeTool) wbOutput.textContent = await runTool(activeTool, wbInput.value);
};
wbInput.addEventListener('input', async () => {
  if (activeTool) wbOutput.textContent = await runTool(activeTool, wbInput.value);
});
nativeColor.addEventListener('input', async () => {
  wbInput.value = nativeColor.value.toUpperCase();
  if (activeTool) wbOutput.textContent = await runTool(activeTool, wbInput.value);
});
document.getElementById('copyBtn').onclick = () => {
  navigator.clipboard.writeText(wbOutput.textContent || '');
};
document.getElementById('clearBtn').onclick = async () => {
  wbInput.value = '';
  if (activeTool) wbOutput.textContent = await runTool(activeTool, activeTool.sample);
};
favBtn.onclick = () => {
  if (!activeTool) return;
  if (favorites.includes(activeTool.id)) {
    favorites = favorites.filter((id) => id !== activeTool.id);
  } else {
    favorites.unshift(activeTool.id);
  }
  favBtn.classList.toggle('active', favorites.includes(activeTool.id));
  saveFavorites();
  renderList();
};

const shortcutsPanel = document.getElementById('shortcutsPanel');
document.getElementById('shortcutsBtn').onclick = () => {
  shortcutsPanel.classList.toggle('hidden');
};
document.getElementById('closeShortcutsBtn').onclick = () => {
  shortcutsPanel.classList.add('hidden');
};

document.addEventListener('keydown', async (e) => {
  if (e.key === '/' && document.activeElement !== searchInput && document.activeElement !== wbInput) {
    e.preventDefault();
    searchInput.focus();
  } else if (e.key === 'Escape') {
    if (!shortcutsPanel.classList.contains('hidden')) {
      shortcutsPanel.classList.add('hidden');
    } else if (activeTool) {
      document.getElementById('backBtn').click();
    }
  } else if (e.ctrlKey && e.key === 'Enter' && activeTool) {
    e.preventDefault();
    wbOutput.textContent = await runTool(activeTool, wbInput.value);
  } else if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'c' && activeTool) {
    e.preventDefault();
    navigator.clipboard.writeText(wbOutput.textContent || '');
  } else if (e.altKey) {
    const map = { j: 'json-formatter', p: 'password-generator', b: 'base64-encode', c: 'color-picker', a: 'fake-address', n: 'fake-name' };
    const targetId = map[e.key.toLowerCase()];
    const found = TOOLS.find((t) => t.id === targetId);
    if (found) {
      e.preventDefault();
      shortcutsPanel.classList.add('hidden');
      openTool(found);
    }
  }
});

loadFavorites();
