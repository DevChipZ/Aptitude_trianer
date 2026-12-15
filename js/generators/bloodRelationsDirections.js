import { pickRandom, buildUniqueOptions } from './utils.js';

export function generateBloodDirectionsQuestion(difficulty = 'easy') {
  if (difficulty === 'easy') {
    const triples = [
      { a: 3, b: 4, c: 5 },
      { a: 6, b: 8, c: 10 },
      { a: 5, b: 12, c: 13 },
      { a: 8, b: 15, c: 17 },
      { a: 9, b: 12, c: 15 }
    ];
    const t = pickRandom(triples);
    const { options, correctIndex } = buildUniqueOptions(
      t.c,
      [t.a + t.b, Math.abs(t.b - t.a), t.c + 2, t.c - 1],
      (v) => `${v} km`
    );
    return {
      topicId: 'bloodDirections',
      topicName: 'Blood Relations & Directions',
      difficulty,
      targetSeconds: 25,
      question: `Rahul walks ${t.a} km North, turns right and walks ${t.b} km East. What is the shortest straight-line distance from his starting point?`,
      options,
      correctIndex,
      standardSteps: `By Pythagoras theorem: Shortest distance = √(${t.a}² + ${t.b}²) = √(${t.a * t.a} + ${t.b * t.b}) = √${t.c * t.c} = ${t.c} km.`,
      shortcutTrick: `Pythagorean Triplet Recall: (${t.a}, ${t.b}, ${t.c}) is a standard right-triangle triplet—zero square-root calculation needed!`
    };
  }

  if (difficulty === 'medium') {
    const scenarios = [
      {
        q: `Pointing to a photograph, Aarav said, "He is the only son of my grandfather's only son." How is the person in the photograph related to Aarav?`,
        ans: 'Aarav himself (or Brother)',
        distractors: ['Father', 'Uncle', 'Cousin'],
        steps: `Aarav's grandfather's only son = Aarav's Father. The only son of Aarav's Father = Aarav himself.`,
        trick: `Break from the end: "My grandfather's only son" = My Father. "Only son of my Father" = Myself!`
      },
      {
        q: `Pointing to a woman, Neha said, "Her mother is the only daughter of my mother." How is Neha related to that woman?`,
        ans: 'Mother',
        distractors: ['Sister', 'Aunt', 'Grandmother'],
        steps: `Only daughter of Neha's mother = Neha herself. So Neha is the mother of that woman.`,
        trick: `Replace "only daughter of my mother" with "Me" → "Her mother is Me" → Mother!`
      },
      {
        q: `A man walks 10m South, turns left and walks 15m, turns left and walks 10m, and finally turns right and walks 5m. How far and in which direction is he from the start?`,
        ans: '20m East',
        distractors: ['10m East', '20m West', '15m North'],
        steps: `10m South and 10m North (second left turn) cancel vertically. Horizontally: 15m East + 5m East = 20m East.`,
        trick: `Cancel opposite directions: 10m South cancels 10m North. Add the two East movements: 15m + 5m = 20m East.`
      }
    ];
    const s = pickRandom(scenarios);
    const { options, correctIndex } = buildUniqueOptions(s.ans, s.distractors);
    return {
      topicId: 'bloodDirections',
      topicName: 'Blood Relations & Directions',
      difficulty,
      targetSeconds: 35,
      question: s.q,
      options,
      correctIndex,
      standardSteps: s.steps,
      shortcutTrick: s.trick
    };
  }

  // hard: Net directional cancellation with right-triangle finish
  const cases = [
    { north1: 12, east: 8, south: 6, ans: 10 },
    { north1: 15, east: 12, south: 6, ans: 15 },
    { north1: 20, east: 12, south: 15, ans: 13 }
  ];
  const c = pickRandom(cases);
  const netN = c.north1 - c.south;
  const { options, correctIndex } = buildUniqueOptions(
    c.ans,
    [netN + c.east, c.ans + 2, c.ans - 2, c.north1 + c.south],
    (v) => `${v} km`
  );
  return {
    topicId: 'bloodDirections',
    topicName: 'Blood Relations & Directions',
    difficulty,
    targetSeconds: 40,
    question: `Priya drives ${c.north1} km North, turns right and drives ${c.east} km East, then turns right again and drives ${c.south} km South. How far is she from her starting point?`,
    options,
    correctIndex,
    standardSteps: `Net North = ${c.north1} - ${c.south} = ${netN} km. Net East = ${c.east} km. Distance = √(${netN}² + ${c.east}²) = ${c.ans} km.`,
    shortcutTrick: `Use N-S-E-W cancellation: N = ${c.north1}, S = ${c.south} → Net N = ${netN}; E = ${c.east}. Triplet (${netN}, ${c.east}, ${c.ans}) → ${c.ans} km.`
  };
}
