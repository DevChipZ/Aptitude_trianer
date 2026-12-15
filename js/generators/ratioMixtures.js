import { pickRandom, buildUniqueOptions } from './utils.js';

export function generateRatioMixturesQuestion(difficulty = 'easy') {
  const variant = difficulty === 'easy'
    ? 'ratioShare'
    : difficulty === 'medium'
      ? 'mixtureAdd'
      : 'ageRatio';

  if (variant === 'ratioShare') {
    const sets = [
      { r1: 3, r2: 5, r3: 7, mult: 120 },
      { r1: 2, r2: 3, r3: 5, mult: 150 },
      { r1: 4, r2: 5, r3: 6, mult: 80 },
      { r1: 3, r2: 4, r3: 8, mult: 100 }
    ];
    const s = pickRandom(sets);
    const total = (s.r1 + s.r2 + s.r3) * s.mult;
    const diff = (s.r3 - s.r1) * s.mult;
    const { options, correctIndex } = buildUniqueOptions(
      diff,
      [s.r2 * s.mult, s.r3 * s.mult, diff + s.mult, diff - s.mult],
      (v) => `₹${v}`
    );
    return {
      topicId: 'ratioMixtures',
      topicName: 'Ratio & Mixtures',
      difficulty,
      targetSeconds: 30,
      question: `A sum of ₹${total} is divided among A, B, and C in the ratio ${s.r1} : ${s.r2} : ${s.r3}. What is the difference between C's share and A's share?`,
      options,
      correctIndex,
      standardSteps: `Total parts = ${s.r1 + s.r2 + s.r3}. 1 part = ${total} / ${s.r1 + s.r2 + s.r3} = ₹${s.mult}. C - A = (${s.r3} - ${s.r1}) × ${s.mult} = ₹${diff}.`,
      shortcutTrick: `Find 1 part first (${total}/${s.r1 + s.r2 + s.r3} = ${s.mult}), then multiply directly by the ratio gap (${s.r3 - s.r1}) = ₹${diff}.`
    };
  }

  if (variant === 'mixtureAdd') {
    const sets = [
      { vol: 40, m: 3, w: 1, targetW: 2, addW: 20 },
      { vol: 60, m: 2, w: 1, targetW: 1, addW: 20 },
      { vol: 45, m: 4, w: 1, targetW: 2, addW: 9 },
      { vol: 50, m: 3, w: 2, targetW: 1, addW: 10 }
    ];
    const s = pickRandom(sets);
    const { options, correctIndex } = buildUniqueOptions(
      s.addW,
      [s.addW + 5, s.addW - 4, 15, 25],
      (v) => `${v} liters`
    );
    return {
      topicId: 'ratioMixtures',
      topicName: 'Ratio & Mixtures',
      difficulty,
      targetSeconds: 40,
      question: `A ${s.vol}-liter mixture contains milk and water in the ratio ${s.m} : ${s.w}. How much water must be added to make the ratio ${s.m} : ${s.targetW}?`,
      options,
      correctIndex,
      standardSteps: `Initial milk = (${s.m}/${s.m + s.w}) × ${s.vol} = ${(s.m * s.vol) / (s.m + s.w)}L, water = ${(s.w * s.vol) / (s.m + s.w)}L. Since milk parts stay ${s.m}, water parts increase from ${s.w} to ${s.targetW}, adding ${s.addW}L.`,
      shortcutTrick: `Milk stays untouched! Notice milk's ratio number (${s.m}) is already equal in both ratios—so water simply rises from ${s.w} part to ${s.targetW} parts (+${s.targetW - s.w} part = ${s.addW}L).`
    };
  }

  // ageRatio
  const sets = [
    { p1: 4, p2: 5, years: 6, f1: 5, f2: 6, ansA: 24 },
    { p1: 3, p2: 4, years: 5, f1: 4, f2: 5, ansA: 15 },
    { p1: 5, p2: 7, years: 8, f1: 7, f2: 9, ansA: 20 },
    { p1: 2, p2: 3, years: 10, f1: 4, f2: 5, ansA: 10 }
  ];
  const s = pickRandom(sets);
  const { options, correctIndex } = buildUniqueOptions(
    s.ansA,
    [s.ansA + 6, s.ansA - 4, s.ansA + s.years, 30],
    (v) => `${v} years`
  );
  return {
    topicId: 'ratioMixtures',
    topicName: 'Ratio & Mixtures',
    difficulty,
    targetSeconds: 35,
    question: `The present ages of A and B are in the ratio ${s.p1} : ${s.p2}. After ${s.years} years, their ages will be in the ratio ${s.f1} : ${s.f2}. What is A's present age?`,
    options,
    correctIndex,
    standardSteps: `(${s.p1}x + ${s.years}) / (${s.p2}x + ${s.years}) = ${s.f1}/${s.f2} ⇒ x = ${s.ansA / s.p1}. A's present age = ${s.p1} × ${s.ansA / s.p1} = ${s.ansA} years.`,
    shortcutTrick: `Equal Ratio Jump: Both ratios jump by +${s.f1 - s.p1} part in ${s.years} years ⇒ ${s.f1 - s.p1} part = ${s.years} yrs ⇒ A (${s.p1} parts) = ${s.ansA} years!`
  };
}
