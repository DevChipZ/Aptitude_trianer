function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
const WORDS = ['CLOUD', 'LOGIC', 'SPARK', 'MATRIX', 'VECTOR', 'PYTHON', 'BINARY', 'CIPHER', 'PRISM', 'ORBIT'];
function shiftWord(word, shift) {
  return word.split('').map((ch) => String.fromCharCode(65 + (((ch.charCodeAt(0) - 65 + shift) % 26) + 26) % 26)).join('');
}
function oppositeWord(word) {
  return word.split('').map((ch) => String.fromCharCode(90 - (ch.charCodeAt(0) - 65))).join('');
}
export function generateCodingDecodingQuestion(difficulty = 'medium') {
  const type = difficulty === 'easy' ? 1 : difficulty === 'medium' ? randInt(1, 2) : randInt(2, 3);
  if (type === 1) {
    const idx1 = randInt(0, WORDS.length - 1);
    const idx2 = (idx1 + 1) % WORDS.length;
    const w1 = WORDS[idx1], w2 = WORDS[idx2], shift = randInt(2, 5);
    const ans = shiftWord(w2, shift);
    const set = new Set([ans]);
    while (set.size < 4) {
      const cand = shiftWord(w2, shift + [-2, -1, 1, 2, 3][randInt(0, 4)]);
      if (cand !== ans) set.add(cand);
    }
    const options = Array.from(set).sort(() => Math.random() - 0.5);
    return {
      topicId: 'codingDecoding', topicName: 'Coding & Logic', difficulty, targetSeconds: 25,
      question: `If '${w1}' → '${shiftWord(w1, shift)}', then '${w2}' → ?`, options, correctIndex: options.indexOf(ans),
      shortcutTrick: `Edge-Letter Snipe: +${shift} shift on first & last letters locks in ${ans}.`,
      standardSteps: `1. Shift each letter of ${w2} by +${shift}. 2. Result = ${ans}.`,
    };
  }
  if (type === 2) {
    const idx1 = randInt(0, WORDS.length - 1);
    const idx2 = (idx1 + 2) % WORDS.length;
    const w1 = WORDS[idx1], w2 = WORDS[idx2], ans = oppositeWord(w2);
    const set = new Set([ans]);
    while (set.size < 4) {
      const cand = shiftWord(ans, randInt(1, 5));
      if (cand !== ans) set.add(cand);
    }
    const options = Array.from(set).sort(() => Math.random() - 0.5);
    return {
      topicId: 'codingDecoding', topicName: 'Coding & Logic', difficulty, targetSeconds: 30,
      question: `If '${w1}' → '${oppositeWord(w1)}', then '${w2}' → ?`, options, correctIndex: options.indexOf(ans),
      shortcutTrick: `Mirror Pair (27 - rank): ${w2[0]} mirrors to ${ans[0]} → ${ans}.`,
      standardSteps: `1. Replace each letter with its opposite in A–Z. 2. Result = ${ans}.`,
    };
  }
  const triplets = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]];
  const [a, b, hyp] = triplets[randInt(0, triplets.length - 1)];
  const extraNorth = randInt(3, 9);
  const set = new Set([hyp]);
  while (set.size < 4) {
    const cand = hyp + [-3, -2, 2, 3, 4][randInt(0, 4)];
    if (cand > 0 && cand !== hyp) set.add(cand);
  }
  const arr = Array.from(set).sort(() => Math.random() - 0.5);
  return {
    topicId: 'codingDecoding', topicName: 'Coding & Logic', difficulty, targetSeconds: 30,
    question: `Walks ${extraNorth + a} km North, ${b} km East, then ${extraNorth} km South. Distance from start?`,
    options: arr.map((v) => `${v} km`), correctIndex: arr.indexOf(hyp),
    shortcutTrick: `Cancel ${extraNorth}N & ${extraNorth}S → ${a} km N and ${b} km E. Triplet (${a},${b},${hyp}) = ${hyp} km!`,
    standardSteps: `1. Net N = ${a} km, Net E = ${b} km. 2. Hypotenuse = ${hyp} km.`,
  };
}
