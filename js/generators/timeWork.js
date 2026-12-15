import { pickRandom, buildUniqueOptions } from './utils.js';

export function generateTimeWorkQuestion(difficulty = 'easy') {
  const variant = difficulty === 'easy'
    ? 'together'
    : difficulty === 'medium'
      ? pickRandom(['leavesAfter', 'pipesLeak'])
      : pickRandom(['efficiencyRatio', 'leavesAfter']);

  if (variant === 'together') {
    const sets = [
      { a: 10, b: 15, ans: 6, lcm: 30 },
      { a: 12, b: 24, ans: 8, lcm: 24 },
      { a: 20, b: 30, ans: 12, lcm: 60 },
      { a: 15, b: 30, ans: 10, lcm: 30 },
      { a: 18, b: 36, ans: 12, lcm: 36 }
    ];
    const s = pickRandom(sets);
    const { options, correctIndex } = buildUniqueOptions(
      s.ans,
      [s.ans + 2, s.ans - 1, Math.round((s.a + s.b) / 2), s.ans + 4],
      (v) => `${v} days`
    );
    return {
      topicId: 'timeWork',
      topicName: 'Time & Work',
      difficulty,
      targetSeconds: 25,
      question: `A can complete a project in ${s.a} days and B can complete it in ${s.b} days. Working together, in how many days will they finish the project?`,
      options,
      correctIndex,
      standardSteps: `1 day work = 1/${s.a} + 1/${s.b} = ${(s.a + s.b)}/${s.a * s.b} = 1/${s.ans}. Total time = ${s.ans} days.`,
      shortcutTrick: `Product / Sum Trick: (${s.a} × ${s.b}) / (${s.a} + ${s.b}) = ${s.a * s.b} / ${s.a + s.b} = ${s.ans} days!`
    };
  }

  if (variant === 'leavesAfter') {
    const cases = [
      { a: 12, b: 18, bothDays: 4, remB: 8 },
      { a: 15, b: 20, bothDays: 3, remB: 13 },
      { a: 10, b: 15, bothDays: 3, remB: 7.5 },
      { a: 20, b: 30, bothDays: 6, remB: 15 }
    ];
    const c = pickRandom(cases);
    const lcm = (c.a * c.b) / (c.a === 12 ? 6 : c.a === 15 ? 5 : c.a === 10 ? 5 : 10);
    const effA = lcm / c.a;
    const effB = lcm / c.b;
    const { options, correctIndex } = buildUniqueOptions(
      c.remB,
      [c.remB + 2, c.remB - 2, c.remB + 4, c.b - c.bothDays],
      (v) => `${v} days`
    );
    return {
      topicId: 'timeWork',
      topicName: 'Time & Work',
      difficulty,
      targetSeconds: 40,
      question: `A can finish a task in ${c.a} days and B in ${c.b} days. They work together for ${c.bothDays} days, after which A leaves. How many more days will B take to finish the remaining work?`,
      options,
      correctIndex,
      standardSteps: `Total work (LCM) = ${lcm} units. A = ${effA} u/day, B = ${effB} u/day. Work in ${c.bothDays} days = ${c.bothDays} × (${effA + effB}) = ${c.bothDays * (effA + effB)} units. Remaining = ${lcm - c.bothDays * (effA + effB)} units. B takes ${lcm - c.bothDays * (effA + effB)} / ${effB} = ${c.remB} days.`,
      shortcutTrick: `LCM Method: Total = ${lcm} units. Subtract ${c.bothDays} × (${effA}+${effB}) = ${c.bothDays * (effA + effB)} units, then divide remainder by B's rate (${effB}) = ${c.remB} days.`
    };
  }

  if (variant === 'pipesLeak') {
    const sets = [
      { fill: 10, empty: 15, ans: 30 },
      { fill: 12, empty: 20, ans: 30 },
      { fill: 15, empty: 20, ans: 60 },
      { fill: 8, empty: 12, ans: 24 }
    ];
    const s = pickRandom(sets);
    const { options, correctIndex } = buildUniqueOptions(
      s.ans,
      [s.ans - 6, s.ans + 10, s.fill + s.empty, 18],
      (v) => `${v} hours`
    );
    return {
      topicId: 'timeWork',
      topicName: 'Time & Work',
      difficulty,
      targetSeconds: 35,
      question: `Pipe A can fill a tank in ${s.fill} hours, while a drain Pipe B can empty the full tank in ${s.empty} hours. If both pipes are opened together, how long will it take to fill the tank?`,
      options,
      correctIndex,
      standardSteps: `Net fill per hour = 1/${s.fill} - 1/${s.empty} = 1/${s.ans}. Hence, total time = ${s.ans} hours.`,
      shortcutTrick: `Product / Difference Trick: (${s.fill} × ${s.empty}) / (${s.empty} - ${s.fill}) = ${s.fill * s.empty} / ${s.empty - s.fill} = ${s.ans} hours!`
    };
  }

  // efficiencyRatio
  const cases = [
    { mult: 2, together: 12, faster: 18 },
    { mult: 3, together: 9, faster: 12 },
    { mult: 2, together: 16, faster: 24 },
    { mult: 3, together: 15, faster: 20 }
  ];
  const c = pickRandom(cases);
  const { options, correctIndex } = buildUniqueOptions(
    c.faster,
    [c.faster * c.mult, c.faster - 4, c.faster + 6, c.together * 2],
    (v) => `${v} days`
  );
  return {
    topicId: 'timeWork',
    topicName: 'Time & Work',
    difficulty,
    targetSeconds: 35,
    question: `A is ${c.mult} times as efficient as B. Together they complete a job in ${c.together} days. In how many days can A alone finish the job?`,
    options,
    correctIndex,
    standardSteps: `Efficiency ratio A : B = ${c.mult} : 1. Combined efficiency = ${c.mult + 1} units/day. Total work = ${c.together} × ${c.mult + 1} = ${c.together * (c.mult + 1)} units. A alone = ${c.together * (c.mult + 1)} / ${c.mult} = ${c.faster} days.`,
    shortcutTrick: `Total Units = Days × Combined Efficiency = ${c.together} × (${c.mult}+1) = ${c.together * (c.mult + 1)}. Divide by A's efficiency (${c.mult}) = ${c.faster} days.`
  };
}
