import type { Timestamp } from 'firebase/firestore';

export type Language = 'de' | 'en';

export type Difficulty = 1 | 2 | 3;

export const CATEGORY_KEYS = [
  'counting',
  'bonds',
  'addsub',
  'doublehalf',
  'compare',
  'money',
] as const;

export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export const CATEGORY_COLORS: Record<CategoryKey, string> = {
  counting: '#f97316',
  bonds: '#ec4899',
  addsub: '#3b82f6',
  doublehalf: '#8b5cf6',
  compare: '#10b981',
  money: '#eab308',
};

export const AVATAR_OPTIONS = ['🦊', '🐻', '🐰', '🐼', '🦁', '🐸', '🐨', '🦄', '🐧', '🐱'] as const;

export type CategoryMap = Record<CategoryKey, boolean>;

export interface ChildSettings {
  difficulty: Difficulty;
  allowBridging: boolean;
  categories: CategoryMap;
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
  stars: number;
  streak: number;
  bestStreak: number;
  settings: ChildSettings;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface AttemptLog {
  id: string;
  ownerId: string;
  childId: string;
  childName: string;
  category: CategoryKey;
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

export type PromptKey =
  | 'counting'
  | 'bonds10'
  | 'bonds20'
  | 'addsub'
  | 'addsubMissing'
  | 'double'
  | 'half'
  | 'compare'
  | 'moneyFr'
  | 'moneyRp';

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
    };

export interface Problem {
  id: string;
  category: CategoryKey;
  difficulty: Difficulty;
  promptKey: PromptKey;
  inputType: 'number' | 'compare';
  displayEquation: string;
  questionText: string;
  correctAnswer: string;
  unitSuffix?: 'Fr.' | 'Rp.';
  halfOfValue?: number;
  leftLabel?: string;
  rightLabel?: string;
  visual: VisualAid;
}

export interface FeedbackState {
  type: 'success' | 'retry';
  message: string;
  bonus?: string;
}
