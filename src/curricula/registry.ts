import {
  syncLegacyG1Settings,
  type ChildProfile,
  type Difficulty,
  type G1ModuleConfig,
  type GradeId,
  type Language,
  type ModuleId,
  type ModuleSettingsMap,
  type Problem,
  type SubjectId,
  type TopicKey,
} from '../types';
import { mathGrade1Module } from './math/grade1';
import { mathGrade3Module } from './math/grade3';
import type { BaseModuleConfig, ChildCurriculumPatch, CurriculumModule, TopicCopy } from './types';

type AnyCurriculumModule = CurriculumModule<any, any>;

export const CURRICULUM_LIST: readonly AnyCurriculumModule[] = [
  mathGrade1Module,
  mathGrade3Module,
];

export const getCurriculumModule = (subject: SubjectId, grade: GradeId): AnyCurriculumModule =>
  CURRICULUM_LIST.find((m) => m.subject === subject && m.grade === grade) ?? mathGrade1Module;

export const getChildModule = (child: ChildProfile): AnyCurriculumModule =>
  getCurriculumModule(child.subject, child.grade);

export const getChildDifficulty = (child: ChildProfile): Difficulty =>
  getChildModule(child).resolveConfig(child).difficulty;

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

export function buildCurriculumPatch(
  child: ChildProfile,
  next: { subject?: SubjectId; grade?: GradeId; moduleId?: ModuleId; config?: BaseModuleConfig<any> }
): ChildCurriculumPatch {
  const g1 =
    next.moduleId === 'math-g1' && next.config
      ? (next.config as G1ModuleConfig)
      : mathGrade1Module.resolveConfig(child);
  const moduleSettings: ModuleSettingsMap = {
    'math-g1': g1,
    'math-g3':
      next.moduleId === 'math-g3' && next.config
        ? (next.config as NonNullable<ModuleSettingsMap['math-g3']>)
        : mathGrade3Module.resolveConfig(child),
  };
  return {
    subject: next.subject ?? child.subject,
    grade: next.grade ?? child.grade,
    settings: syncLegacyG1Settings(g1),
    moduleSettings,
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
