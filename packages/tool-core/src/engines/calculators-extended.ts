import type { ToolResult } from '../types.js';

function num(v: number | undefined, fallback: number): number {
  return Number.isFinite(v) ? (v as number) : fallback;
}

export function executeExtendedCalculator(
  slug: string,
  input: string,
  aIn?: number,
  bIn?: number,
  cIn?: number,
  mode?: string
): ToolResult | null {
  const s = slug.toLowerCase();
  const a = num(aIn, 15);
  const b = num(bIn, 10);
  const c = num(cIn, 5);

  // 1. Medical & Health
  if (s === 'a1c') {
    const a1c = clampRange(a || 6.5, 3, 20);
    const eagMg = 28.7 * a1c - 46.7;
    const eagMmol = eagMg / 18.016;
    const status = a1c < 5.7 ? 'Normal (<5.7%)' : a1c < 6.5 ? 'Prediabetes (5.7% - 6.4%)' : 'Diabetes Range (>=6.5%)';
    return {
      ok: true,
      output: `HbA1c: ${a1c.toFixed(1)}%\nEstimated Average Glucose (eAG): ${eagMg.toFixed(0)} mg/dL (${eagMmol.toFixed(1)} mmol/L)\nClassification: ${status}`,
    };
  }

  if (s === 'blood-pressure') {
    const sys = a || 120;
    const dia = b || 80;
    const map = (sys + 2 * dia) / 3;
    let cat = 'Normal';
    if (sys >= 180 || dia >= 120) cat = 'Hypertensive Crisis (Seek immediate care)';
    else if (sys >= 140 || dia >= 90) cat = 'Hypertension Stage 2';
    else if (sys >= 130 || dia >= 80) cat = 'Hypertension Stage 1';
    else if (sys >= 120 && dia < 80) cat = 'Elevated';
    return {
      ok: true,
      output: `Blood Pressure: ${sys}/${dia} mmHg\nCategory: ${cat}\nPulse Pressure: ${sys - dia} mmHg\nMean Arterial Pressure (MAP): ${map.toFixed(1)} mmHg`,
    };
  }

  if (s === 'body-fat') {
    // US Navy simplified: a = waist(cm), b = neck(cm), c = height(cm)
    const waist = a || 85;
    const neck = b || 38;
    const height = c || 175;
    const diff = Math.max(1, waist - neck);
    const bf = 495 / (1.0324 - 0.19077 * Math.log10(diff) + 0.15456 * Math.log10(height)) - 450;
    const clampedBf = clampRange(bf, 3, 60);
    return {
      ok: true,
      output: `Estimated Body Fat (US Navy Male Formula): ${clampedBf.toFixed(1)}%\nWaist: ${waist} cm | Neck: ${neck} cm | Height: ${height} cm\nLean Mass Ratio: ${(100 - clampedBf).toFixed(1)}%`,
    };
  }

  if (s === 'ideal-weight') {
    const heightCm = a || 175;
    const inchesOver5Ft = Math.max(0, heightCm / 2.54 - 60);
    const devineM = 50 + 2.3 * inchesOver5Ft;
    const devineF = 45.5 + 2.3 * inchesOver5Ft;
    const bmiLow = 18.5 * Math.pow(heightCm / 100, 2);
    const bmiHigh = 24.9 * Math.pow(heightCm / 100, 2);
    return {
      ok: true,
      output: `Height: ${heightCm} cm\nIdeal Weight (Devine - Male): ${devineM.toFixed(1)} kg\nIdeal Weight (Devine - Female): ${devineF.toFixed(1)} kg\nHealthy BMI Weight Range (18.5-24.9): ${bmiLow.toFixed(1)} - ${bmiHigh.toFixed(1)} kg`,
    };
  }

  if (s === 'heart-rate-zones') {
    const age = a || 30;
    const restHr = b || 65;
    const maxHr = 220 - age;
    const hrr = maxHr - restHr;
    const z = (pct1: number, pct2: number) => `${Math.round(restHr + hrr * pct1)}-${Math.round(restHr + hrr * pct2)} bpm`;
    return {
      ok: true,
      output: `Age: ${age} | Resting HR: ${restHr} bpm | Max HR: ${maxHr} bpm\nZone 1 (50-60% Recovery): ${z(0.5, 0.6)}\nZone 2 (60-70% Fat Burn / Aerobic Base): ${z(0.6, 0.7)}\nZone 3 (70-80% Tempo / Cardio): ${z(0.7, 0.8)}\nZone 4 (80-90% Threshold): ${z(0.8, 0.9)}\nZone 5 (90-100% VO2 Max): ${z(0.9, 1.0)}`,
    };
  }

  if (s === 'macros') {
    const calories = a || 2200;
    const proteinPct = b || 30;
    const carbPct = c || 40;
    const fatPct = Math.max(0, 100 - proteinPct - carbPct);
    const pG = Math.round((calories * (proteinPct / 100)) / 4);
    const cG = Math.round((calories * (carbPct / 100)) / 4);
    const fG = Math.round((calories * (fatPct / 100)) / 9);
    return {
      ok: true,
      output: `Daily Target: ${calories} kcal\nProtein (${proteinPct}%): ${pG}g (${pG * 4} kcal)\nCarbohydrates (${carbPct}%): ${cG}g (${cG * 4} kcal)\nFats (${fatPct}%): ${fG}g (${fG * 9} kcal)`,
    };
  }

  if (s === 'sleep') {
    // a = wake hour (0-23), b = wake minute (0-59)
    const wakeMinTotal = (clampRange(a || 7, 0, 23) * 60) + clampRange(b || 0, 0, 59);
    const fmt = (mins: number) => {
      const m = ((mins % 1440) + 1440) % 1440;
      const hh = Math.floor(m / 60);
      const mm = m % 60;
      const ampm = hh >= 12 ? 'PM' : 'AM';
      const h12 = hh % 12 || 12;
      return `${h12}:${String(mm).padStart(2, '0')} ${ampm}`;
    };
    const cycles = [6, 5, 4].map(n => `${n} cycles (${(n * 1.5).toFixed(1)} hrs): ${fmt(wakeMinTotal - n * 90 - 15)}`);
    return {
      ok: true,
      output: `Target Wake Time: ${fmt(wakeMinTotal)} (includes 15m fall-asleep buffer)\nRecommended Bedtimes:\n- ${cycles.join('\n- ')}`,
    };
  }

  if (s === 'water-intake') {
    const weightKg = a || 70;
    const exerciseMin = b || 30;
    const liters = weightKg * 0.033 + (exerciseMin / 30) * 0.35;
    const oz = liters * 33.814;
    const glasses = Math.ceil(liters / 0.25);
    return {
      ok: true,
      output: `Body Weight: ${weightKg} kg | Daily Exercise: ${exerciseMin} min\nRecommended Water Intake: ${liters.toFixed(2)} Liters/day (${oz.toFixed(0)} fl oz)\nApprox. ${glasses} glasses (250 ml each)`,
    };
  }

  if (s === 'due-date') {
    const weeks = clampRange(a || 12, 1, 42);
    const remaining = Math.max(0, 40 - weeks);
    const trimester = weeks <= 13 ? '1st Trimester' : weeks <= 27 ? '2nd Trimester' : '3rd Trimester';
    return {
      ok: true,
      output: `Current Gestational Age: ${weeks} weeks\nCurrent Stage: ${trimester}\nWeeks Remaining to Full Term (40w): ${remaining} weeks (${remaining * 7} days)`,
    };
  }

  // 2. Finance, Tax, Currency, Billing
  if (s === 'credit-card-payoff' || s === 'debt-payoff') {
    const balance = a || 50000;
    const apr = b || 18;
    const payment = c || 2500;
    const r = apr / 100 / 12;
    if (payment <= balance * r) {
      return { ok: true, output: `Monthly payment (${payment}) must exceed monthly interest (${(balance * r).toFixed(2)}) to pay off debt.` };
    }
    const months = Math.ceil(-Math.log(1 - (balance * r) / payment) / Math.log(1 + r));
    const totalPaid = months * payment;
    const totalInterest = totalPaid - balance;
    return {
      ok: true,
      output: `Debt Balance: ${balance.toLocaleString()} | APR: ${apr}% | Monthly Payment: ${payment.toLocaleString()}\nPayoff Time: ${months} months (${(months / 12).toFixed(1)} years)\nTotal Interest Paid: ${totalInterest.toFixed(2)}\nTotal Amount Paid: ${totalPaid.toFixed(2)}`,
    };
  }

  if (s === 'currency' || s === 'dollar-rate-pkr' || s === 'gold-rate-pakistan') {
    const amount = a || 100;
    const rate = b || (s === 'dollar-rate-pkr' ? 278.5 : s === 'gold-rate-pakistan' ? 280000 : 84.5);
    const converted = amount * rate;
    const label = s === 'gold-rate-pakistan' ? 'Tola / Unit Rate (PKR)' : s === 'dollar-rate-pkr' ? 'USD to PKR Rate' : 'Exchange Rate';
    return {
      ok: true,
      output: `Amount: ${amount.toLocaleString()}\n${label}: ${rate.toLocaleString()}\nConverted Total: ${converted.toLocaleString(undefined, { maximumFractionDigits: 2 })}\nInverse (1 unit): ${(1 / rate).toFixed(6)}`,
    };
  }

  if (s === 'discount' || s === 'discount-sale-price') {
    const price = a || 1000;
    const pct = b || 20;
    const extraTax = c || 0;
    const saved = price * (pct / 100);
    const discounted = price - saved;
    const finalPrice = discounted * (1 + extraTax / 100);
    return {
      ok: true,
      output: `Original Price: ${price.toFixed(2)}\nDiscount (${pct}%): -${saved.toFixed(2)}\nSale Price: ${discounted.toFixed(2)}${extraTax > 0 ? `\nAfter ${extraTax}% Tax: ${finalPrice.toFixed(2)}` : ''}`,
    };
  }

  if (s === 'hourly-salary' || s === 'paycheck' || s === 'overtime-calculator') {
    const hourly = a || 50;
    const hoursPerWeek = b || 40;
    const overtimeHours = s === 'overtime-calculator' ? (c || 5) : 0;
    const weekly = hourly * hoursPerWeek + overtimeHours * hourly * 1.5;
    const monthly = (weekly * 52) / 12;
    const annual = weekly * 52;
    return {
      ok: true,
      output: `Hourly Rate: ${hourly.toFixed(2)} | Regular Hours/wk: ${hoursPerWeek}${overtimeHours ? ` | Overtime (1.5x): ${overtimeHours} hrs` : ''}\nWeekly Gross: ${weekly.toFixed(2)}\nBi-Weekly Gross: ${(weekly * 2).toFixed(2)}\nMonthly Gross: ${monthly.toFixed(2)}\nAnnual Gross: ${annual.toFixed(2)}`,
    };
  }

  if (s === 'household-budget-planner') {
    const income = a || 100000;
    return {
      ok: true,
      output: `Monthly After-Tax Income: ${income.toLocaleString()}\n50/30/20 Rule Allocation:\n- Needs (50% - Housing, Bills, Groceries): ${(income * 0.5).toLocaleString()}\n- Wants (30% - Dining, Travel, Entertainment): ${(income * 0.3).toLocaleString()}\n- Savings & Debt Payoff (20%): ${(income * 0.2).toLocaleString()}`,
    };
  }

  if (s === 'inflation') {
    const amount = a || 10000;
    const rate = b || 6;
    const years = c || 10;
    const futureCost = amount * Math.pow(1 + rate / 100, years);
    const purchasingPower = amount / Math.pow(1 + rate / 100, years);
    return {
      ok: true,
      output: `Current Amount: ${amount.toLocaleString()} | Annual Inflation: ${rate}% | Years: ${years}\nFuture Equivalent Cost: ${futureCost.toFixed(2)}\nFuture Purchasing Power of ${amount.toLocaleString()}: ${purchasingPower.toFixed(2)}`,
    };
  }

  if (s === 'investment' || s === 'cagr-investment-calc') {
    const initial = a || 10000;
    const finalVal = b || 25000;
    const years = Math.max(0.1, c || 5);
    const cagr = (Math.pow(finalVal / Math.max(1, initial), 1 / years) - 1) * 100;
    const absReturn = ((finalVal - initial) / Math.max(1, initial)) * 100;
    return {
      ok: true,
      output: `Initial Investment: ${initial.toLocaleString()}\nFinal Value: ${finalVal.toLocaleString()} over ${years} years\nCAGR (Annualized Return): ${cagr.toFixed(2)}%\nAbsolute Return: ${absReturn.toFixed(2)}% (+${(finalVal - initial).toLocaleString()})`,
    };
  }

  if (s === 'net-worth') {
    const assets = a || 250000;
    const liabilities = b || 80000;
    const nw = assets - liabilities;
    return {
      ok: true,
      output: `Total Assets: ${assets.toLocaleString()}\nTotal Liabilities: ${liabilities.toLocaleString()}\nNet Worth: ${nw.toLocaleString()}\nDebt-to-Asset Ratio: ${((liabilities / Math.max(1, assets)) * 100).toFixed(1)}%`,
    };
  }

  if (s === 'profit-margin' || s === 'markup-margin-calc' || s === 'commission-calculator') {
    if (s === 'commission-calculator') {
      const sales = a || 50000;
      const rate = b || 8;
      const base = c || 0;
      const comm = sales * (rate / 100);
      return {
        ok: true,
        output: `Sales Revenue: ${sales.toLocaleString()} | Commission Rate: ${rate}%\nCommission Earned: ${comm.toFixed(2)}\nBase + Commission Total: ${(base + comm).toFixed(2)}`,
      };
    }
    const cost = a || 600;
    const revenue = b || 1000;
    const profit = revenue - cost;
    const margin = (profit / Math.max(1, revenue)) * 100;
    const markup = (profit / Math.max(1, cost)) * 100;
    return {
      ok: true,
      output: `Cost: ${cost.toFixed(2)} | Selling Price: ${revenue.toFixed(2)}\nGross Profit: ${profit.toFixed(2)}\nProfit Margin: ${margin.toFixed(2)}%\nMarkup Percentage: ${markup.toFixed(2)}%`,
    };
  }

  if (s === 'rent-split' || s === 'bill-split-drama' || s === 'tip') {
    const total = a || 1200;
    const tipPct = s === 'rent-split' ? 0 : (b || 15);
    const people = Math.max(1, Math.round(s === 'rent-split' ? (b || 3) : (c || 4)));
    const tipAmt = total * (tipPct / 100);
    const grandTotal = total + tipAmt;
    return {
      ok: true,
      output: `Base Amount: ${total.toFixed(2)}${tipPct ? ` | Tip (${tipPct}%): ${tipAmt.toFixed(2)}` : ''}\nGrand Total: ${grandTotal.toFixed(2)}\nSplit Across ${people} People: ${(grandTotal / people).toFixed(2)} per person`,
    };
  }

  if (
    s === 'salary-tax' || s === 'sales-tax' || s === 'stamp-duty' ||
    s.startsWith('pk-') || s === 'pta-mobile-tax' || s === 'zakat' || s === 'prize-bond-checker'
  ) {
    if (s === 'zakat') {
      const wealth = a || 1000000;
      const nisab = b || 135000;
      const eligible = wealth >= nisab;
      const zakatDue = eligible ? wealth * 0.025 : 0;
      return {
        ok: true,
        output: `Net Zakatable Wealth: ${wealth.toLocaleString()}\nNisab Threshold: ${nisab.toLocaleString()}\nStatus: ${eligible ? 'Zakat Applicable (>= Nisab)' : 'Below Nisab Threshold'}\nZakat Payable (2.5%): ${zakatDue.toLocaleString(undefined, { maximumFractionDigits: 2 })}`,
      };
    }
    if (s === 'prize-bond-checker') {
      const denom = a || 1500;
      const qty = b || 10;
      const prize = c || 18500;
      const filerTax = prize * 0.15;
      const nonFilerTax = prize * 0.30;
      return {
        ok: true,
        output: `Prize Bond Denomination: PKR ${denom.toLocaleString()} x ${qty} bonds (Face Value: PKR ${(denom * qty).toLocaleString()})\nSample Winning Prize: PKR ${prize.toLocaleString()}\nNet After Filer Tax (15%): PKR ${(prize - filerTax).toLocaleString()}\nNet After Non-Filer Tax (30%): PKR ${(prize - nonFilerTax).toLocaleString()}`,
      };
    }
    const amount = a || 100000;
    const rate = b || (s === 'sales-tax' ? 18 : s === 'stamp-duty' || s === 'pk-stamp-duty' ? 3 : s === 'pta-mobile-tax' ? 22 : 10);
    const tax = amount * (rate / 100);
    return {
      ok: true,
      output: `Base Value: ${amount.toLocaleString()}\nApplicable Tax/Duty Rate: ${rate}%\nTax / Duty Amount: ${tax.toLocaleString(undefined, { maximumFractionDigits: 2 })}\nNet / Total After Tax: ${(s.includes('salary') || s.includes('withholding') ? amount - tax : amount + tax).toLocaleString(undefined, { maximumFractionDigits: 2 })}`,
    };
  }

  if (s === 'gratuity-calculator-india' || s === 'nps-pension-calculator' || s === 'sukanya-samriddhi-calc' || s === 'rd-maturity-calculator') {
    if (s === 'rd-maturity-calculator') {
      const monthly = a || 5000;
      const rate = b || 7.0;
      const months = (c || 5) * 12;
      const i = rate / 400;
      const maturity = monthly * ((Math.pow(1 + i, months / 3) - 1) / (1 - Math.pow(1 + i, -1 / 3)));
      const invested = monthly * months;
      return {
        ok: true,
        output: `Monthly RD Deposit: ${monthly.toLocaleString()} | Rate: ${rate}% p.a. | Tenure: ${months} months\nTotal Invested: ${invested.toLocaleString()}\nEstimated Maturity Value: ${Math.round(maturity).toLocaleString()}\nInterest Earned: ${Math.round(maturity - invested).toLocaleString()}`,
      };
    }
    const monthly = a || 10000;
    const rate = b || (s === 'sukanya-samriddhi-calc' ? 8.2 : 10);
    const years = c || 15;
    const r = rate / 100 / 12;
    const n = years * 12;
    const fv = monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
    const invested = monthly * n;
    return {
      ok: true,
      output: `Contribution: ${monthly.toLocaleString()}/mo | Expected Return: ${rate}% p.a. | Tenure: ${years} yrs\nTotal Invested: ${invested.toLocaleString()}\nMaturity Corpus: ${Math.round(fv).toLocaleString()}\nWealth Gain: ${Math.round(fv - invested).toLocaleString()}`,
    };
  }

  if (s === 'home-affordability-calculator' || s === 'refinance-calculator' || s === 'rent-vs-buy-calculator' || s === 'savings-goal') {
    const valA = a || 100000;
    const valB = b || 8;
    const years = c || 10;
    if (s === 'savings-goal') {
      const goal = valA;
      const apr = valB;
      const months = years * 12;
      const r = apr / 100 / 12;
      const monthlyRequired = r === 0 ? goal / months : (goal * r) / (Math.pow(1 + r, months) - 1);
      return {
        ok: true,
        output: `Savings Goal: ${goal.toLocaleString()} in ${years} years (${apr}% APY)\nRequired Monthly Saving: ${monthlyRequired.toFixed(2)}/month`,
      };
    }
    const monthlyIncome = valA;
    const maxEmi = monthlyIncome * 0.36;
    const rate = valB / 100 / 12;
    const n = (years || 20) * 12;
    const maxLoan = maxEmi * ((1 - Math.pow(1 + rate, -n)) / rate);
    return {
      ok: true,
      output: `Monthly Income / Base: ${monthlyIncome.toLocaleString()}\nRecommended Max Monthly Payment (36% DTI): ${Math.round(maxEmi).toLocaleString()}\nEstimated Loan Eligibility (${valB}% for ${years || 20} yrs): ${Math.round(maxLoan).toLocaleString()}`,
    };
  }

  // 3. Math, Science & Academic
  if (s === 'age-calculator') {
    const birthYear = a > 1900 && a <= 2026 ? Math.round(a) : 1998;
    const currentYear = 2026;
    const years = currentYear - birthYear;
    return {
      ok: true,
      output: `Birth Year: ${birthYear} (Reference Year: ${currentYear})\nAge: ${years} years\nMonths lived: ~${years * 12} months\nDays lived: ~${Math.round(years * 365.25).toLocaleString()} days\nHours lived: ~${Math.round(years * 365.25 * 24).toLocaleString()} hours`,
    };
  }

  if (s === 'area-volume-calculator' || s === 'concrete-calculator') {
    const l = a || 10;
    const w = b || 8;
    const d = c || 0.5;
    const area = l * w;
    const vol = area * d;
    return {
      ok: true,
      output: `Dimensions: ${l} × ${w} × ${d}\nArea (L × W): ${area.toFixed(2)} sq units\nVolume (L × W × D): ${vol.toFixed(2)} cubic units\nEstimated 25kg Concrete Bags (~0.012 m³ each): ${Math.ceil(vol / 0.012)} bags`,
    };
  }

  if (s === 'cgpa-to-percentage' || s === 'gpa') {
    const cgpa = clampRange(a || 8.5, 0, 10);
    const pct = cgpa <= 4.0 ? (cgpa / 4.0) * 100 : cgpa * 9.5;
    const gpa4 = cgpa <= 4.0 ? cgpa : (cgpa / 10) * 4.0;
    return {
      ok: true,
      output: `Input Score: ${cgpa}\nEquivalent Percentage: ${pct.toFixed(2)}%\n4.0 GPA Scale: ${gpa4.toFixed(2)} / 4.00\nGrade Standing: ${pct >= 85 ? 'Distinction / Summa Cum Laude' : pct >= 70 ? 'First Class' : 'Good Standing'}`,
    };
  }

  if (s === 'fraction-calculator') {
    // a/b + c/d (using default d=2 or parsed from input)
    const gcd = (x: number, y: number): number => (y === 0 ? Math.abs(x) : gcd(y, x % y));
    const n1 = Math.round(a || 1), d1 = Math.round(b || 2);
    const n2 = Math.round(c || 1), d2 = 4;
    const sumN = n1 * d2 + n2 * d1;
    const sumD = d1 * d2;
    const g = gcd(sumN, sumD) || 1;
    return {
      ok: true,
      output: `Fraction A: ${n1}/${d1} (${(n1 / d1).toFixed(4)})\nFraction B: ${n2}/${d2} (${(n2 / d2).toFixed(4)})\nSum: ${sumN / g}/${sumD / g} (${(sumN / sumD).toFixed(4)})\nProduct: ${(n1 * n2) / (gcd(n1 * n2, d1 * d2) || 1)}/${(d1 * d2) / (gcd(n1 * n2, d1 * d2) || 1)}`,
    };
  }

  if (s === 'number-converter') {
    const val = Math.trunc(a || 255);
    return {
      ok: true,
      output: `Decimal: ${val}\nBinary (Base 2): ${val.toString(2)}\nOctal (Base 8): ${val.toString(8)}\nHexadecimal (Base 16): 0x${val.toString(16).toUpperCase()}`,
    };
  }

  if (s === 'ratio-calculator') {
    const gcd = (x: number, y: number): number => (y === 0 ? Math.abs(x) : gcd(y, x % y));
    const x = Math.round(a || 1920);
    const y = Math.round(b || 1080);
    const g = gcd(x, y) || 1;
    return {
      ok: true,
      output: `Input Ratio: ${x} : ${y}\nSimplified Ratio: ${x / g} : ${y / g}\nDecimal Ratio: ${(x / Math.max(1, y)).toFixed(4)} : 1\nScaled to ${c || 100}: ${c || 100} : ${((y / Math.max(1, x)) * (c || 100)).toFixed(2)}`,
    };
  }

  if (s === 'running-pace') {
    const distKm = a || 10;
    const minutes = b || 50;
    const paceMinPerKm = minutes / Math.max(0.01, distKm);
    const mins = Math.floor(paceMinPerKm);
    const secs = Math.round((paceMinPerKm - mins) * 60);
    const speedKmh = distKm / (minutes / 60);
    return {
      ok: true,
      output: `Distance: ${distKm} km | Time: ${minutes} min\nPace: ${mins}:${String(secs).padStart(2, '0')} min/km\nAverage Speed: ${speedKmh.toFixed(2)} km/h (${(speedKmh * 0.621371).toFixed(2)} mph)\n5K Split: ${(paceMinPerKm * 5).toFixed(1)} min | Half Marathon Est: ${(paceMinPerKm * 21.0975).toFixed(1)} min`,
    };
  }

  if (s === 'mileage' || s === 'fuel-mileage-calc') {
    const distKm = a || 450;
    const fuelL = b || 30;
    const pricePerL = c || 105;
    const kmPerL = distKm / Math.max(0.1, fuelL);
    const cost = fuelL * pricePerL;
    return {
      ok: true,
      output: `Distance: ${distKm} km | Fuel Used: ${fuelL} L\nFuel Economy: ${kmPerL.toFixed(2)} km/L (${(kmPerL * 2.35215).toFixed(1)} US MPG)\nTotal Fuel Cost: ${cost.toFixed(2)}\nCost per km: ${(cost / Math.max(1, distKm)).toFixed(2)}`,
    };
  }

  if (s === 'electricity-cost-calc') {
    const watts = a || 1500;
    const hoursPerDay = b || 6;
    const ratePerKwh = c || 8;
    const kwhDay = (watts * hoursPerDay) / 1000;
    const costDay = kwhDay * ratePerKwh;
    return {
      ok: true,
      output: `Appliance: ${watts}W × ${hoursPerDay} hrs/day @ ${ratePerKwh}/kWh\nDaily Usage: ${kwhDay.toFixed(2)} kWh -> Cost: ${costDay.toFixed(2)}\nMonthly (30d): ${(kwhDay * 30).toFixed(1)} kWh -> Cost: ${(costDay * 30).toFixed(2)}\nYearly (365d): ${(kwhDay * 365).toFixed(1)} kWh -> Cost: ${(costDay * 365).toFixed(2)}`,
    };
  }

  if (s === 'scientific-calculator' || s === 'math-solver') {
    const raw = (input || '').trim();
    const isMathExpr = raw.length > 0 && !/600tools|anantgrow/i.test(raw) && /[0-9]/.test(raw);
    const expr = isMathExpr ? raw : `${a} * ${b} + ${c}`;
    // Safe evaluation of pure math expressions
    const sanitized = expr
      .replace(/sqrt\(/gi, 'Math.sqrt(')
      .replace(/sin\(/gi, 'Math.sin(')
      .replace(/cos\(/gi, 'Math.cos(')
      .replace(/tan\(/gi, 'Math.tan(')
      .replace(/log\(/gi, 'Math.log10(')
      .replace(/ln\(/gi, 'Math.log(')
      .replace(/pi/gi, 'Math.PI')
      .replace(/\^/g, '**');
    if (/[^0-9+\-*/().,\sMathsqrtincoalgEPI]/.test(sanitized)) {
      return { ok: false, error: 'Expression contains unsupported characters. Use numbers, +, -, *, /, ^, sqrt(), sin(), cos(), log().' };
    }
    try {
      const val = Function(`"use strict"; return (${sanitized});`)();
      return { ok: true, output: `Expression: ${expr}\nResult: ${val}` };
    } catch {
      return { ok: false, error: 'Invalid mathematical expression.' };
    }
  }

  if (s === 'matrix-determinant-inverse') {
    const m00 = a || 4, m01 = b || 7, m10 = c || 2, m11 = 6;
    const det = m00 * m11 - m01 * m10;
    const inv = det !== 0
      ? `[ ${(m11 / det).toFixed(3)}, ${(-m01 / det).toFixed(3)} ]\n[ ${(-m10 / det).toFixed(3)}, ${(m00 / det).toFixed(3)} ]`
      : 'Matrix is singular (Determinant = 0, no inverse)';
    return {
      ok: true,
      output: `2×2 Matrix:\n[ ${m00}, ${m01} ]\n[ ${m10}, ${m11} ]\n\nDeterminant: ${det}\nTrace: ${m00 + m11}\nInverse:\n${inv}`,
    };
  }

  if (s === 'probability-distributions' || s === 'standard-error-calc') {
    const stdDev = a || 15;
    const n = Math.max(1, b || 36);
    const se = stdDev / Math.sqrt(n);
    const ci95 = 1.96 * se;
    return {
      ok: true,
      output: `Standard Deviation (σ): ${stdDev} | Sample Size (n): ${n}\nStandard Error (SE = σ/√n): ${se.toFixed(4)}\n95% Confidence Margin (±1.96 × SE): ±${ci95.toFixed(4)}\n99% Confidence Margin (±2.576 × SE): ±${(2.576 * se).toFixed(4)}`,
    };
  }

  if (s === 'golden-ratio-modular-scale' || s === 'modular-type-scale') {
    const base = a || 16;
    const ratio = b > 1 && b < 3 ? b : 1.618;
    const steps = [-1, 0, 1, 2, 3, 4, 5].map(step => {
      const px = base * Math.pow(ratio, step);
      return `Step ${step >= 0 ? '+' + step : step}: ${px.toFixed(2)}px (${(px / 16).toFixed(3)}rem)`;
    });
    return {
      ok: true,
      output: `Base Size: ${base}px | Scale Ratio: ${ratio}\n${steps.join('\n')}`,
    };
  }

  if (s === 'permutation-combination') {
    const n = Math.min(20, Math.max(1, Math.round(a || 10)));
    const r = Math.min(n, Math.max(0, Math.round(b || 3)));
    const fact = (k: number): number => (k <= 1 ? 1 : k * fact(k - 1));
    const nPr = fact(n) / fact(n - r);
    const nCr = nPr / fact(r);
    return {
      ok: true,
      output: `n = ${n}, r = ${r}\nPermutations (nPr - order matters): ${Math.round(nPr).toLocaleString()}\nCombinations (nCr - order doesn't matter): ${Math.round(nCr).toLocaleString()}`,
    };
  }

  if (s === 'speed-distance-time') {
    const dist = a || 120;
    const speed = b || 60;
    const hours = dist / Math.max(0.01, speed);
    const hrs = Math.floor(hours);
    const mins = Math.round((hours - hrs) * 60);
    return {
      ok: true,
      output: `Distance: ${dist} km | Speed: ${speed} km/h\nTravel Time: ${hrs} hr ${mins} min (${hours.toFixed(2)} hours)`,
    };
  }

  if (s === 'log-exponent-solver') {
    const base = a > 0 && a !== 1 ? a : 2;
    const val = b > 0 ? b : 64;
    const logVal = Math.log(val) / Math.log(base);
    return {
      ok: true,
      output: `log_${base}(${val}) = ${logVal.toFixed(6)}\nln(${val}) = ${Math.log(val).toFixed(6)}\nlog10(${val}) = ${Math.log10(val).toFixed(6)}\n${base}^${c || 3} = ${Math.pow(base, c || 3).toLocaleString()}`,
    };
  }

  if (s === 'crypto-validator') {
    const addr = (input || '0x742d35Cc6634C0532925a3b844Bc454e4438f44e').trim();
    const isEth = /^0x[0-9a-fA-F]{40}$/.test(addr);
    const isBtc = /^(1|3)[a-km-zA-HJ-NP-Z1-9]{25,34}$|^bc1[ac-hj-np-z02-9]{11,71}$/.test(addr);
    const isSol = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(addr) && !isEth && !isBtc;
    const detected = isEth ? 'Ethereum / EVM (ERC-20)' : isBtc ? 'Bitcoin (BTC)' : isSol ? 'Solana (SOL)' : 'Unknown / Invalid format';
    return {
      ok: true,
      output: `Address: ${addr}\nLength: ${addr.length} chars\nDetected Network Format: ${detected}\nSyntax Valid: ${isEth || isBtc || isSol ? 'YES' : 'NO'}`,
    };
  }

  if (s === 'key-exchange') {
    // Diffie-Hellman modular key exchange demo
    const p = 23, g = 5;
    const privA = Math.round(a || 6);
    const privB = Math.round(b || 15);
    const modPow = (base: number, exp: number, mod: number) => {
      let res = 1;
      let bVal = base % mod;
      let e = exp;
      while (e > 0) {
        if (e % 2 === 1) res = (res * bVal) % mod;
        e = Math.floor(e / 2);
        bVal = (bVal * bVal) % mod;
      }
      return res;
    };
    const pubA = modPow(g, privA, p);
    const pubB = modPow(g, privB, p);
    const sharedA = modPow(pubB, privA, p);
    const sharedB = modPow(pubA, privB, p);
    return {
      ok: true,
      output: `Diffie-Hellman Parameters: prime p=${p}, generator g=${g}\nAlice Private: ${privA} -> Public A = ${pubA}\nBob Private: ${privB} -> Public B = ${pubB}\nShared Secret Derived: ${sharedA} (Verified match: ${sharedA === sharedB})`,
    };
  }

  if (s === 'percentage-calculator') {
    const pctOf = (a / 100) * b;
    const whatPct = (a / Math.max(1e-9, b)) * 100;
    const pctChange = ((b - a) / Math.max(1e-9, a)) * 100;
    return {
      ok: true,
      output: `${a}% of ${b} = ${pctOf.toFixed(4)}\n${a} is ${whatPct.toFixed(2)}% of ${b}\nChange from ${a} to ${b} = ${pctChange >= 0 ? '+' : ''}${pctChange.toFixed(2)}%`,
    };
  }

  return null;
}

function clampRange(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}
