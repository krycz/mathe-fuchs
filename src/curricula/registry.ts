import {
  DEFAULT_CATEGORIES,
  G1_CATEGORY_KEYS,
  type ChildProfile,
  type ChildSettings,
  type Difficulty,
  type G1ModuleConfig,
  type GradeId,
  type Language,
  type Problem,
  type SubjectId,
  type TopicKey,
} from '../types';
import { mathGrade1Module } from './math/grade1';
import { mathGrade3Module } from './math/grade3';
import type { CurriculumModule, TopicCopy } from './types';

export const CURRICULUM_LIST: readonly CurriculumModule<any, any>[] = [
  mathGrade1Module,
  mathGrade3Module,
];

export const getCurriculumModule = (
  subject: SubjectId,
  grade: GradeId
): CurriculumModule<any, any> =>
  CURRICULUM_LIST.find((m) => m.subject === subject && m.grade === grade) ?? mathGrade1Module;

export const getChildModule = (child: ChildProfile): CurriculumModule<any, any> =>
  getCurriculumModule(child.subject, child.grade);

export const getChildDifficulty = (child: ChildProfile): Difficulty => {
  const mod = getChildModule(child);
  return (mod.resolveConfig(child) as { difficulty: Difficulty }).difficulty;
};

export function generateProblemForChild(child: ChildProfile, previousQuestion?: string): Problem {
  const mod = getChildModule(child);
  const cfg = mod.resolveConfig(child);
  for (let attempt = 0; attempt < 5; attempt++) {
    const problem = mod.generateProblem(cfg);
    if (!previousQuestion || problem.questionText !== previousQuestion) return problem;
  }
  return mod.generateProblem(cfg);
}

const TOPIC_INDEX = new Map(CURRICULUM_LIST.flatMap((m) => m.topics.map((t) => [t.id, t])));

export const getTopicColor = (topic: TopicKey): string => TOPIC_INDEX.get(topic)?.color ?? '#64748b';

export const getTopicCopy = (topic: TopicKey, lang: Language): TopicCopy =>
  TOPIC_INDEX.get(topic)?.copy[lang] ?? { name: topic, short: topic, desc: '' };

export function syncLegacyG1Settings(g1: G1ModuleConfig): ChildSettings {
  const categories = { ...DEFAULT_CATEGORIES };
  for (const key of G1_CATEGORY_KEYS) categories[key] = g1.enabledTopics.includes(key);
  return { difficulty: g1.difficulty, allowBridging: g1.allowBridging, categories };
}

export function checkProblemAnswer(
  problem: Problem,
  primaryInput: string,
  secondaryInput = ''
): boolean {
  const p = primaryInput.trim();
  if (!p) return false;
  if (problem.inputType === 'compare' || problem.inputType === 'choice') {
    return p === problem.correctAnswer;
  }
  if (problem.inputType === 'quotientRemainder') {
    const s = secondaryInput.trim();
    if (!s) return false;
    const q = Number(p);
    const r = Number(s);
    return (
      Number.isInteger(q) &&
      Number.isInteger(r) &&
      q === problem.expectedQuotient &&
      r === problem.expectedRemainder
    );
  }
  const num = Number(p);
  return Number.isFinite(num) && num === Number(problem.correctAnswer);
}
