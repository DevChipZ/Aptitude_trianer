import { generatePercentageQuestion } from './percentages.js';
import { generateProfitLossQuestion } from './profitLoss.js';
import { generateTimeWorkQuestion } from './timeWork.js';
import { generateRatioAgesQuestion } from './ratioAges.js';
import { generateNumberSeriesQuestion } from './numberSeries.js';
import { generateCodingDecodingQuestion } from './codingDecoding.js';

export const TOPICS = [
  { id: 'percentages', name: 'Percentages', category: 'Quantitative Aptitude', icon: '📊', targetSeconds: 25, description: 'Fraction swaps, successive % chains, budget shields & election margins.', generate: generatePercentageQuestion },
  { id: 'profitLoss', name: 'Profit & Loss', category: 'Quantitative Aptitude', icon: '💰', targetSeconds: 25, description: 'Twin-price loss trap, CP:MP ratio bridge & false-weight scale cheats.', generate: generateProfitLossQuestion },
  { id: 'timeWork', name: 'Time & Work', category: 'Quantitative Aptitude', icon: '⚙️', targetSeconds: 30, description: 'LCM unit tank method, mid-work dropouts & fill-vs-drain pipe nets.', generate: generateTimeWorkQuestion },
  { id: 'ratioAges', name: 'Ratios & Ages', category: 'Quantitative Aptitude', icon: '⚖️', targetSeconds: 30, description: 'Age-gap lock scaling & untouched-ingredient mixture shortcuts.', generate: generateRatioAgesQuestion },
  { id: 'numberSeries', name: 'Number Series', category: 'Logical Reasoning', icon: '🔢', targetSeconds: 25, description: 'Difference ladders, n² ± k radar & fast sequence pattern hunting.', generate: generateNumberSeriesQuestion },
  { id: 'codingDecoding', name: 'Coding & Logic', category: 'Logical Reasoning', icon: '🧩', targetSeconds: 25, description: 'Edge-letter sniping, opposite mirrors & Pythagoras direction triplets.', generate: generateCodingDecodingQuestion },
];

export const COMPANY_MOCKS = [
  { id: 'tcs-nqt', company: 'TCS NQT Boss Run', badge: 'Speed + Accuracy', durationSeconds: 12 * 60, questionCount: 12, description: 'Numerical & reasoning gauntlet with strict clock pressure.', topics: ['percentages', 'profitLoss', 'timeWork', 'ratioAges', 'numberSeries'] },
  { id: 'infosys', company: 'Infosys Boss Run', badge: 'Logic Heavy', durationSeconds: 10 * 60, questionCount: 10, description: 'Number series, coding-decoding, triplets & core quant.', topics: ['numberSeries', 'codingDecoding', 'percentages', 'timeWork', 'ratioAges'] },
  { id: 'accenture', company: 'Accenture Boss Run', badge: 'Rapid Elimination', durationSeconds: 10 * 60, questionCount: 10, description: 'Fast reasoning & commercial math built for rapid option elimination.', topics: ['codingDecoding', 'numberSeries', 'profitLoss', 'percentages'] },
];

export function generateByTopic(topicId, difficulty = 'medium') {
  if (topicId === 'mixed' || topicId === 'sprint') {
    const pool = topicId === 'sprint'
      ? TOPICS.filter((t) => ['percentages', 'numberSeries', 'profitLoss', 'codingDecoding'].includes(t.id))
      : TOPICS;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const q = chosen.generate(topicId === 'sprint' ? 'easy' : difficulty);
    if (topicId === 'sprint') q.targetSeconds = 12;
    return q;
  }
  const topic = TOPICS.find((t) => t.id === topicId) || TOPICS[0];
  return topic.generate(difficulty);
}

export function generateMockPaper(mockId) {
  const preset = COMPANY_MOCKS.find((m) => m.id === mockId) || COMPANY_MOCKS[0];
  const questions = [];
  for (let i = 0; i < preset.questionCount; i++) {
    const tid = preset.topics[i % preset.topics.length];
    const diff = i < 3 ? 'easy' : i < preset.questionCount - 3 ? 'medium' : 'hard';
    questions.push(generateByTopic(tid, diff));
  }
  return { preset, questions };
}
