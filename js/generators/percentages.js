import { randInt, pickRandom, buildUniqueOptions } from './utils.js';

export function generatePercentageQuestion(difficulty = 'easy') {
  const variant = difficulty === 'easy'
    ? pickRandom(['basicOf', 'reversePct'])
    : difficulty === 'medium'
      ? pickRandom(['successive', 'consumption'])
      : pickRandom(['examMarks', 'successive']);

  if (variant === 'basicOf') {
    const pct = pickRandom([12, 15, 18, 24, 25, 35, 45, 65]);
    const base = pickRandom([240, 320, 450, 560, 640, 800, 1200]);
    const ans = (pct * base) / 100;
    const { options, correctIndex } = buildUniqueOptions(
      ans,
      [ans + 12, ans - 15, Math.round(ans * 1.1), ans + 24]
    );
    return {
      topicId: 'percentages',
      topicName: 'Percentages',
      difficulty,
      targetSeconds: 25,
      question: `What is ${pct}% of ${base}?`,
      options,
      correctIndex,
      standardSteps: `Formula: (Percentage / 100) × Base = (${pct} / 100) × ${base} = ${ans}.`,
      shortcutTrick: `Split into friendly chunks: 10% of ${base} is ${base / 10}, 5% is ${base / 20}. Combine multiples mentally in under 10 seconds!`
    };
  }

  if (variant === 'reversePct') {
    const pairs = [
      { inc: 25, dec: 20, frac: '1/4 → 1/5' },
      { inc: 20, dec: 16.67, frac: '1/5 → 1/6' },
      { inc: 50, dec: 33.33, frac: '1/2 → 1/3' },
      { inc: 10, dec: 9.09, frac: '1/10 → 1/11' }
    ];
    const p = pickRandom(pairs);
    const { options, correctIndex } = buildUniqueOptions(
      p.dec,
      [p.inc, Number((p.dec + 5).toFixed(2)), Number((p.dec - 3.5).toFixed(2)), 15],
      (v) => `${v}%`
    );
    return {
      topicId: 'percentages',
      topicName: 'Percentages',
      difficulty,
      targetSeconds: 30,
      question: `If A's salary is ${p.inc}% more than B's salary, by what percentage is B's salary less than A's?`,
      options,
      correctIndex,
      standardSteps: `Let B = 100. Then A = ${100 + p.inc}. Difference = ${p.inc}. Required % = (${p.inc} / ${100 + p.inc}) × 100 = ${p.dec}%.`,
      shortcutTrick: `Fraction Ladder (${p.frac}): An increase of +1/n always equals a decrease of -1/(n+1). Memorize: +25% (+1/4) ↔ -20% (-1/5)!`
    };
  }

  if (variant === 'successive') {
    const a = pickRandom([10, 15, 20, 25, 30]);
    const b = pickRandom([-10, -15, -20, 10, 20]);
    const net = Number((a + b + (a * b) / 100).toFixed(2));
    const dir = net >= 0 ? 'increase' : 'decrease';
    const absNet = Math.abs(net);
    const { options, correctIndex } = buildUniqueOptions(
      `${absNet}% ${dir}`,
      [
        `${Math.abs(a + b)}% ${a + b >= 0 ? 'increase' : 'decrease'}`,
        `${absNet + 2}% ${dir}`,
        `${absNet}% ${net >= 0 ? 'decrease' : 'increase'}`,
        'No change (0%)'
      ]
    );
    return {
      topicId: 'percentages',
      topicName: 'Percentages',
      difficulty,
      targetSeconds: 35,
      question: `The price of an item first increases by ${a}% and then ${b > 0 ? `increases by ${b}%` : `decreases by ${Math.abs(b)}%`}. What is the net percentage change?`,
      options,
      correctIndex,
      standardSteps: `Assume initial price = 100. After first change: ${100 + a}. After second change: ${100 + a} × ${(100 + b) / 100} = ${100 + net}. Net change = ${absNet}% ${dir}.`,
      shortcutTrick: `Use Net Formula: x + y + (xy / 100) = ${a} + (${b}) + (${a}×${b}/100) = ${net}% (${dir}).`
    };
  }

  if (variant === 'consumption') {
    const choices = [
      { inc: 25, red: 20 },
      { inc: 20, red: 16.67 },
      { inc: 60, red: 37.5 },
      { inc: 40, red: 28.57 }
    ];
    const c = pickRandom(choices);
    const { options, correctIndex } = buildUniqueOptions(
      c.red,
      [c.inc, Number((c.red + 4).toFixed(2)), Number((c.red - 4).toFixed(2)), 25],
      (v) => `${v}%`
    );
    return {
      topicId: 'percentages',
      topicName: 'Percentages',
      difficulty,
      targetSeconds: 35,
      question: `The price of petrol rises by ${c.inc}%. By what percentage must a family reduce its consumption so that total expenditure remains unchanged?`,
      options,
      correctIndex,
      standardSteps: `Reduction % = [R / (100 + R)] × 100 = [${c.inc} / ${100 + c.inc}] × 100 = ${c.red}%.`,
      shortcutTrick: `Constant Expenditure Rule: Price ratio = 100 : ${100 + c.inc}. Flip it for consumption: ${100 + c.inc} → 100, drop = ${c.inc}/${100 + c.inc} = ${c.red}%.`
    };
  }

  // examMarks
  const p1 = 30;
  const failBy = pickRandom([15, 20, 25, 30]);
  const p2 = 45;
  const passBy = pickRandom([15, 30, 45, 60]);
  const totalMarks = ((failBy + passBy) * 100) / (p2 - p1);
  const { options, correctIndex } = buildUniqueOptions(
    totalMarks,
    [totalMarks + 100, totalMarks - 100, totalMarks + 50, totalMarks * 2]
  );
  return {
    topicId: 'percentages',
    topicName: 'Percentages',
    difficulty,
    targetSeconds: 40,
    question: `In an exam, a student scores ${p1}% and fails by ${failBy} marks. Another student scores ${p2}% and gets ${passBy} marks more than the passing marks. Find the maximum marks.`,
    options,
    correctIndex,
    standardSteps: `0.30M + ${failBy} = 0.45M - ${passBy} ⇒ 0.15M = ${failBy + passBy} ⇒ M = (${failBy + passBy}) / 0.15 = ${totalMarks}.`,
    shortcutTrick: `Equate % gap to marks gap: (${p2}% - ${p1}%) = ${failBy} + ${passBy} ⇒ 15% = ${failBy + passBy} ⇒ 100% = ${totalMarks}.`
  };
}
