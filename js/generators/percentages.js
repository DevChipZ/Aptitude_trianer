function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function buildOptions(correctVal, suffix = '', step = 1) {
  const set = new Set([correctVal]);
  const offsets = [-3 * step, -2 * step, -step, step, 2 * step, 3 * step, 4 * step];
  while (set.size < 4) {
    const candidate = Number((correctVal + offsets[randInt(0, offsets.length - 1)]).toFixed(2));
    if (candidate > 0 && candidate !== correctVal) set.add(candidate);
  }
  const arr = Array.from(set).sort(() => Math.random() - 0.5);
  return { options: arr.map((v) => `${v}${suffix}`), correctIndex: arr.indexOf(correctVal) };
}
export function generatePercentageQuestion(difficulty = 'medium') {
  const type = difficulty === 'easy' ? randInt(1, 2) : difficulty === 'medium' ? randInt(2, 3) : randInt(3, 4);
  if (type === 1) {
    const pairs = [
      { frac: '3/8', pct: 37.5, base: randInt(4, 15) * 16 },
      { frac: '5/8', pct: 62.5, base: randInt(4, 15) * 16 },
      { frac: '1/6', pct: 16.67, base: randInt(5, 20) * 18 },
      { frac: '2/7', pct: 28.57, base: randInt(5, 18) * 14 },
      { frac: '3/5', pct: 60, base: randInt(12, 45) * 15 },
    ];
    const p = pairs[randInt(0, pairs.length - 1)];
    const ans = Math.round((p.pct / 100) * p.base);
    const { options, correctIndex } = buildOptions(ans, '', 6);
    return {
      topicId: 'percentages', topicName: 'Percentages', difficulty, targetSeconds: 20,
      question: `Calculate ${p.pct}% of ${p.base} quickly.`, options, correctIndex,
      shortcutTrick: `Fraction Snap: ${p.pct}% = ${p.frac}. Compute (${p.frac}) × ${p.base} = ${ans}.`,
      standardSteps: `1. Convert ${p.pct}% to decimal. 2. Multiply by ${p.base} = ${ans}.`,
    };
  }
  if (type === 2) {
    const rises = [10, 20, 25, 50, 60];
    const r = rises[randInt(0, rises.length - 1)];
    const ans = Number(((r / (100 + r)) * 100).toFixed(2));
    const { options, correctIndex } = buildOptions(ans, '%', 2.5);
    return {
      topicId: 'percentages', topicName: 'Percentages', difficulty, targetSeconds: 25,
      question: `If price increases by ${r}%, by what % must consumption drop so total spend stays constant?`, options, correctIndex,
      shortcutTrick: `Budget Shield: Cut % = [R / (100 + R)] × 100 = [${r} / ${100 + r}] × 100 = ${ans}%.`,
      standardSteps: `1. Price × Qty = Spend. 2. New Qty factor = 100 / ${100 + r} → drop = ${ans}%.`,
    };
  }
  if (type === 3) {
    const a = [10, 15, 20, 25, 30][randInt(0, 4)];
    const b = [-10, -15, -20, 10, 20][randInt(0, 4)];
    const net = Number((a + b + (a * b) / 100).toFixed(2));
    const signWord = b >= 0 ? `increased by ${b}%` : `decreased by ${Math.abs(b)}%`;
    const { options, correctIndex } = buildOptions(net, '%', 1.5);
    return {
      topicId: 'percentages', topicName: 'Percentages', difficulty, targetSeconds: 25,
      question: `A value is increased by ${a}% and then ${signWord}. What is the net % change?`, options, correctIndex,
      shortcutTrick: `Chain Combo: ${a} + (${b}) + (${a} × ${b})/100 = ${net}%.`,
      standardSteps: `1. Apply first change on 100. 2. Apply second change on new base → net ${net}%.`,
    };
  }
  const winnerPct = [54, 56, 58, 60, 62][randInt(0, 4)];
  const diffPct = winnerPct - (100 - winnerPct);
  const totalVotes = randInt(12, 40) * 500;
  const margin = (diffPct / 100) * totalVotes;
  const { options, correctIndex } = buildOptions(margin, ' votes', 400);
  return {
    topicId: 'percentages', topicName: 'Percentages', difficulty, targetSeconds: 30,
    question: `Winner gets ${winnerPct}% of ${totalVotes.toLocaleString()} votes. What is the winning vote margin?`, options, correctIndex,
    shortcutTrick: `Margin % = ${winnerPct}% - ${100 - winnerPct}% = ${diffPct}%. ${diffPct}% of ${totalVotes} = ${margin} votes.`,
    standardSteps: `1. Compute both vote counts separately. 2. Subtract loser from winner = ${margin}.`,
  };
}
