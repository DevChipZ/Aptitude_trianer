import { generatePercentageQuestion } from './percentages.js';
import { generateProfitLossQuestion } from './profitLoss.js';
import { generateTimeWorkQuestion } from './timeWork.js';
import { generateRatioMixturesQuestion } from './ratioMixtures.js';
import { generateNumberSeriesQuestion } from './numberSeries.js';
import { generateCodingDecodingQuestion } from './codingDecoding.js';
import { generateBloodDirectionsQuestion } from './bloodRelationsDirections.js';
import { pickRandom } from './utils.js';

export const TOPICS = [
  {
    id: 'percentages',
    name: 'Percentages',
    category: 'Quantitative Aptitude',
    icon: '%',
    desc: 'Successive %, reverse fraction ladders & exam marks',
    generate: generatePercentageQuestion
  },
  {
    id: 'profitLoss',
    name: 'Profit & Loss',
    category: 'Quantitative Aptitude',
    icon: '₹',
    desc: 'Article ratios, markup-discount & false weights',
    generate: generateProfitLossQuestion
  },
  {
    id: 'timeWork',
    name: 'Time & Work',
    category: 'Quantitative Aptitude',
    icon: '⏱',
    desc: 'LCM method, mid-way exits, efficiency & pipes',
    generate: generateTimeWorkQuestion
  },
  {
    id: 'ratioMixtures',
    name: 'Ratio, Ages & Mixtures',
    category: 'Quantitative Aptitude',
    icon: '⚖',
    desc: 'Constant-component mixtures, shares & age jumps',
    generate: generateRatioMixturesQuestion
  },
  {
    id: 'numberSeries',
    name: 'Number Series',
    category: 'Logical Reasoning',
    icon: '∑',
    desc: 'Two-level diffs, primes, squares & n³ - n traps',
    generate: generateNumberSeriesQuestion
  },
  {
    id: 'codingDecoding',
    name: 'Coding-Decoding',
    category: 'Logical Reasoning',
    icon: '⌘',
    desc: 'Caesar shifts, opposite pairs & alternating patterns',
    generate: generateCodingDecodingQuestion
  },
  {
    id: 'bloodDirections',
    name: 'Blood Relations & Directions',
    category: 'Logical Reasoning',
    icon: '🧭',
    desc: 'Pythagorean triplets, N-S-E-W cancellation & lineage',
    generate: generateBloodDirectionsQuestion
  }
];

export const COMPANY_MOCKS = [
  {
    id: 'tcs-nqt',
    company: 'TCS NQT',
    title: 'Foundation Numerical & Reasoning',
    badge: 'Most Popular',
    questionsCount: 15,
    durationSec: 18 * 60,
    negativeMark: 0,
    topics: ['percentages', 'profitLoss', 'timeWork', 'ratioMixtures', 'numberSeries', 'codingDecoding']
  },
  {
    id: 'infosys',
    company: 'Infosys',
    title: 'Placement Logical & Quant Qualifier',
    badge: 'Logic Heavy',
    questionsCount: 12,
    durationSec: 15 * 60,
    negativeMark: 0,
    topics: ['numberSeries', 'codingDecoding', 'bloodDirections', 'percentages', 'timeWork']
  },
  {
    id: 'accenture',
    company: 'Accenture',
    title: 'Cognitive & Critical Speed Test',
    badge: 'Fast Paced',
    questionsCount: 15,
    durationSec: 15 * 60,
    negativeMark: 0,
    topics: ['codingDecoding', 'numberSeries', 'bloodDirections', 'ratioMixtures', 'profitLoss']
  },
  {
    id: 'ssc-banking',
    company: 'SSC / Banking',
    title: 'Speed Prelims (-0.25 Negative Marking)',
    badge: 'Negative Marking',
    questionsCount: 20,
    durationSec: 15 * 60,
    negativeMark: 0.25,
    topics: ['percentages', 'profitLoss', 'timeWork', 'ratioMixtures', 'numberSeries', 'codingDecoding', 'bloodDirections']
  }
];

export function generateQuestion(topicId = 'mixed', difficulty = 'medium') {
  if (topicId === 'mixed') {
    const t = pickRandom(TOPICS);
    return t.generate(difficulty);
  }
  const found = TOPICS.find((t) => t.id === topicId) || TOPICS[0];
  return found.generate(difficulty);
}

export function generateMockPaper(mockConfig) {
  const questions = [];
  const difficulties = ['easy', 'medium', 'medium', 'hard'];
  for (let i = 0; i < mockConfig.questionsCount; i++) {
    const topicId = mockConfig.topics[i % mockConfig.topics.length];
    const diff = difficulties[i % difficulties.length];
    questions.push(generateQuestion(topicId, diff));
  }
  return questions;
}
