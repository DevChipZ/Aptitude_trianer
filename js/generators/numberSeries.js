import { randInt, pickRandom, buildUniqueOptions } from './utils.js';

export function generateNumberSeriesQuestion(difficulty = 'easy') {
  const variant = difficulty === 'easy'
    ? pickRandom(['apDiff', 'squares'])
    : difficulty === 'medium'
      ? pickRandom(['multOffset', 'primeDiff'])
      : pickRandom(['cubesOffset', 'multOffset']);

  if (variant === 'apDiff') {
    const start = randInt(5, 25);
    const step1 = randInt(4, 9);
    const inc = randInt(2, 4);
    const seq = [start];
    let diff = step1;
    for (let i = 0; i < 5; i++) {
      seq.push(seq[seq.length - 1] + diff);
      diff += inc;
    }
    const ans = seq[5];
    const shown = seq.slice(0, 5).join(', ') + ', ?';
    const { options, correctIndex } = buildUniqueOptions(
      ans,
      [ans + inc, ans - inc, ans + 2, ans - 3]
    );
    return {
      topicId: 'numberSeries',
      topicName: 'Number Series',
      difficulty,
      targetSeconds: 25,
      question: `Find the next number in the series: ${shown}`,
      options,
      correctIndex,
      standardSteps: `Differences between consecutive terms increase by +${inc} each step: +${step1}, +${step1 + inc}, +${step1 + 2 * inc}, +${step1 + 3 * inc}. Next difference = +${diff}. ${seq[4]} + ${diff} = ${ans}.`,
      shortcutTrick: `Two-Level Difference: Always write the gaps first (+${step1}, +${step1 + inc}, +${step1 + 2 * inc}...). The second row is a constant +${inc}!`
    };
  }

  if (variant === 'squares') {
    const k = randInt(2, 7);
    const offset = pickRandom([-1, 1, 2]);
    const seq = [];
    for (let i = 0; i < 6; i++) {
      const n = k + i;
      seq.push(n * n + offset);
    }
    const ans = seq[5];
    const shown = seq.slice(0, 5).join(', ') + ', ?';
    const { options, correctIndex } = buildUniqueOptions(
      ans,
      [ans + 2, ans - 2, (k + 5) * (k + 5), ans + 4]
    );
    return {
      topicId: 'numberSeries',
      topicName: 'Number Series',
      difficulty,
      targetSeconds: 30,
      question: `Identify the missing term: ${shown}`,
      options,
      correctIndex,
      standardSteps: `Each term follows n² ${offset >= 0 ? `+ ${offset}` : `- ${Math.abs(offset)}`} starting at n = ${k}: ${k}²${offset >= 0 ? `+${offset}` : offset}, ${k + 1}²${offset >= 0 ? `+${offset}` : offset}... Next is ${k + 5}² ${offset >= 0 ? `+ ${offset}` : `- ${Math.abs(offset)}`} = ${ans}.`,
      shortcutTrick: `Spot nearby squares immediately: ${seq[0]} is close to ${k}² (${k * k}). Jump straight to ${k + 5}² (${(k + 5) ** 2}) ${offset >= 0 ? `+ ${offset}` : `- ${Math.abs(offset)}`} = ${ans}.`
    };
  }

  if (variant === 'primeDiff') {
    const primes = [2, 3, 5, 7, 11, 13];
    const start = randInt(7, 23);
    const seq = [start];
    for (let i = 0; i < 5; i++) {
      seq.push(seq[seq.length - 1] + primes[i]);
    }
    const ans = seq[5];
    const shown = seq.slice(0, 5).join(', ') + ', ?';
    const { options, correctIndex } = buildUniqueOptions(
      ans,
      [ans - 2, ans + 2, seq[4] + 9, ans + 4]
    );
    return {
      topicId: 'numberSeries',
      topicName: 'Number Series',
      difficulty,
      targetSeconds: 35,
      question: `Complete the series: ${shown}`,
      options,
      correctIndex,
      standardSteps: `Consecutive prime numbers are added: +2, +3, +5, +7. The next prime after 7 is 11. ${seq[4]} + 11 = ${ans}.`,
      shortcutTrick: `Classic Exam Trap: +2, +3, +5, +7 looks like odd numbers, but starts with 2—that means PRIMES (+11 next, NOT +9)!`
    };
  }

  if (variant === 'multOffset') {
    const start = randInt(3, 7);
    const mult = 2;
    const add = pickRandom([1, 2, 3, -1]);
    const seq = [start];
    for (let i = 0; i < 5; i++) {
      seq.push(seq[seq.length - 1] * mult + add);
    }
    const ans = seq[5];
    const shown = seq.slice(0, 5).join(', ') + ', ?';
    const { options, correctIndex } = buildUniqueOptions(
      ans,
      [ans - add, ans + 2, seq[4] * 2, ans + 4]
    );
    return {
      topicId: 'numberSeries',
      topicName: 'Number Series',
      difficulty,
      targetSeconds: 35,
      question: `What comes next in the series: ${shown}`,
      options,
      correctIndex,
      standardSteps: `Pattern: (Previous Term × 2) ${add >= 0 ? `+ ${add}` : `- ${Math.abs(add)}`}. ${seq[4]} × 2 ${add >= 0 ? `+ ${add}` : `- ${Math.abs(add)}`} = ${ans}.`,
      shortcutTrick: `When numbers roughly double each step, test ×2 ± k on the middle pair first, then apply directly to ${seq[4]}.`
    };
  }

  // cubesOffset
  const k = randInt(1, 3);
  const seq = [];
  for (let i = 0; i < 6; i++) {
    const n = k + i;
    seq.push(n * n * n - n);
  }
  const ans = seq[5];
  const shown = seq.slice(0, 5).join(', ') + ', ?';
  const { options, correctIndex } = buildUniqueOptions(
    ans,
    [ans + 6, (k + 5) ** 3, ans - 6, ans + 12]
  );
  return {
    topicId: 'numberSeries',
    topicName: 'Number Series',
    difficulty,
    targetSeconds: 45,
    question: `Find the missing number: ${shown}`,
    options,
    correctIndex,
    standardSteps: `Pattern is n³ - n for n = ${k}, ${k + 1}, ${k + 2}, ${k + 3}, ${k + 4}. For n = ${k + 5}: ${k + 5}³ - ${k + 5} = ${(k + 5) ** 3} - ${k + 5} = ${ans}.`,
    shortcutTrick: `High-frequency TCS/Infosys pattern: 0, 6, 24, 60, 120, 210 is always n³ - n!`
  };
}
