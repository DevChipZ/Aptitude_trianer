import { randInt, pickRandom, buildUniqueOptions } from './utils.js';

export function generateProfitLossQuestion(difficulty = 'easy') {
  const variant = difficulty === 'easy'
    ? pickRandom(['cpSpRatio', 'basicProfit'])
    : difficulty === 'medium'
      ? pickRandom(['markupDiscount', 'sameSpTrap'])
      : pickRandom(['dishonestDealer', 'markupDiscount']);

  if (variant === 'basicProfit') {
    const cp = pickRandom([400, 500, 600, 800, 1200]);
    const pct = pickRandom([12, 15, 20, 25, 30]);
    const sp = cp + (cp * pct) / 100;
    const { options, correctIndex } = buildUniqueOptions(
      sp,
      [sp + 40, sp - 30, cp + pct, sp + 60],
      (v) => `₹${v}`
    );
    return {
      topicId: 'profitLoss',
      topicName: 'Profit & Loss',
      difficulty,
      targetSeconds: 25,
      question: `A trader buys an article for ₹${cp} and sells it at a ${pct}% profit. What is the selling price?`,
      options,
      correctIndex,
      standardSteps: `SP = CP × (100 + Profit%) / 100 = ${cp} × ${100 + pct} / 100 = ₹${sp}.`,
      shortcutTrick: `Calculate ${pct}% of ${cp} (= ₹${(cp * pct) / 100}) directly and add to ₹${cp} = ₹${sp}.`
    };
  }

  if (variant === 'cpSpRatio') {
    const pairs = [
      { cpCount: 20, spCount: 16, pct: 25 },
      { cpCount: 15, spCount: 12, pct: 25 },
      { cpCount: 25, spCount: 20, pct: 25 },
      { cpCount: 12, spCount: 10, pct: 20 },
      { cpCount: 18, spCount: 15, pct: 20 }
    ];
    const p = pickRandom(pairs);
    const { options, correctIndex } = buildUniqueOptions(
      p.pct,
      [p.pct - 5, p.pct + 5, 15, 30],
      (v) => `${v}% profit`
    );
    return {
      topicId: 'profitLoss',
      topicName: 'Profit & Loss',
      difficulty,
      targetSeconds: 30,
      question: `The cost price of ${p.cpCount} articles is equal to the selling price of ${p.spCount} articles. Find the profit percentage.`,
      options,
      correctIndex,
      standardSteps: `${p.cpCount} × CP = ${p.spCount} × SP ⇒ SP/CP = ${p.cpCount}/${p.spCount}. Profit% = [(${p.cpCount} - ${p.spCount}) / ${p.spCount}] × 100 = ${p.pct}%.`,
      shortcutTrick: `Article Difference Trick: Always divide by the SP article count! (${p.cpCount} - ${p.spCount}) / ${p.spCount} = ${p.pct}%.`
    };
  }

  if (variant === 'markupDiscount') {
    const markup = pickRandom([20, 25, 40, 50]);
    const discount = pickRandom([10, 15, 20]);
    const net = Number((markup - discount - (markup * discount) / 100).toFixed(2));
    const { options, correctIndex } = buildUniqueOptions(
      net,
      [markup - discount, Number((net + 3).toFixed(2)), Number((net - 2.5).toFixed(2)), markup],
      (v) => `${v}% profit`
    );
    return {
      topicId: 'profitLoss',
      topicName: 'Profit & Loss',
      difficulty,
      targetSeconds: 35,
      question: `A shopkeeper marks his goods ${markup}% above cost price and allows a discount of ${discount}%. What is his net profit percentage?`,
      options,
      correctIndex,
      standardSteps: `Let CP = 100. MP = ${100 + markup}. SP = ${100 + markup} × ${(100 - discount) / 100} = ${100 + net}. Net Profit = ${net}%.`,
      shortcutTrick: `Successive Formula: M - D - (M×D)/100 = ${markup} - ${discount} - (${markup}×${discount}/100) = ${net}%.`
    };
  }

  if (variant === 'sameSpTrap') {
    const x = pickRandom([10, 20, 30]);
    const loss = (x * x) / 100;
    const { options, correctIndex } = buildUniqueOptions(
      `${loss}% loss`,
      ['No profit, no loss (0%)', `${loss}% profit`, `${x}% loss`, `${x / 2}% loss`]
    );
    return {
      topicId: 'profitLoss',
      topicName: 'Profit & Loss',
      difficulty,
      targetSeconds: 25,
      question: `Two laptops are sold at ₹24,000 each. On one, the seller gains ${x}%, and on the other, he loses ${x}%. What is his overall gain or loss percentage?`,
      options,
      correctIndex,
      standardSteps: `When two items have identical SP and equal profit/loss% (x%), there is ALWAYS a net loss of x² / 100 = ${x}² / 100 = ${loss}%.`,
      shortcutTrick: `Ignore the ₹24,000 selling price! Same SP + Same ±x% = Always (x²/100)% LOSS = ${loss}% loss.`
    };
  }

  // dishonestDealer
  const weights = [
    { used: 800, pct: 25 },
    { used: 900, pct: 11.11 },
    { used: 750, pct: 33.33 },
    { used: 950, pct: 5.26 }
  ];
  const w = pickRandom(weights);
  const { options, correctIndex } = buildUniqueOptions(
    w.pct,
    [Number(((1000 - w.used) / 10).toFixed(2)), Number((w.pct + 4).toFixed(2)), 15, 20],
    (v) => `${v}%`
  );
  return {
    topicId: 'profitLoss',
    topicName: 'Profit & Loss',
    difficulty,
    targetSeconds: 35,
    question: `A dishonest grocer claims to sell rice at cost price, but uses a false weight of ${w.used}g instead of 1000g. Find his actual profit percentage.`,
    options,
    correctIndex,
    standardSteps: `Profit% = [Error / True Value - Error] × 100 = [${1000 - w.used} / ${w.used}] × 100 = ${w.pct}%.`,
    shortcutTrick: `Profit is earned on the weight actually given out: (${1000 - w.used}g saved / ${w.used}g given) × 100 = ${w.pct}%.`
  };
}
