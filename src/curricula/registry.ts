import {
  DEFAULT_CATEGORIES,
  G1_CATEGORY_KEYS,
  type ChildProfile,
  type ChildSettings,
  type Difficulty,
  type G1ModuleConfig,
  type GradeId,
  type Language,
  type ModuleId,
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

export function makeModuleId(subject: SubjectId, grade: GradeId): ModuleId {
  return `${subject}-g${grade}` as ModuleId;
}

export function getCurriculumModule(
  subject: SubjectId,
  grade: GradeId
): CurriculumModule<any, any> {
  const id = makeModuleId(subject, grade);
  return CURRICULUM_LIST.find((m) => m.id === id) ?? mathGrade1Module;
}

export function getModuleById(id: ModuleId): CurriculumModule<any, any> {
  return CURRICULUM_LIST.find((m) => m.id === id) ?? mathGrade1Module;
}

export function getChildModule(child: ChildProfile): CurriculumModule<any, any> {
  return getCurriculumModule(child.subject, child.grade);
}

export function getChildDifficulty(child: ChildProfile): Difficulty {
  const mod = getChildModule(child);
  const cfg = mod.resolveConfig(child) as { difficulty: Difficulty };
  return cfg.difficulty;
}

export function generateProblemForChild(
  child: ChildProfile,
  previousQuestion?: string
): Problem {
  const mod = getChildModule(child);
  const cfg = mod.resolveConfig(child);
  return mod.generateProblem(cfg, previousQuestion);
}

const TOPIC_INDEX: Map<
  TopicKey,
  { color: string; moduleId: ModuleId; copy: Record<Language, TopicCopy> }
> = new Map();

for (const mod of CURRICULUM_LIST) {
  for (const topic of mod.topics) {
    TOPIC_INDEX.set(topic.id, {
      color: topic.color,
      moduleId: mod.id,
      copy: topic.copy,
    });
  }
}

export function getTopicColor(topic: TopicKey): string {
  return TOPIC_INDEX.get(topic)?.color ?? '#64748b';
}

export function getTopicCopy(topic: TopicKey, lang: Language): TopicCopy {
  const found = TOPIC_INDEX.get(topic);
  if (found) return found.copy[lang];
  return { name: topic, short: topic, desc: '' };
}

export function syncLegacyG1Settings(g1: G1ModuleConfig): ChildSettings {
  const categories = { ...DEFAULT_CATEGORIES };
  for (const key of G1_CATEGORY_KEYS) {
    categories[key] = g1.enabledTopics.includes(key);
  }
  return {
    difficulty: g1.difficulty,
    allowBridging: g1.allowBridging,
    categories,
  };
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
