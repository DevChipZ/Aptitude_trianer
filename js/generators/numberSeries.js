function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function buildOptions(correctVal, step = 1) {
  const set = new Set([correctVal]);
  const offsets = [-3 * step, -2 * step, -step, step, 2 * step, 3 * step];
  while (set.size < 4) {
    const candidate = correctVal + offsets[randInt(0, offsets.length - 1)];
    if (candidate > 0 && candidate !== correctVal) set.add(candidate);
  }
  const arr = Array.from(set).sort(() => Math.random() - 0.5);
  return { options: arr.map(String), correctIndex: arr.indexOf(correctVal) };
}
export function generateNumberSeriesQuestion(difficulty = 'medium') {
  const type = difficulty === 'easy' ? 1 : difficulty === 'medium' ? randInt(1, 2) : randInt(2, 3);
  if (type === 1) {
    const start = randInt(4, 25), d = randInt(3, 8);
    const seq = [start];
    for (let i = 1; i <= 5; i++) seq.push(seq[i - 1] + d * i);
    const { options, correctIndex } = buildOptions(seq[5], d);
    return {
      topicId: 'numberSeries', topicName: 'Number Series', difficulty, targetSeconds: 25,
      question: `Next number in series: ${seq.slice(0, 5).join(', ')}, ?`, options, correctIndex,
      shortcutTrick: `Diff ladder +${d}, +${2 * d}, +${3 * d}, +${4 * d} → next +${5 * d} = ${seq[5]}.`,
      standardSteps: `1. Find consecutive differences. 2. Add ${5 * d} to ${seq[4]} = ${seq[5]}.`,
    };
  }
  if (type === 2) {
    const k = randInt(1, 6), startN = randInt(2, 5), seq = [];
    for (let i = 0; i < 6; i++) seq.push((startN + i) ** 2 + k);
    const { options, correctIndex } = buildOptions(seq[5], 4);
    return {
      topicId: 'numberSeries', topicName: 'Number Series', difficulty, targetSeconds: 30,
      question: `Find the missing term: ${seq.slice(0, 5).join(', ')}, ?`, options, correctIndex,
      shortcutTrick: `Square Radar: n² + ${k} for n = ${startN}..${startN + 5} → ${seq[5]}.`,
      standardSteps: `1. Match each term with n². 2. Compute (${startN + 5})² + ${k} = ${seq[5]}.`,
    };
  }
  const start = randInt(3, 9), seq = [start];
  for (let i = 1; i <= 5; i++) seq.push(seq[i - 1] * 2 + i);
  const { options, correctIndex } = buildOptions(seq[5], 6);
  return {
    topicId: 'numberSeries', topicName: 'Number Series', difficulty, targetSeconds: 35,
    question: `Complete the series: ${seq.slice(0, 5).join(', ')}, ?`, options, correctIndex,
    shortcutTrick: `Rule is (×2 + step): ${seq[4]} × 2 + 5 = ${seq[5]}.`,
    standardSteps: `1. Multiply previous term by 2. 2. Add step index (+5) = ${seq[5]}.`,
  };
}
