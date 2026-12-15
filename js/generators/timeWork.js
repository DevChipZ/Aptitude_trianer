function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }
function lcm(a, b) { return (a * b) / gcd(a, b); }
function buildOptions(correctVal, suffix = ' days', step = 1) {
  const set = new Set([correctVal]);
  const offsets = [-3 * step, -2 * step, -step, step, 2 * step, 3 * step];
  while (set.size < 4) {
    const candidate = Number((correctVal + offsets[randInt(0, offsets.length - 1)]).toFixed(1));
    if (candidate > 0 && candidate !== correctVal) set.add(candidate);
  }
  const arr = Array.from(set).sort(() => Math.random() - 0.5);
  return { options: arr.map((v) => `${v}${suffix}`), correctIndex: arr.indexOf(correctVal) };
}
export function generateTimeWorkQuestion(difficulty = 'medium') {
  const type = difficulty === 'easy' ? 1 : difficulty === 'medium' ? randInt(1, 2) : randInt(2, 3);
  const cleanPairs = [[10, 15], [12, 24], [15, 30], [20, 30], [12, 36], [18, 36], [15, 60], [20, 60]];
  const [aDays, bDays] = cleanPairs[randInt(0, cleanPairs.length - 1)];
  const totalWork = lcm(aDays, bDays);
  const effA = totalWork / aDays, effB = totalWork / bDays;
  if (type === 1) {
    const ans = Number((totalWork / (effA + effB)).toFixed(1));
    const { options, correctIndex } = buildOptions(ans, ' days', 1);
    return {
      topicId: 'timeWork', topicName: 'Time & Work', difficulty, targetSeconds: 25,
      question: `A finishes a job in ${aDays} days and B in ${bDays} days. Together, how many days?`, options, correctIndex,
      shortcutTrick: `LCM Unit Tank = ${totalWork}. Speeds: ${effA}/d + ${effB}/d = ${effA + effB}/d → ${ans} days.`,
      standardSteps: `1. Combined rate = 1/${aDays} + 1/${bDays}. 2. Invert rate = ${ans} days.`,
    };
  }
  if (type === 2) {
    const k = randInt(2, Math.max(2, Math.floor(aDays / 3)));
    const remWork = totalWork - (effA + effB) * k;
    const remDaysB = Number((remWork / effB).toFixed(1));
    const { options, correctIndex } = buildOptions(remDaysB, ' days', 1.5);
    return {
      topicId: 'timeWork', topicName: 'Time & Work', difficulty, targetSeconds: 35,
      question: `A (${aDays}d) & B (${bDays}d) work together for ${k} days, then A leaves. Days for B to finish rest?`, options, correctIndex,
      shortcutTrick: `LCM = ${totalWork}. Done in ${k}d = ${(effA + effB) * k}u. Left = ${remWork}u ÷ ${effB} = ${remDaysB} days.`,
      standardSteps: `1. Work done in ${k} days. 2. Remaining work ÷ B's speed = ${remDaysB} days.`,
    };
  }
  const netEff = effA - effB;
  const ans = Number((totalWork / netEff).toFixed(1));
  const { options, correctIndex } = buildOptions(ans, ' hours', 2);
  return {
    topicId: 'timeWork', topicName: 'Time & Work', difficulty, targetSeconds: 30,
    question: `Inlet fills tank in ${aDays} hrs; outlet empties in ${bDays} hrs. Both open → hours to fill?`, options, correctIndex,
    shortcutTrick: `Tank = ${totalWork}L. Net = +${effA} - ${effB} = +${netEff} L/hr → ${ans} hours.`,
    standardSteps: `1. Net rate = 1/${aDays} - 1/${bDays}. 2. Time = ${ans} hours.`,
  };
}
