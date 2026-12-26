import type { Timestamp } from 'firebase/firestore';

export type Language = 'de' | 'en';

export type LocalizedString = Record<Language, string>;

export type SubjectId = 'math';

export type GradeId = 1 | 3;

export type ModuleId = 'math-g1' | 'math-g3';

export type Difficulty = 1 | 2 | 3;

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

// Backwards-compatible alias for Grade 1 category map stored on legacy ChildProfile.settings
export const CATEGORY_KEYS = G1_CATEGORY_KEYS;
export type CategoryKey = G1CategoryKey;
export type CategoryMap = Record<G1CategoryKey, boolean>;

export const ALL_TIMES_TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export type TimesTableNumber = (typeof ALL_TIMES_TABLES)[number];

export const AVATAR_OPTIONS = ['🦊', '🐻', '🐰', '🐼', '🦁', '🐸', '🐨', '🦄', '🐧', '🐱'] as const;

export interface ChildSettings {
  difficulty: Difficulty;
  allowBridging: boolean;
  categories: CategoryMap;
}

export interface G1ModuleConfig {
  difficulty: Difficulty;
  enabledTopics: G1CategoryKey[];
  allowBridging: boolean;
}

export interface G3ModuleConfig {
  difficulty: Difficulty;
  enabledTopics: G3CategoryKey[];
  timesTables: TimesTableNumber[];
  allowRemainders: boolean;
}

export interface ModuleSettingsMap {
  'math-g1'?: G1ModuleConfig;
  'math-g3'?: G3ModuleConfig;
}

export interface FamilyPreferences {
  uid: string;
  lang: Language;
  selectedChildId: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface ChildProfile {
  id: string;
  ownerId: string;
  name: string;
  avatar: string;
  subject: SubjectId;
  grade: GradeId;
  stars: number;
  streak: number;
  bestStreak: number;
  settings: ChildSettings;
  moduleSettings: ModuleSettingsMap;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface AttemptLog {
  id: string;
  ownerId: string;
  childId: string;
  childName: string;
  subject: SubjectId;
  grade: GradeId;
  category: TopicKey;
  difficulty: Difficulty;
  question: string;
  expectedAnswer: string;
  firstTry: boolean;
  attemptsCount: number;
  durationSec: number;
  hintUsed: boolean;
  createdAt: Timestamp | null;
}

export const DEFAULT_CATEGORIES: CategoryMap = {
  counting: true,
  bonds: true,
  addsub: true,
  doublehalf: true,
  compare: true,
  money: true,
};

export const DEFAULT_CHILD_SETTINGS: ChildSettings = {
  difficulty: 1,
  allowBridging: false,
  categories: { ...DEFAULT_CATEGORIES },
};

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

export type VisualAid =
  | {
      type: 'twentyFrame';
      primary: number;
      secondary: number;
      showSecondaryOnlyOnHint?: boolean;
      alwaysShow: boolean;
    }
  | {
      type: 'twentyFrameSubtract';
      total: number;
      subtracted: number;
      alwaysShow: boolean;
    }
  | {
      type: 'doubleRows';
      base: number;
      alwaysShow: boolean;
    }
  | {
      type: 'halfRows';
      full: number;
      half: number;
      alwaysShow: boolean;
    }
  | {
      type: 'compareBars';
      leftVal: number;
      rightVal: number;
      alwaysShow: boolean;
    }
  | {
      type: 'swissCoins';
      unit: 'Fr.' | 'Rp.';
      coins: number[];
      alwaysShow: boolean;
    }
  | {
      type: 'placeValue';
      hundreds: number;
      tens: number;
      ones: number;
      hideDigits?: boolean;
      alwaysShow: boolean;
    }
  | {
      type: 'numberLine';
      min: number;
      max: number;
      step: number;
      target: number;
      hideTargetLabel?: boolean;
      jumps?: { from: number; to: number; label: string }[];
      alwaysShow: boolean;
    }
  | {
      type: 'hundredArray';
      rows: number;
      cols: number;
      remainder?: number;
      alwaysShow: boolean;
    }
  | {
      type: 'swissMoneyMixed';
      items: { value: number; unit: 'Fr.' | 'Rp.'; kind: 'note' | 'coin' }[];
      priceTag?: LocalizedString;
      alwaysShow: boolean;
    }
  | {
      type: 'analogClock';
      hours: number;
      minutes: number;
      endHours?: number;
      endMinutes?: number;
      caption?: LocalizedString;
      alwaysShow: boolean;
    }
  | {
      type: 'numberPyramid';
      /** [bottom0, bottom1, bottom2, mid0, mid1, top] */
      cells: [string, string, string, string, string, string];
      missingIndex: number;
      alwaysShow: boolean;
    }
  | {
      type: 'geometryVisual';
      variant: 'solid';
      solid: SolidKind;
      alwaysShow: boolean;
    }
  | {
      type: 'geometryVisual';
      variant: 'symmetry';
      shape: SymmetryShapeKind;
      axesCount: number;
      showAxesOnHint?: boolean;
      alwaysShow: boolean;
    }
  | {
      type: 'geometryVisual';
      variant: 'dice';
      top: number;
      front: number;
      right: number;
      alwaysShow: boolean;
    }
  | {
      type: 'geometryVisual';
      variant: 'cubeBuilding';
      /** 2D grid of stack heights [row][col] */
      stacks: number[][];
      alwaysShow: boolean;
    }
  | {
      type: 'barChart';
      title: LocalizedString;
      bars: { label: LocalizedString; value: number; color: string }[];
      maxY: number;
      stepY: number;
      alwaysShow: boolean;
    }
  | {
      type: 'strategySteps';
      title: LocalizedString;
      steps: LocalizedString[];
      alwaysShow: boolean;
    };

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
