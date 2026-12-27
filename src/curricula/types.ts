import type {
  ChildProfile,
  ChildSettings,
  Difficulty,
  GradeId,
  Language,
  LocalizedString,
  ModuleId,
  ModuleSettingsMap,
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

export interface BaseModuleConfig<TTopic extends TopicKey = TopicKey> {
  difficulty: Difficulty;
  enabledTopics: TTopic[];
}

export interface ChildCurriculumPatch {
  subject: SubjectId;
  grade: GradeId;
  settings: ChildSettings;
  moduleSettings: ModuleSettingsMap;
}

export interface CurriculumModule<
  TConfig extends BaseModuleConfig<TTopic> = BaseModuleConfig<any>,
  TTopic extends TopicKey = TopicKey,
> {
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
  level2Toggle?: {
    titleKey: 'allowBridgingTitle' | 'allowRemaindersTitle';
    descKey: 'allowBridgingDesc' | 'allowRemaindersDesc';
    isVisible?: (cfg: TConfig) => boolean;
    getChecked: (cfg: TConfig) => boolean;
    setChecked: (cfg: TConfig, checked: boolean) => TConfig;
  };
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

export type ProblemFields = Omit<
  Problem,
  'id' | 'moduleId' | 'subject' | 'grade' | 'difficulty' | 'category' | 'inputType'
> &
  Partial<Pick<Problem, 'inputType'>>;

export type ProblemBuilder<TCat extends TopicKey> = (
  difficulty: Difficulty,
  category: TCat,
  fields: ProblemFields
) => Problem;

export const makeProblemBuilder =
  <TCat extends TopicKey>(
    moduleId: ModuleId,
    grade: GradeId,
    defaultMaxDigits: number
  ): ProblemBuilder<TCat> =>
  (difficulty, category, fields) => ({
    id: makeProblemId(),
    moduleId,
    subject: 'math',
    grade,
    difficulty,
    category,
    inputType: 'number',
    maxDigits: defaultMaxDigits,
    ...fields,
  });

export function makeCompareProblem<TCat extends TopicKey>(
  build: ProblemBuilder<TCat>,
  diff: Difficulty,
  category: TCat,
  prompt: LocalizedString,
  leftVal: number,
  rightVal: number,
  leftLabel: string,
  rightLabel: string,
  visual: VisualAid
): Problem {
  const eq = `${leftLabel} [ ? ] ${rightLabel}`;
  return build(diff, category, {
    inputType: 'compare',
    maxDigits: undefined,
    prompt,
    displayEquation: eq,
    questionText: eq,
    correctAnswer: compareSign(leftVal, rightVal),
    leftLabel,
    rightLabel,
    visual,
  });
}

export function formatMissingEq(
  a: number | string,
  op: string,
  b: number | string,
  ans: number | string,
  missing: 'none' | 'left' | 'right'
): { eq: string; questionText: string; answer: string } {
  if (missing === 'none') {
    const expr = `${a} ${op} ${b}`;
    return { eq: `${expr} = ?`, questionText: expr, answer: String(ans) };
  }
  const eq = missing === 'left' ? `__ ${op} ${b} = ${ans}` : `${a} ${op} __ = ${ans}`;
  return { eq, questionText: eq, answer: String(missing === 'left' ? a : b) };
}

export function buildDoubleHalfProblem<TCat extends TopicKey>(
  build: ProblemBuilder<TCat>,
  diff: Difficulty,
  category: TCat,
  baseVal: number,
  isDouble: boolean,
  prompts: { double: LocalizedString; half: LocalizedString },
  eq: LocalizedString,
  displayed: number,
  visual: VisualAid
): Problem {
  return build(diff, category, {
    prompt: isDouble ? prompts.double : prompts.half,
    displayEquation: eq,
    questionText: `${isDouble ? 'Verdoppeln' : 'Halbieren'}: ${displayed}`,
    correctAnswer: String(isDouble ? baseVal * 2 : baseVal),
    visual,
  });
}

export function pickMoneyItems<T extends { value: number }>(
  batches: { count: number; pool: readonly T[]; fill?: T }[],
  maxTotal: number,
  fallback: readonly T[]
): { items: T[]; total: number } {
  const items: T[] = [];
  let total = 0;
  for (const { count, pool, fill } of batches) {
    for (let i = 0; i < count && total < maxTotal; i++) {
      const picked = pickRandom(pool);
      if (total + picked.value <= maxTotal) {
        items.push(picked);
        total += picked.value;
      } else if (fill && total + fill.value <= maxTotal) {
        items.push(fill);
        total += fill.value;
      } else {
        break;
      }
    }
  }
  if (items.length === 0) {
    items.push(...fallback);
    total = fallback.reduce((s, item) => s + item.value, 0);
  }
  items.sort((a, b) => b.value - a.value);
  return { items, total };
}
