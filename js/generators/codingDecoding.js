import { pickRandom, buildUniqueOptions } from './utils.js';

function shiftWord(word, shift) {
  return word
    .split('')
    .map((ch) => {
      const code = ch.charCodeAt(0) - 65;
      const next = (code + shift + 26) % 26;
      return String.fromCharCode(65 + next);
    })
    .join('');
}

function reversePairWord(word) {
  return word
    .split('')
    .map((ch) => String.fromCharCode(90 - (ch.charCodeAt(0) - 65)))
    .join('');
}

export function generateCodingDecodingQuestion(difficulty = 'easy') {
  const words = [
    ['LOGIC', 'BRAIN'],
    ['SMART', 'TRAIN'],
    ['POWER', 'CLOUD'],
    ['SKILL', 'FOCUS'],
    ['SPEED', 'QUICK'],
    ['GRAPH', 'CODER']
  ];
  const [sample, target] = pickRandom(words);

  if (difficulty === 'easy') {
    const shift = pickRandom([2, 3, -2, 4]);
    const codedSample = shiftWord(sample, shift);
    const ans = shiftWord(target, shift);
    const { options, correctIndex } = buildUniqueOptions(
      ans,
      [shiftWord(target, shift + 1), shiftWord(target, shift - 1), shiftWord(target, -shift), reversePairWord(target)]
    );
    return {
      topicId: 'codingDecoding',
      topicName: 'Coding-Decoding',
      difficulty,
      targetSeconds: 25,
      question: `In a certain code language, "${sample}" is written as "${codedSample}". How will "${target}" be written in that code?`,
      options,
      correctIndex,
      standardSteps: `Each letter is shifted by ${shift > 0 ? `+${shift}` : shift} positions in the alphabet. Applying ${shift > 0 ? `+${shift}` : shift} to each letter of "${target}" gives "${ans}".`,
      shortcutTrick: `Check ONLY the first and last letters (${target[0]} → ${ans[0]} and ${target[target.length - 1]} → ${ans[ans.length - 1]}) to eliminate 3 options in 5 seconds!`
    };
  }

  if (difficulty === 'medium') {
    const codedSample = reversePairWord(sample);
    const ans = reversePairWord(target);
    const { options, correctIndex } = buildUniqueOptions(
      ans,
      [shiftWord(target, 3), target.split('').reverse().join(''), shiftWord(ans, 1), shiftWord(ans, -1)]
    );
    return {
      topicId: 'codingDecoding',
      topicName: 'Coding-Decoding',
      difficulty,
      targetSeconds: 30,
      question: `If "${sample}" is coded as "${codedSample}", how is "${target}" coded in the same language?`,
      options,
      correctIndex,
      standardSteps: `Opposite Alphabet Pairs are used (A↔Z, B↔Y, C↔X..., sum of positions = 27). Opposite of "${target}" is "${ans}".`,
      shortcutTrick: `Opposite Pair Rule: Position(Letter) + Position(Code) = 27. Match the first letter (${target[0]} ↔ ${ans[0]}) and scan options immediately.`
    };
  }

  // hard: Alternating +1, -1, +2, -2, +3
  const applyAlt = (w) =>
    w
      .split('')
      .map((ch, idx) => {
        const delta = idx % 2 === 0 ? Math.floor(idx / 2) + 1 : -(Math.floor(idx / 2) + 1);
        const code = (ch.charCodeAt(0) - 65 + delta + 26) % 26;
        return String.fromCharCode(65 + code);
      })
      .join('');
  const codedSample = applyAlt(sample);
  const ans = applyAlt(target);
  const { options, correctIndex } = buildUniqueOptions(
    ans,
    [shiftWord(target, 1), shiftWord(target, 2), applyAlt(target.split('').reverse().join('')), shiftWord(ans, 1)]
  );
  return {
    topicId: 'codingDecoding',
    topicName: 'Coding-Decoding',
    difficulty,
    targetSeconds: 40,
    question: `In a secret code, "${sample}" is written as "${codedSample}". How is "${target}" written in that code?`,
    options,
    correctIndex,
    standardSteps: `Alternating progressive shifts (+1, -1, +2, -2, +3) are applied to consecutive letters. Applying this to "${target}" yields "${ans}".`,
    shortcutTrick: `Spot alternating signs (+1, -1, +2, -2, +3) on the first 2 letters, then verify the 3rd (+2) and 5th (+3) letters in options.`
  };
}
