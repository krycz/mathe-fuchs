import type { Timestamp } from 'firebase/firestore';
import * as v from 'valibot';

export type Language = 'de' | 'en';
export type LocalizedString = Record<Language, string>;
export type SubjectId = 'math';
export type GradeId = 1 | 3;
export type ModuleId = 'math-g1' | 'math-g3';

export const G1_CATEGORY_KEYS = [
  'counting',
  'bonds',
  'addsub',
  'doublehalf',
  'compare',
  'money',
] as const;

export const G3_CATEGORY_KEYS = [
  'placevalue',
  'addsub1000',
  'multiply',
  'divide',
  'money1000',
  'measures',
  'geometry',
  'patterns',
  'worddata',
] as const;

export const ALL_TOPIC_KEYS = [...G1_CATEGORY_KEYS, ...G3_CATEGORY_KEYS] as const;

export type G1CategoryKey = (typeof G1_CATEGORY_KEYS)[number];
export type G3CategoryKey = (typeof G3_CATEGORY_KEYS)[number];
export type TopicKey = (typeof ALL_TOPIC_KEYS)[number];

export const ALL_TIMES_TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export type TimesTableNumber = (typeof ALL_TIMES_TABLES)[number];

export const AVATAR_OPTIONS = ['🦊', '🐻', '🐰', '🐼', '🦁', '🐸', '🐨', '🦄', '🐧', '🐱'] as const;

const str = (fallback = '') =>
  v.optional(v.pipe(v.unknown(), v.transform((x) => String(x ?? fallback))), fallback);
const num = (fallback = 0) =>
  v.optional(v.pipe(v.unknown(), v.transform((x) => Number(x ?? fallback))), fallback);
const bool = v.optional(v.pipe(v.unknown(), v.transform((x) => Boolean(x))), false);

const filterValid = <T,>(allowed: readonly T[], coerce: (x: unknown) => unknown) =>
  v.optional(
    v.pipe(
      v.unknown(),
      v.transform((raw): T[] =>
        Array.isArray(raw) ? raw.map(coerce).filter((x): x is T => allowed.includes(x as T)) : []
      )
    ),
    []
  );

const optionalValid = <TSchema extends v.BaseSchema<unknown, unknown, v.BaseIssue<unknown>>>(
  schema: TSchema
) =>
  v.optional(
    v.pipe(
      v.unknown(),
      v.transform((raw): v.InferOutput<TSchema> | undefined => {
        const res = v.safeParse(schema, raw);
        return res.success ? res.output : undefined;
      })
    )
  );

const TimestampSchema = v.optional(
  v.fallback(
    v.custom<Timestamp | null>(
      (x) =>
        x === null ||
        (typeof x === 'object' && x !== null && 'toMillis' in x && typeof (x as Timestamp).toMillis === 'function')
    ),
    null
  ),
  null
);

export const DifficultySchema = v.optional(v.fallback(v.picklist([1, 2, 3]), 1), 1);
export type Difficulty = v.InferOutput<typeof DifficultySchema>;

export const DEFAULT_CATEGORIES = Object.fromEntries(
  G1_CATEGORY_KEYS.map((k) => [k, true])
) as Record<G1CategoryKey, boolean>;

export const CategoryMapSchema = v.optional(
  v.pipe(
    v.unknown(),
    v.transform((raw) => {
      const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
      return Object.fromEntries(G1_CATEGORY_KEYS.map((k) => [k, Boolean(obj[k] ?? true)])) as Record<
        G1CategoryKey,
        boolean
      >;
    })
  ),
  () => ({ ...DEFAULT_CATEGORIES })
);
export type CategoryMap = v.InferOutput<typeof CategoryMapSchema>;

export const ChildSettingsSchema = v.object({
  difficulty: DifficultySchema,
  allowBridging: bool,
  categories: CategoryMapSchema,
});
export type ChildSettings = v.InferOutput<typeof ChildSettingsSchema>;

export const G1ModuleConfigSchema = v.object({
  difficulty: DifficultySchema,
  enabledTopics: v.pipe(filterValid(G1_CATEGORY_KEYS, String), v.minLength(1)),
  allowBridging: bool,
});
export type G1ModuleConfig = v.InferOutput<typeof G1ModuleConfigSchema>;

export const G3ModuleConfigSchema = v.object({
  difficulty: DifficultySchema,
  enabledTopics: v.pipe(filterValid(G3_CATEGORY_KEYS, String), v.minLength(1)),
  timesTables: v.pipe(
    filterValid(ALL_TIMES_TABLES, Number),
    v.transform((arr): TimesTableNumber[] => (arr.length > 0 ? arr : [...ALL_TIMES_TABLES]))
  ),
  allowRemainders: bool,
});
export type G3ModuleConfig = v.InferOutput<typeof G3ModuleConfigSchema>;

export const ModuleSettingsMapSchema = v.optional(
  v.pipe(
    v.unknown(),
    v.transform((raw) => {
      const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
      const out: { 'math-g1'?: G1ModuleConfig; 'math-g3'?: G3ModuleConfig } = {};
      const g1 = v.parse(optionalValid(G1ModuleConfigSchema), obj['math-g1']);
      const g3 = v.parse(optionalValid(G3ModuleConfigSchema), obj['math-g3']);
      if (g1) out['math-g1'] = g1;
      if (g3) out['math-g3'] = g3;
      return out;
    })
  ),
  (): { 'math-g1'?: G1ModuleConfig; 'math-g3'?: G3ModuleConfig } => ({})
);
export type ModuleSettingsMap = v.InferOutput<typeof ModuleSettingsMapSchema>;

const ChildProfileSchema = v.object({
  id: str(),
  ownerId: str(),
  name: str('Kind 1'),
  avatar: str('🦊'),
  subject: v.optional(v.pipe(v.unknown(), v.transform((): SubjectId => 'math')), 'math'),
  grade: v.optional(v.pipe(v.unknown(), v.transform((x): GradeId => (x === 3 ? 3 : 1))), 1),
  stars: num(0),
  streak: num(0),
  bestStreak: num(0),
  settings: v.optional(
    v.pipe(
      v.unknown(),
      v.transform((x) => v.parse(ChildSettingsSchema, x && typeof x === 'object' ? x : {}))
    ),
    (): ChildSettings => ({
      difficulty: 1,
      allowBridging: false,
      categories: { ...DEFAULT_CATEGORIES },
    })
  ),
  moduleSettings: ModuleSettingsMapSchema,
  createdAt: TimestampSchema,
  updatedAt: TimestampSchema,
});
export type ChildProfile = v.InferOutput<typeof ChildProfileSchema>;

const AttemptLogSchema = v.pipe(
  v.object({
    id: str(),
    ownerId: str(),
    childId: str(),
    childName: str(),
    subject: v.optional(v.pipe(v.unknown(), v.transform((): SubjectId => 'math')), 'math'),
    grade: v.optional(v.unknown(), 1),
    category: v.optional(
      v.pipe(
        v.unknown(),
        v.transform((x): TopicKey => {
          const s = String(x ?? 'addsub');
          return (ALL_TOPIC_KEYS as readonly string[]).includes(s) ? (s as TopicKey) : 'addsub';
        })
      ),
      'addsub'
    ),
    difficulty: DifficultySchema,
    question: str(),
    expectedAnswer: str(),
    firstTry: bool,
    attemptsCount: num(1),
    durationSec: num(0),
    hintUsed: bool,
    createdAt: TimestampSchema,
  }),
  v.transform((a) => ({
    ...a,
    grade: (a.grade === 3 || (G3_CATEGORY_KEYS as readonly string[]).includes(a.category)
      ? 3
      : 1) as GradeId,
  }))
);
export type AttemptLog = v.InferOutput<typeof AttemptLogSchema>;

export const parseChildDoc = (
  id: string,
  data: Record<string, unknown>,
  fallbackUid: string
): ChildProfile => v.parse(ChildProfileSchema, { ...data, id, ownerId: data.ownerId ?? fallbackUid });

export const parseAttemptDoc = (
  id: string,
  data: Record<string, unknown>,
  fallbackUid: string
): AttemptLog => v.parse(AttemptLogSchema, { ...data, id, ownerId: data.ownerId ?? fallbackUid });

export const DEFAULT_G1_CONFIG: G1ModuleConfig = {
  difficulty: 1,
  enabledTopics: [...G1_CATEGORY_KEYS],
  allowBridging: false,
};

export const DEFAULT_G3_CORE_TOPICS: G3CategoryKey[] = [
  'placevalue',
  'addsub1000',
  'multiply',
  'divide',
  'money1000',
  'measures',
];

export const DEFAULT_G3_CONFIG: G3ModuleConfig = {
  difficulty: 1,
  enabledTopics: [...DEFAULT_G3_CORE_TOPICS],
  timesTables: [...ALL_TIMES_TABLES],
  allowRemainders: false,
};

export function syncLegacyG1Settings(g1: G1ModuleConfig): ChildSettings {
  const categories = { ...DEFAULT_CATEGORIES };
  for (const key of G1_CATEGORY_KEYS) categories[key] = g1.enabledTopics.includes(key);
  return { difficulty: g1.difficulty, allowBridging: g1.allowBridging, categories };
}

export const DEFAULT_CHILD_SETTINGS: ChildSettings = syncLegacyG1Settings(DEFAULT_G1_CONFIG);

export interface ChoiceOption {
  value: string;
  label: LocalizedString;
}

export type SolidKind = 'cube' | 'cuboid' | 'cylinder' | 'pyramid' | 'sphere' | 'cone';

export type SymmetryShapeKind =
  | 'butterfly'
  | 'square'
  | 'rectangle'
  | 'equilateralTriangle'
  | 'isoscelesTriangle'
  | 'parallelogram'
  | 'heart'
  | 'arrow';

export type VisualAid = { alwaysShow: boolean } & (
  | { type: 'twentyFrame'; primary: number; secondary: number; showSecondaryOnlyOnHint?: boolean }
  | { type: 'twentyFrameSubtract'; total: number; subtracted: number }
  | { type: 'doubleRows'; base: number }
  | { type: 'halfRows'; full: number; half: number }
  | { type: 'compareBars'; leftVal: number; rightVal: number }
  | { type: 'swissCoins'; unit: 'Fr.' | 'Rp.'; coins: number[] }
  | { type: 'placeValue'; hundreds: number; tens: number; ones: number; hideDigits?: boolean }
  | {
      type: 'numberLine';
      min: number;
      max: number;
      step: number;
      target: number;
      hideTargetLabel?: boolean;
      jumps?: { from: number; to: number; label: string }[];
    }
  | { type: 'hundredArray'; rows: number; cols: number; remainder?: number }
  | {
      type: 'swissMoneyMixed';
      items: { value: number; unit: 'Fr.' | 'Rp.'; kind: 'note' | 'coin' }[];
      priceTag?: LocalizedString;
    }
  | {
      type: 'analogClock';
      hours: number;
      minutes: number;
      endHours?: number;
      endMinutes?: number;
      caption?: LocalizedString;
    }
  /** cells: [bottom0, bottom1, bottom2, mid0, mid1, top] */
  | { type: 'numberPyramid'; cells: [string, string, string, string, string, string]; missingIndex: number }
  | { type: 'geometryVisual'; variant: 'solid'; solid: SolidKind }
  | {
      type: 'geometryVisual';
      variant: 'symmetry';
      shape: SymmetryShapeKind;
      axesCount: number;
      showAxesOnHint?: boolean;
    }
  | { type: 'geometryVisual'; variant: 'dice'; top: number; front: number; right: number }
  /** stacks: 2D grid of stack heights [row][col] */
  | { type: 'geometryVisual'; variant: 'cubeBuilding'; stacks: number[][] }
  | {
      type: 'barChart';
      title: LocalizedString;
      bars: { label: LocalizedString; value: number; color: string }[];
      maxY: number;
      stepY: number;
    }
  | { type: 'strategySteps'; title: LocalizedString; steps: LocalizedString[] }
);

export type ProblemInputType = 'number' | 'compare' | 'quotientRemainder' | 'choice';

export interface Problem {
  id: string;
  moduleId: ModuleId;
  subject: SubjectId;
  grade: GradeId;
  category: TopicKey;
  difficulty: Difficulty;
  inputType: ProblemInputType;
  prompt: LocalizedString;
  storyText?: LocalizedString;
  displayEquation?: string | LocalizedString;
  questionText: string;
  correctAnswer: string;
  expectedAnswerDisplay?: LocalizedString;
  expectedQuotient?: number;
  expectedRemainder?: number;
  choices?: ChoiceOption[];
  maxDigits?: number;
  unitSuffix?: string;
  leftLabel?: string;
  rightLabel?: string;
  visual: VisualAid;
}

export interface FeedbackState {
  type: 'success' | 'retry';
  message: string;
  bonus?: string;
}
