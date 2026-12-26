import type {
  ChildProfile,
  Difficulty,
  GradeId,
  Language,
  LocalizedString,
  ModuleId,
  Problem,
  SubjectId,
  TopicKey,
  VisualAid,
} from '../types';

export interface TopicCopy {
  name: string;
  short: string;
  desc: string;
}

export interface TopicDefinition<TTopic extends TopicKey = TopicKey> {
  id: TTopic;
  color: string;
  defaultEnabled: boolean;
  group: 'core' | 'extra';
  copy: Record<Language, TopicCopy>;
}

export interface CurriculumModule<TConfig = unknown, TTopic extends TopicKey = TopicKey> {
  id: ModuleId;
  subject: SubjectId;
  grade: GradeId;
  zyklus: 1 | 2 | 3;
  subjectLabel: LocalizedString;
  gradeLabel: LocalizedString;
  subtitle: LocalizedString;
  hintButtonLabel: LocalizedString;
  retryHintMessage: LocalizedString;
  topics: readonly TopicDefinition<TTopic>[];
  levels: Record<Language, Record<Difficulty, { title: string; desc: string }>>;
  defaultConfig: TConfig;
  resolveConfig: (child: ChildProfile) => TConfig;
  generateProblem: (config: TConfig) => Problem;
}

export const bi = (de: string, en = de): LocalizedString => ({ de, en });

export const compareSign = (left: number, right: number): '<' | '=' | '>' =>
  left < right ? '<' : left > right ? '>' : '=';

export const strategyVisual = (
  title: LocalizedString,
  steps: LocalizedString[],
  alwaysShow = false
): VisualAid => ({ type: 'strategySteps', title, steps, alwaysShow });

export function randInt(min: number, max: number): number {
  const lo = Math.ceil(min);
  const hi = Math.floor(max);
  return Math.floor(Math.random() * (hi - lo + 1)) + lo;
}

export const pickRandom = <T,>(items: readonly T[]): T => items[randInt(0, items.length - 1)];

export const makeProblemId = (): string => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function formatChNumber(n: number, lang: Language = 'de'): string {
  if (Math.abs(n) < 1000) return String(n);
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'de' ? "'" : ',');
}
