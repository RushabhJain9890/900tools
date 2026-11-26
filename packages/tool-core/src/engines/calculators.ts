import type { ToolResult } from '../types.js';

export function calculateBmi(weightKg: number, heightCm: number): ToolResult {
  if (weightKg <= 0 || heightCm <= 0) return { ok: false, error: 'Weight and height must be positive.' };
  const hM = heightCm / 100;
  const bmi = weightKg / (hM * hM);
  const cat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal weight' : bmi < 30 ? 'Overweight' : 'Obese';
  return { ok: true, output: `BMI: ${bmi.toFixed(2)} kg/m²\nCategory: ${cat}\nHealthy Range: 18.5 - 24.9`, data: { bmi, cat } };
}

export function calculateBmr(weightKg: number, heightCm: number, age: number, sex: 'male' | 'female' = 'male'): ToolResult {
  if (weightKg <= 0 || heightCm <= 0 || age <= 0) return { ok: false, error: 'Enter positive weight, height, and age.' };
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'male' ? 5 : -161);
  return {
    ok: true,
    output: [
      `BMR (Mifflin-St Jeor): ${Math.round(base)} kcal/day`,
      `Sedentary (×1.2): ${Math.round(base * 1.2)} kcal/day`,
      `Lightly Active (×1.375): ${Math.round(base * 1.375)} kcal/day`,
      `Moderately Active (×1.55): ${Math.round(base * 1.55)} kcal/day`,
      `Very Active (×1.725): ${Math.round(base * 1.725)} kcal/day`,
    ].join('\n'),
    data: { bmr: Math.round(base) },
  };
}

export function calculateCompoundInterest(principal: number, annualRatePct: number, years: number, compoundsPerYear = 12): ToolResult {
  if (principal < 0 || annualRatePct < 0 || years <= 0 || compoundsPerYear <= 0) {
    return { ok: false, error: 'Enter valid non-negative principal/rate and positive years/frequency.' };
  }
  const r = annualRatePct / 100;
  const amount = principal * (1 + r / compoundsPerYear) ** (compoundsPerYear * years);
  const interest = amount - principal;
  return {
    ok: true,
    output: `Final Amount: ${amount.toFixed(2)}\nTotal Interest: ${interest.toFixed(2)}\nPrincipal: ${principal.toFixed(2)} | Rate: ${annualRatePct}% | Years: ${years}`,
    data: { amount, interest },
  };
}

export function calculatePpf(yearlyDeposit: number, years = 15, ratePct = 7.1): ToolResult {
  if (yearlyDeposit <= 0 || years < 1) return { ok: false, error: 'Yearly deposit and years must be positive.' };
  const r = ratePct / 100;
  let balance = 0;
  for (let y = 0; y < years; y++) {
    balance = (balance + yearlyDeposit) * (1 + r);
  }
  const invested = yearlyDeposit * years;
  return {
    ok: true,
    output: `PPF Maturity Value (${years} yrs @ ${ratePct}%): ${balance.toFixed(2)}\nTotal Invested: ${invested.toFixed(2)}\nTotal Interest: ${(balance - invested).toFixed(2)}`,
    data: { balance, invested },
  };
}

export function calculateBreakEven(fixedCosts: number, pricePerUnit: number, variableCostPerUnit: number): ToolResult {
  const margin = pricePerUnit - variableCostPerUnit;
  if (margin <= 0) return { ok: false, error: 'Selling price per unit must exceed variable cost per unit.' };
  const units = Math.ceil(fixedCosts / margin);
  const revenue = units * pricePerUnit;
  return {
    ok: true,
    output: `Break-Even Units: ${units.toLocaleString()}\nBreak-Even Revenue: ${revenue.toFixed(2)}\nContribution Margin/Unit: ${margin.toFixed(2)}`,
    data: { units, revenue, margin },
  };
}

export function calculateSaasMetrics(cac: number, arpuMonthly: number, grossMarginPct: number, monthlyChurnPct: number): ToolResult {
  if (cac < 0 || arpuMonthly <= 0 || monthlyChurnPct <= 0) return { ok: false, error: 'ARPU and churn must be positive.' };
  const gm = grossMarginPct / 100;
  const churn = monthlyChurnPct / 100;
  const ltv = (arpuMonthly * gm) / churn;
  const ratio = cac > 0 ? ltv / cac : 0;
  const paybackMonths = cac / (arpuMonthly * gm);
  return {
    ok: true,
    output: `Customer LTV: ${ltv.toFixed(2)}\nLTV:CAC Ratio: ${ratio.toFixed(2)}x\nCAC Payback: ${paybackMonths.toFixed(1)} months`,
    data: { ltv, ratio, paybackMonths },
  };
}

export function calculateHraExemption(basicSalary: number, hraReceived: number, rentPaid: number, isMetro = true): ToolResult {
  if (basicSalary <= 0) return { ok: false, error: 'Basic salary must be positive.' };
  const a = hraReceived;
  const b = Math.max(0, rentPaid - 0.1 * basicSalary);
  const c = (isMetro ? 0.5 : 0.4) * basicSalary;
  const exempt = Math.min(a, b, c);
  return {
    ok: true,
    output: `Exempt HRA: ${exempt.toFixed(2)}\nTaxable HRA: ${Math.max(0, hraReceived - exempt).toFixed(2)}\nRule: min(HRA received=${a}, Rent-10%Basic=${b.toFixed(2)}, ${isMetro ? '50%' : '40%'} Basic=${c.toFixed(2)})`,
    data: { exempt },
  };
}

export function calculatePrimeGcdLcm(input: string): ToolResult {
  const nums = input.split(/[\s,;]+/).filter(Boolean).map(Number).filter((n) => Number.isInteger(n) && n > 0);
  if (nums.length === 0) return { ok: false, error: 'Enter positive integers separated by spaces or commas.' };
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const lcm = (a: number, b: number): number => (a * b) / gcd(a, b);
  const g = nums.reduce(gcd);
  const l = nums.reduce(lcm);
  const factorize = (n: number) => {
    const f: number[] = [];
    let x = n;
    for (let d = 2; d * d <= x; d++) {
      while (x % d === 0) { f.push(d); x /= d; }
    }
    if (x > 1) f.push(x);
    return f.join(' × ') || String(n);
  };
  return {
    ok: true,
    output: `GCD: ${g}\nLCM: ${l}\nPrime Factorizations:\n${nums.slice(0, 10).map((n) => `  ${n} = ${factorize(n)}`).join('\n')}`,
    data: { gcd: g, lcm: l },
  };
}

export function convertRoman(input: string): ToolResult {
  const s = input.trim().toUpperCase();
  if (!s) return { ok: false, error: 'Enter an integer (1-3999) or a Roman numeral.' };
  if (/^\d+$/.test(s)) {
    let n = Number(s);
    if (n < 1 || n > 3999) return { ok: false, error: 'Integer must be between 1 and 3999.' };
    const table: Array<[number, string]> = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
    let out = '';
    for (const [val, sym] of table) { while (n >= val) { out += sym; n -= val; } }
    return { ok: true, output: `${s} = ${out}`, data: { roman: out } };
  }
  const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const cur = map[s[i]!];
    const next = map[s[i + 1] ?? ''] ?? 0;
    if (!cur) return { ok: false, error: `Invalid Roman numeral character: ${s[i]}` };
    total += cur < next ? -cur : cur;
  }
  return { ok: true, output: `${s} = ${total}`, data: { value: total } };
}

export function calculateLinearRegression(input: string): ToolResult {
  const lines = input.trim().split(/\r?\n/).filter(Boolean);
  const pts: Array<[number, number]> = [];
  for (const l of lines) {
    const [xs, ys] = l.split(/[\s,;]+/).map(Number);
    if (xs !== undefined && ys !== undefined && !Number.isNaN(xs) && !Number.isNaN(ys)) pts.push([xs, ys]);
  }
  if (pts.length < 2) return { ok: false, error: 'Enter at least 2 "x, y" pairs (one per line).' };
  const n = pts.length;
  const sumX = pts.reduce((a, p) => a + p[0], 0);
  const sumY = pts.reduce((a, p) => a + p[1], 0);
  const sumXY = pts.reduce((a, p) => a + p[0] * p[1], 0);
  const sumX2 = pts.reduce((a, p) => a + p[0] * p[0], 0);
  const denom = n * sumX2 - sumX * sumX;
  if (denom === 0) return { ok: false, error: 'All X values are identical; slope is undefined.' };
  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  const meanY = sumY / n;
  const ssTot = pts.reduce((a, p) => a + (p[1] - meanY) ** 2, 0);
  const ssRes = pts.reduce((a, p) => a + (p[1] - (slope * p[0] + intercept)) ** 2, 0);
  const r2 = ssTot === 0 ? 1 : 1 - ssRes / ssTot;
  return {
    ok: true,
    output: `Equation: y = ${slope.toFixed(4)}x + ${intercept.toFixed(4)}\nR²: ${r2.toFixed(5)}\nPoints: ${n}`,
    data: { slope, intercept, r2 },
  };
}
