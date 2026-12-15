function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function buildOptions(correctVal, suffix = '', step = 1) {
  const set = new Set([correctVal]);
  const offsets = [-3 * step, -2 * step, -step, step, 2 * step, 3 * step];
  while (set.size < 4) {
    const candidate = Number((correctVal + offsets[randInt(0, offsets.length - 1)]).toFixed(1));
    if (candidate > 0 && candidate !== correctVal) set.add(candidate);
  }
  const arr = Array.from(set).sort(() => Math.random() - 0.5);
  return { options: arr.map((v) => `${v}${suffix}`), correctIndex: arr.indexOf(correctVal) };
}
export function generateRatioAgesQuestion(difficulty = 'medium') {
  const type = difficulty === 'easy' ? 1 : randInt(1, 2);
  if (type === 1) {
    const mult = randInt(3, 7);
    const presentA = 3 * mult;
    const { options, correctIndex } = buildOptions(presentA, ' yrs', 3);
    return {
      topicId: 'ratioAges', topicName: 'Ratios & Ages', difficulty, targetSeconds: 30,
      question: `Present ages ratio is 3:5. After ${mult} years, ratio becomes 4:6. Arun's present age?`, options, correctIndex,
      shortcutTrick: `Age-Gap Lock: 3:5 → 4:6 is +1 step in ${mult} yrs → 1 step = ${mult} yrs. Arun = 3 × ${mult} = ${presentA} yrs.`,
      standardSteps: `1. Set up (3x+${mult})/(5x+${mult}) = 4/6. 2. Solve x = ${mult} → ${presentA} yrs.`,
    };
  }
  const milk = randInt(4, 12) * 5;
  const currentWater = milk / 5;
  const waterToAdd = currentWater;
  const { options, correctIndex } = buildOptions(waterToAdd, ' L', 2);
  return {
    topicId: 'ratioAges', topicName: 'Ratios & Ages', difficulty, targetSeconds: 30,
    question: `In a ${milk + currentWater}L mix (Milk:Water = 5:1), how much water makes it 5:2?`, options, correctIndex,
    shortcutTrick: `Milk stays 5 parts = ${milk}L (1 part = ${currentWater}L). Water +1 part = ${waterToAdd}L.`,
    standardSteps: `1. Milk = ${milk}L, Water = ${currentWater}L. 2. Add ${waterToAdd}L for 5:2 ratio.`,
  };
}
