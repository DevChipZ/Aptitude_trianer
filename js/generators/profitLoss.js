function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function buildOptions(correctVal, prefix = '', suffix = '', step = 1) {
  const set = new Set([correctVal]);
  const offsets = [-3 * step, -2 * step, -step, step, 2 * step, 3 * step];
  while (set.size < 4) {
    const candidate = Number((correctVal + offsets[randInt(0, offsets.length - 1)]).toFixed(2));
    if (candidate > 0 && candidate !== correctVal) set.add(candidate);
  }
  const arr = Array.from(set).sort(() => Math.random() - 0.5);
  return { options: arr.map((v) => `${prefix}${v}${suffix}`), correctIndex: arr.indexOf(correctVal) };
}
export function generateProfitLossQuestion(difficulty = 'medium') {
  const type = difficulty === 'easy' ? 1 : difficulty === 'medium' ? randInt(2, 3) : randInt(3, 4);
  if (type === 1) {
    const cp = randInt(8, 35) * 50;
    const profitPct = [10, 12, 15, 20, 25][randInt(0, 4)];
    const sp = cp + (cp * profitPct) / 100;
    const { options, correctIndex } = buildOptions(sp, '₹', '', 25);
    return {
      topicId: 'profitLoss', topicName: 'Profit & Loss', difficulty, targetSeconds: 20,
      question: `Item bought for ₹${cp} and sold at ${profitPct}% profit. Find the selling price.`, options, correctIndex,
      shortcutTrick: `${profitPct}% of ₹${cp} = ₹${(cp * profitPct) / 100}. Add directly → ₹${sp}.`,
      standardSteps: `1. Profit = ${profitPct}% of ${cp}. 2. SP = CP + Profit = ₹${sp}.`,
    };
  }
  if (type === 2) {
    const x = [10, 20, 25, 30][randInt(0, 3)];
    const lossPct = Number(((x * x) / 100).toFixed(2));
    const { options, correctIndex } = buildOptions(lossPct, '', '% loss', 0.5);
    return {
      topicId: 'profitLoss', topicName: 'Profit & Loss', difficulty, targetSeconds: 20,
      question: `Two items sold for ₹1,999 each: one gains ${x}% and one loses ${x}%. Net result?`, options, correctIndex,
      shortcutTrick: `Twin-Price Trap: Equal SP + same ±${x}% → always a loss of (${x}² / 100)% = ${lossPct}% loss.`,
      standardSteps: `1. Net = +${x} - ${x} - (${x}×${x})/100 = -${lossPct}%.`,
    };
  }
  if (type === 3) {
    const d = [10, 20, 25][randInt(0, 2)];
    const p = [8, 20, 25, 35][randInt(0, 3)];
    const cpRatio = 100 - d, mpRatio = 100 + p;
    const mult = randInt(5, 15);
    const cp = cpRatio * mult, mp = mpRatio * mult;
    const { options, correctIndex } = buildOptions(mp, '₹', '', 40);
    return {
      topicId: 'profitLoss', topicName: 'Profit & Loss', difficulty, targetSeconds: 35,
      question: `With ${d}% discount and ${p}% profit, CP is ₹${cp}. What is the Marked Price?`, options, correctIndex,
      shortcutTrick: `CP : MP = (100-${d}) : (100+${p}) = ${cpRatio} : ${mpRatio}. Scale ×${mult} → ₹${mp}.`,
      standardSteps: `1. Find SP from CP and profit. 2. Reverse discount to get MP = ₹${mp}.`,
    };
  }
  const fw = [800, 750, 900, 950][randInt(0, 3)];
  const err = 1000 - fw;
  const gainPct = Number(((err / fw) * 100).toFixed(2));
  const { options, correctIndex } = buildOptions(gainPct, '', '%', 2.5);
  return {
    topicId: 'profitLoss', topicName: 'Profit & Loss', difficulty, targetSeconds: 30,
    question: `False weight of ${fw}g used instead of 1000g at cost price. Actual profit %?`, options, correctIndex,
    shortcutTrick: `Scale Cheat: (${err} / ${fw}) × 100 = ${gainPct}%.`,
    standardSteps: `1. Gain = ${err}g on ${fw}g given. 2. Profit % = (${err}/${fw})×100 = ${gainPct}%.`,
  };
}
