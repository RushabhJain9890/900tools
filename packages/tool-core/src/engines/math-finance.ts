import type { ToolResult } from '../types.js';

export function calculateEmi(principal: number, annualRatePct: number, tenureMonths: number): ToolResult {
  if (principal <= 0 || annualRatePct < 0 || tenureMonths <= 0) {
    return { ok: false, error: 'Principal and tenure must be positive, and interest rate >= 0.' };
  }
  const r = annualRatePct / 12 / 100;
  const emi = r === 0 ? principal / tenureMonths : (principal * r * (1 + r) ** tenureMonths) / ((1 + r) ** tenureMonths - 1);
  const totalPayment = emi * tenureMonths;
  const totalInterest = totalPayment - principal;
  const output = [
    `Monthly EMI: ${emi.toFixed(2)}`,
    `Total Payment: ${totalPayment.toFixed(2)}`,
    `Total Interest: ${totalInterest.toFixed(2)}`,
    `Principal: ${principal.toFixed(2)} | Rate: ${annualRatePct}% p.a. | Tenure: ${tenureMonths} months`,
    `Formula: EMI = P * r * (1+r)^n / ((1+r)^n - 1)`,
  ].join('\n');
  return { ok: true, output, data: { emi, totalPayment, totalInterest } };
}

export function calculateSip(monthlyInvestment: number, annualReturnPct: number, years: number, stepUpPct = 0): ToolResult {
  if (monthlyInvestment <= 0 || years <= 0) {
    return { ok: false, error: 'Monthly investment and years must be positive.' };
  }
  const r = annualReturnPct / 12 / 100;
  let corpus = 0;
  let invested = 0;
  let currentMonthly = monthlyInvestment;
  for (let y = 0; y < years; y++) {
    for (let m = 0; m < 12; m++) {
      corpus = (corpus + currentMonthly) * (1 + r);
      invested += currentMonthly;
    }
    if (stepUpPct > 0) currentMonthly *= 1 + stepUpPct / 100;
  }
  const wealthGain = corpus - invested;
  const output = [
    `Projected Corpus: ${corpus.toFixed(2)}`,
    `Total Invested: ${invested.toFixed(2)}`,
    `Estimated Returns: ${wealthGain.toFixed(2)}`,
    `Assumptions: ${annualReturnPct}% p.a. compounded monthly, ${stepUpPct}% annual step-up over ${years} yrs`,
  ].join('\n');
  return { ok: true, output, data: { corpus, invested, wealthGain } };
}

export function calculateGst(amount: number, ratePct: number, mode: 'exclusive' | 'inclusive' = 'exclusive'): ToolResult {
  if (amount < 0 || ratePct < 0) return { ok: false, error: 'Amount and GST rate must be non-negative.' };
  let base = amount;
  let gst = 0;
  let total = amount;
  if (mode === 'exclusive') {
    gst = amount * (ratePct / 100);
    total = amount + gst;
  } else {
    base = amount / (1 + ratePct / 100);
    gst = amount - base;
  }
  const cgst = gst / 2;
  const sgst = gst / 2;
  const output = [
    `Base Amount: ${base.toFixed(2)}`,
    `Total GST (${ratePct}%): ${gst.toFixed(2)} (CGST: ${cgst.toFixed(2)} + SGST: ${sgst.toFixed(2)})`,
    `Grand Total: ${total.toFixed(2)}`,
  ].join('\n');
  return { ok: true, output, data: { base, gst, cgst, sgst, total } };
}

export function calculateStatistics(input: string): ToolResult {
  const nums = input
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number);
  if (nums.length === 0 || nums.some((n) => Number.isNaN(n))) {
    return { ok: false, error: 'Enter a list of valid numbers separated by spaces, commas, or newlines.' };
  }
  const sorted = [...nums].sort((a, b) => a - b);
  const sum = nums.reduce((a, b) => a + b, 0);
  const mean = sum / nums.length;
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 === 0 ? (sorted[mid - 1]! + sorted[mid]!) / 2 : sorted[mid]!;
  const variance = nums.reduce((acc, v) => acc + (v - mean) ** 2, 0) / nums.length;
  const stdDev = Math.sqrt(variance);
  const output = [
    `Count: ${nums.length}`,
    `Sum: ${sum}`,
    `Mean: ${mean.toFixed(4)}`,
    `Median: ${median}`,
    `Min: ${sorted[0]} | Max: ${sorted[sorted.length - 1]}`,
    `Std Dev (pop): ${stdDev.toFixed(4)} | Variance: ${variance.toFixed(4)}`,
  ].join('\n');
  return { ok: true, output, data: { count: nums.length, sum, mean, median, min: sorted[0], max: sorted[sorted.length - 1], stdDev } };
}

export function calculatePercentage(a: number, b: number, mode: 'of' | 'isWhatPct' | 'change' = 'of'): ToolResult {
  if (Number.isNaN(a) || Number.isNaN(b)) return { ok: false, error: 'Enter valid numbers.' };
  if (mode === 'of') {
    const res = (a / 100) * b;
    return { ok: true, output: `${a}% of ${b} = ${res}`, data: { result: res } };
  }
  if (mode === 'isWhatPct') {
    if (b === 0) return { ok: false, error: 'Denominator cannot be zero.' };
    const res = (a / b) * 100;
    return { ok: true, output: `${a} is ${res.toFixed(4)}% of ${b}`, data: { result: res } };
  }
  if (a === 0) return { ok: false, error: 'Initial value cannot be zero for % change.' };
  const pct = ((b - a) / Math.abs(a)) * 100;
  return { ok: true, output: `Change from ${a} to ${b}: ${pct >= 0 ? '+' : ''}${pct.toFixed(4)}%`, data: { result: pct } };
}

const LENGTH_TO_M: Record<string, number> = { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 };
const WEIGHT_TO_KG: Record<string, number> = { mg: 1e-6, g: 0.001, kg: 1, lb: 0.45359237, oz: 0.028349523125, t: 1000 };
const DATA_TO_BYTES: Record<string, number> = { B: 1, KB: 1000, MB: 1e6, GB: 1e9, TB: 1e12, KiB: 1024, MiB: 1048576, GiB: 1073741824 };

export function convertUnit(value: number, from: string, to: string, group: 'length' | 'weight' | 'data' | 'temperature'): ToolResult {
  if (Number.isNaN(value)) return { ok: false, error: 'Enter a valid numeric value.' };
  if (group === 'temperature') {
    let c = value;
    if (from === 'F') c = (value - 32) * (5 / 9);
    else if (from === 'K') c = value - 273.15;
    let out = c;
    if (to === 'F') out = c * (9 / 5) + 32;
    else if (to === 'K') out = c + 273.15;
    return { ok: true, output: `${value} °${from} = ${out.toFixed(4)} °${to}`, data: { result: out } };
  }
  const table = group === 'length' ? LENGTH_TO_M : group === 'weight' ? WEIGHT_TO_KG : DATA_TO_BYTES;
  const f = table[from];
  const t = table[to];
  if (!f || !t) return { ok: false, error: `Unsupported unit (${from} -> ${to}).` };
  const result = (value * f) / t;
  return { ok: true, output: `${value} ${from} = ${Number(result.toPrecision(10))} ${to}`, data: { result } };
}

export function calculateAspectRatio(width: number, height: number): ToolResult {
  if (width <= 0 || height <= 0 || !Number.isInteger(width) || !Number.isInteger(height)) {
    return { ok: false, error: 'Width and height must be positive integers.' };
  }
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const g = gcd(width, height);
  const rw = width / g;
  const rh = height / g;
  return {
    ok: true,
    output: `Dimensions: ${width} × ${height} px\nAspect Ratio: ${rw}:${rh}\nDecimal Ratio: ${(width / height).toFixed(4)}\nMegapixels: ${((width * height) / 1e6).toFixed(2)} MP`,
    data: { rw, rh, gcd: g },
  };
}
