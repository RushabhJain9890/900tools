'use client';

import * as React from 'react';
import { Copy, Check, RefreshCw, Bookmark, Trash2 } from 'lucide-react';
import type { ToolDefinition } from '@600tools/tool-registry';

const COUNTRIES = [
  { code: 'US', flag: '🇺🇸', name: 'United States', first: ['Liam', 'Emma', 'Noah', 'Olivia', 'Ethan', 'Sophia'], last: ['Smith', 'Johnson', 'Williams', 'Brown', 'Miller'], streets: ['Oak Ave', 'Maple St', 'Sunset Blvd', 'Cedar Ln'], cities: ['Austin, TX 78701', 'Seattle, WA 98101', 'New York, NY 10001'], phone: '+1-555-' },
  { code: 'IN', flag: '🇮🇳', name: 'India', first: ['Aarav', 'Diya', 'Rohan', 'Ananya', 'Kabir', 'Meera'], last: ['Sharma', 'Patel', 'Verma', 'Singh', 'Kulkarni'], streets: ['MG Road', 'Linking Rd', 'Brigade Rd', 'Park St'], cities: ['Mumbai, MH 400001', 'Bengaluru, KA 560001', 'New Delhi, DL 110001'], phone: '+91-98' },
  { code: 'GB', flag: '🇬🇧', name: 'United Kingdom', first: ['Oliver', 'Amelia', 'George', 'Isla', 'Harry', 'Ava'], last: ['Taylor', 'Davies', 'Evans', 'Wilson', 'Wright'], streets: ['Baker St', 'High St', 'King Rd', 'Victoria Ave'], cities: ['London SW1A 1AA', 'Manchester M1 1AE', 'Bristol BS1 4TR'], phone: '+44-7700-' },
  { code: 'CA', flag: '🇨🇦', name: 'Canada', first: ['Lucas', 'Charlotte', 'Benjamin', 'Mia', 'Logan'], last: ['Tremblay', 'Roy', 'Gagnon', 'Lee', 'Martin'], streets: ['Yonge St', 'Robson St', 'Queen St'], cities: ['Toronto, ON M5V 2T6', 'Vancouver, BC V6B 1A1'], phone: '+1-416-' },
  { code: 'AU', flag: '🇦🇺', name: 'Australia', first: ['Jack', 'Chloe', 'William', 'Grace', 'Leo'], last: ['Kelly', 'Ryan', 'White', 'Harris', 'Martin'], streets: ['George St', 'Collins St', 'Bourke St'], cities: ['Sydney NSW 2000', 'Melbourne VIC 3000'], phone: '+61-400-' },
  { code: 'DE', flag: '🇩🇪', name: 'Germany', first: ['Lukas', 'Hannah', 'Leon', 'Mia', 'Finn'], last: ['Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber'], streets: ['Hauptstraße', 'Bahnhofstraße', 'Berliner Allee'], cities: ['10115 Berlin', '80331 München'], phone: '+49-151-' },
  { code: 'PK', flag: '🇵🇰', name: 'Pakistan', first: ['Zain', 'Ayesha', 'Bilal', 'Fatima', 'Hamza'], last: ['Khan', 'Ahmed', 'Ali', 'Raza', 'Malik'], streets: ['Shahrah-e-Faisal', 'Mall Road', 'Jinnah Ave'], cities: ['Karachi 75500', 'Lahore 54000', 'Islamabad 44000'], phone: '+92-300-' },
  { code: 'AE', flag: '🇦🇪', name: 'UAE', first: ['Omar', 'Mariam', 'Rashid', 'Noor', 'Tariq'], last: ['Al Maktoum', 'Al Nahyan', 'Hassan', 'Mansoor'], streets: ['Sheikh Zayed Rd', 'Jumeirah Beach Rd', 'Al Wasl Rd'], cities: ['Dubai, UAE', 'Abu Dhabi, UAE'], phone: '+971-50-' },
];

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]!;

function luhnCard(prefix: string, len = 16): string {
  let num = prefix;
  while (num.length < len - 1) num += Math.floor(Math.random() * 10);
  let sum = 0;
  for (let i = 0; i < num.length; i++) {
    let d = Number(num[num.length - 1 - i]);
    if (i % 2 === 0) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  const check = (10 - (sum % 10)) % 10;
  return (num + check).replace(/(.{4})/g, '$1 ').trim();
}

export function FakeDataWorkbench({ tool }: { tool: ToolDefinition }) {
  const s = tool.slug.toLowerCase();
  const [countryCode, setCountryCode] = React.useState('US');
  const [output, setOutput] = React.useState('');
  const [saved, setSaved] = React.useState<string[]>([]);
  const [copied, setCopied] = React.useState(false);

  const storageKey = `900tools_saved_${s}`;

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) setSaved(JSON.parse(raw));
    } catch {}
  }, [storageKey]);

  const generate = React.useCallback(() => {
    const c = COUNTRIES.find((x) => x.code === countryCode) ?? COUNTRIES[0]!;
    const fn = pick(c.first);
    const ln = pick(c.last);
    const house = Math.floor(10 + Math.random() * 980);
    const street = pick(c.streets);
    const city = pick(c.cities);
    const phone = `${c.phone}${Math.floor(1000000 + Math.random() * 8999999)}`;

    if (s.includes('address')) {
      setOutput(`${c.name}\n${house} ${street}\n${city}\nPhone: ${phone}`);
    } else if (s.includes('name')) {
      setOutput(`${fn} ${ln}`);
    } else if (s.includes('company')) {
      const suffixes = ['Technologies', 'Digital', 'Labs', 'Solutions', 'Ventures'];
      const name = `${ln} ${pick(suffixes)}`;
      setOutput(`Company: ${name}\nDomain: https://${name.toLowerCase().replace(/\s+/g, '')}.com\nHQ: ${house} ${street}, ${city}`);
    } else if (s.includes('credit-card')) {
      setOutput(`Test Visa: ${luhnCard('4')}\nTest Mastercard: ${luhnCard('52')}\nExpiry: 0${Math.floor(1 + Math.random() * 9)}/29 | CVV: ${Math.floor(100 + Math.random() * 899)}\n(For QA/testing only — not real cards)`);
    } else {
      setOutput(`Name: ${fn} ${ln}\nUsername: ${fn.toLowerCase()}.${ln.toLowerCase()}${Math.floor(10 + Math.random() * 89)}\nEmail: ${fn.toLowerCase()}.${ln.toLowerCase()}@example.com\nPhone: ${phone}\nAddress: ${house} ${street}, ${city}`);
    }
  }, [countryCode, s]);

  React.useEffect(() => {
    generate();
  }, [generate]);

  const saveCurrent = () => {
    if (!output || saved.includes(output)) return;
    const next = [output, ...saved.slice(0, 9)];
    setSaved(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch {}
  };

  const clearSaved = () => {
    setSaved([]);
    try { localStorage.removeItem(storageKey); } catch {}
  };

  return (
    <div className="space-y-5">
      {/* Country Flag Selector */}
      <div className="flex flex-wrap gap-2">
        {COUNTRIES.map((c) => (
          <button
            key={c.code}
            type="button"
            onClick={() => setCountryCode(c.code)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              countryCode === c.code
                ? 'border-gold bg-gold/15 text-gold'
                : 'hairline-border bg-elevated text-ivory hover:border-gold/50'
            }`}
          >
            <span className="text-base">{c.flag}</span>
            <span>{c.name}</span>
          </button>
        ))}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2.5">
        <button type="button" onClick={generate} className="inline-flex h-10 items-center gap-2 rounded-xl bg-gold px-5 text-sm font-bold text-gold-ink hover:bg-gold-hover">
          <RefreshCw className="h-4 w-4" /> Generate New
        </button>
        <button type="button" onClick={() => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="inline-flex h-10 items-center gap-1.5 rounded-xl border hairline-border bg-elevated px-4 text-xs font-semibold text-ivory hover:border-gold">
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-gold" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
        <button type="button" onClick={saveCurrent} className="inline-flex h-10 items-center gap-1.5 rounded-xl border hairline-border bg-elevated px-4 text-xs font-semibold text-ivory hover:border-gold">
          <Bookmark className="h-3.5 w-3.5 text-gold" /> Store / Save
        </button>
      </div>

      {/* Output */}
      <pre className="rounded-xl border hairline-border bg-canvas/80 p-4 font-mono text-sm text-ivory whitespace-pre-wrap">
        {output}
      </pre>

      {/* Stored Items */}
      {saved.length > 0 && (
        <div className="rounded-2xl border hairline-border bg-canvas/50 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gold">Stored ({saved.length})</span>
            <button type="button" onClick={clearSaved} className="inline-flex items-center gap-1 text-xs text-muted hover:text-rose-400">
              <Trash2 className="h-3.5 w-3.5" /> Clear
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {saved.map((item, i) => (
              <pre key={i} className="rounded-lg border hairline-border bg-surface p-2.5 font-mono text-[11px] text-ivory/90 whitespace-pre-wrap">
                {item}
              </pre>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
