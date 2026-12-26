import {
  DEFAULT_G1_CONFIG,
  G1_CATEGORY_KEYS,
  type ChildProfile,
  type Difficulty,
  type G1CategoryKey,
  type G1ModuleConfig,
  type LocalizedString,
  type Problem,
} from '../../types';
import {
  bi,
  compareSign,
  makeProblemId,
  pickRandom,
  randInt,
  type CurriculumModule,
  type TopicDefinition,
} from '../types';

export const G1_TOPICS: readonly TopicDefinition<G1CategoryKey>[] = [
  {
    id: 'counting',
    color: '#f97316',
    defaultEnabled: true,
    group: 'core',
    copy: {
      de: {
        name: 'Zählen & Mengen',
        short: 'Zählen',
        desc: 'Punkte im Zwanzigerfeld erkennen und zählen (bis 20).',
      },
      en: {
        name: 'Counting & Quantities',
        short: 'Counting',
        desc: 'Recognize and count dots in the 20-frame (up to 20).',
      },
    },
  },
  {
    id: 'bonds',
    color: '#ec4899',
    defaultEnabled: true,
    group: 'core',
    copy: {
      de: {
        name: 'Verliebte Zahlen',
        short: 'Verliebte Zahlen',
        desc: 'Ergänzen auf 10 und 20 (z. B. 7 + __ = 10).',
      },
      en: {
        name: 'Number Bonds (10 & 20)',
        short: 'Number Bonds',
        desc: 'Make 10 and 20 (e.g., 7 + __ = 10).',
      },
    },
  },
  {
    id: 'addsub',
    color: '#3b82f6',
    defaultEnabled: true,
    group: 'core',
    copy: {
      de: {
        name: 'Plus & Minus bis 20',
        short: 'Plus & Minus',
        desc: 'Addition und Subtraktion mit und ohne Zehnerübergang.',
      },
      en: {
        name: 'Plus & Minus up to 20',
        short: 'Plus & Minus',
        desc: 'Addition and subtraction with or without bridging 10.',
      },
    },
  },
  {
    id: 'doublehalf',
    color: '#8b5cf6',
    defaultEnabled: true,
    group: 'core',
    copy: {
      de: {
        name: 'Verdoppeln & Halbieren',
        short: 'Verdoppeln/Halbieren',
        desc: 'Zahlen verdoppeln und gerade Zahlen halbieren.',
      },
      en: {
        name: 'Doubling & Halving',
        short: 'Double & Half',
        desc: 'Double numbers and halve even numbers up to 20.',
      },
    },
  },
  {
    id: 'compare',
    color: '#10b981',
    defaultEnabled: true,
    group: 'core',
    copy: {
      de: {
        name: 'Zahlen vergleichen (<, >, =)',
        short: 'Vergleichen',
        desc: 'Zahlen und kleine Rechnungen vergleichen.',
      },
      en: {
        name: 'Comparing Numbers (<, >, =)',
        short: 'Compare',
        desc: 'Compare numbers and simple expressions.',
      },
    },
  },
  {
    id: 'money',
    color: '#eab308',
    defaultEnabled: true,
    group: 'core',
    copy: {
      de: {
        name: 'Schweizer Geld (CHF / Rp.)',
        short: 'Franken & Rappen',
        desc: 'Schweizer Münzen zählen (1, 2, 5 Fr. & 10, 20, 50 Rp.).',
      },
      en: {
        name: 'Swiss Money (CHF / Rp.)',
        short: 'Swiss Coins',
        desc: 'Count Swiss Francs & Rappen coins (1, 2, 5 Fr. & 10, 20, 50 Rp.).',
      },
    },
  },
];

const PROMPTS = {
  counting: bi('Wie viele Punkte siehst du im Zwanzigerfeld?', 'How many dots do you see in the 20-frame?'),
  bonds10: bi('Verliebte Zahlen: Ergänze auf 10!', 'Number bonds: Make 10!'),
  bonds20: bi('Ergänze auf 20!', 'Make 20!'),
  addsub: bi('Rechne aus!', 'Solve the equation!'),
  addsubMissing: bi('Welche Zahl fehlt?', 'Which number is missing?'),
  double: bi('Verdopple die Zahl!', 'Double the number!'),
  half: bi('Halbiere die Zahl!', 'Halve the number!'),
  compare: bi('Welches Zeichen passt in die Mitte?', 'Which sign belongs in the middle?'),
  moneyFr: bi('Wie viele Franken (Fr.) sind das zusammen?', 'How many Swiss Francs (Fr.) in total?'),
  moneyRp: bi('Wie viele Rappen (Rp.) sind das zusammen?', 'How many Rappen (Rp.) in total?'),
};

export function resolveG1Config(child: ChildProfile): G1ModuleConfig {
  const fromModular = child.moduleSettings?.['math-g1'];
  if (fromModular && fromModular.enabledTopics.length > 0) {
    return {
      difficulty: fromModular.difficulty,
      allowBridging: fromModular.allowBridging,
      enabledTopics: [...fromModular.enabledTopics],
    };
  }
  const activeFromLegacy = G1_CATEGORY_KEYS.filter((k) => child.settings.categories[k]);
  return {
    difficulty: child.settings.difficulty,
    allowBridging: child.settings.allowBridging,
    enabledTopics: activeFromLegacy.length > 0 ? activeFromLegacy : ['addsub'],
  };
}

function g1Problem(
  difficulty: Difficulty,
  category: G1CategoryKey,
  fields: Omit<Problem, 'id' | 'moduleId' | 'subject' | 'grade' | 'difficulty' | 'category' | 'inputType'> &
    Partial<Pick<Problem, 'inputType'>>
): Problem {
  return {
    id: makeProblemId(),
    moduleId: 'math-g1',
    subject: 'math',
    grade: 1,
    difficulty,
    category,
    inputType: 'number',
    maxDigits: 3,
    ...fields,
  };
}

function buildCoinsProblem(
  diff: Difficulty,
  opts: {
    unit: 'Fr.' | 'Rp.';
    coinTypes: number[];
    maxTotal: number;
    maxCoins: number;
    fallback: number[];
    fillWithOne: boolean;
    prompt: LocalizedString;
  }
): Problem {
  const coins: number[] = [];
  let total = 0;
  while (coins.length < opts.maxCoins && total < opts.maxTotal) {
    const c = pickRandom(opts.coinTypes);
    if (total + c <= opts.maxTotal) {
      coins.push(c);
      total += c;
    } else if (opts.fillWithOne && total + 1 <= opts.maxTotal) {
      coins.push(1);
      total += 1;
    } else {
      break;
    }
  }
  if (total === 0) {
    coins.push(...opts.fallback);
    total = opts.fallback.reduce((s, v) => s + v, 0);
  }
  coins.sort((a, b) => b - a);
  return g1Problem(diff, 'money', {
    prompt: opts.prompt,
    questionText: `Geld: ${coins.map((c) => `${c} ${opts.unit}`).join(' + ')}`,
    correctAnswer: String(total),
    unitSuffix: opts.unit,
    visual: { type: 'swissCoins', unit: opts.unit, coins, alwaysShow: true },
  });
}

function generateG1Problem(config: G1ModuleConfig): Problem {
  const enabled = config.enabledTopics.length > 0 ? config.enabledTopics : (['addsub'] as const);
  const category = pickRandom(enabled);
  const diff = config.difficulty;
  const allowBridging = diff === 1 ? false : diff === 3 ? true : config.allowBridging;

  if (category === 'counting') {
    const count = randInt(diff === 1 ? 1 : 6, diff === 1 ? 10 : 20);
    return g1Problem(diff, category, {
      prompt: PROMPTS.counting,
      questionText: `Zwanzigerfeld: ${count}`,
      correctAnswer: String(count),
      visual: { type: 'twentyFrame', primary: count, secondary: 0, alwaysShow: true },
    });
  }

  if (category === 'bonds') {
    const target = diff === 1 ? 10 : diff === 2 ? (Math.random() < 0.6 ? 10 : 20) : 20;
    const a = randInt(1, target - 1);
    const missing = target - a;
    const eq =
      diff === 3 && Math.random() < 0.4 ? `__ + ${a} = ${target}` : `${a} + __ = ${target}`;
    return g1Problem(diff, category, {
      prompt: target === 10 ? PROMPTS.bonds10 : PROMPTS.bonds20,
      displayEquation: eq,
      questionText: eq,
      correctAnswer: String(missing),
      visual: {
        type: 'twentyFrame',
        primary: a,
        secondary: missing,
        showSecondaryOnlyOnHint: true,
        alwaysShow: diff === 1,
      },
    });
  }

  if (category === 'addsub') {
    const isPlus = Math.random() < 0.55;
    let a: number;
    let b: number;
    if (isPlus) {
      if (diff === 1 || (!allowBridging && Math.random() < 0.5)) {
        a = randInt(1, 8);
        b = randInt(1, 10 - a);
      } else if (!allowBridging) {
        a = randInt(11, 18);
        b = randInt(1, 20 - a);
      } else {
        a = randInt(4, 9);
        b = randInt(11 - a, 9);
      }
    } else if (diff === 1 || (!allowBridging && Math.random() < 0.5)) {
      a = randInt(2, 10);
      b = randInt(1, a - 1);
    } else if (!allowBridging) {
      a = randInt(12, 20);
      b = randInt(1, a - 10);
    } else {
      a = randInt(11, 18);
      b = randInt(a - 10 + 1, 9);
    }
    const op = isPlus ? '+' : '−';
    const ans = isPlus ? a + b : a - b;
    const isMissing = diff === 3 && Math.random() < (isPlus ? 0.45 : 0.4);
    const expr = `${a} ${op} ${b}`;
    const eq = isMissing ? `${a} ${op} __ = ${ans}` : `${expr} = ?`;
    return g1Problem(diff, category, {
      prompt: isMissing ? PROMPTS.addsubMissing : PROMPTS.addsub,
      displayEquation: eq,
      questionText: isMissing ? eq : expr,
      correctAnswer: String(isMissing ? b : ans),
      visual: isPlus
        ? {
            type: 'twentyFrame',
            primary: a,
            secondary: b,
            ...(isMissing ? { showSecondaryOnlyOnHint: true } : {}),
            alwaysShow: !isMissing && diff === 1,
          }
        : {
            type: 'twentyFrameSubtract',
            total: a,
            subtracted: b,
            alwaysShow: !isMissing && diff === 1,
          },
    });
  }

  if (category === 'doublehalf') {
    const val = diff === 1 ? randInt(1, 5) : randInt(3, 10);
    if (Math.random() < 0.5) {
      return g1Problem(diff, category, {
        prompt: PROMPTS.double,
        displayEquation: `${val} + ${val} = ?`,
        questionText: `Verdoppeln: ${val}`,
        correctAnswer: String(val * 2),
        visual: { type: 'doubleRows', base: val, alwaysShow: diff === 1 },
      });
    }
    const full = val * 2;
    return g1Problem(diff, category, {
      prompt: PROMPTS.half,
      displayEquation: bi(`½ von ${full} = ?`, `½ of ${full} = ?`),
      questionText: `Halbieren: ${full}`,
      correctAnswer: String(val),
      visual: { type: 'halfRows', full, half: val, alwaysShow: diff === 1 },
    });
  }

  if (category === 'compare') {
    const maxN = diff === 1 ? 10 : 20;
    let leftVal: number;
    let rightVal: number;
    let leftLabel: string;
    if (diff === 3) {
      const a = randInt(2, 10);
      const b = randInt(1, 9);
      leftVal = a + b;
      leftLabel = `${a} + ${b}`;
      rightVal = Math.min(20, Math.max(1, leftVal + pickRandom([-2, -1, 0, 1, 2])));
    } else {
      leftVal = randInt(1, maxN);
      rightVal = Math.random() < 0.25 ? leftVal : randInt(1, maxN);
      leftLabel = String(leftVal);
    }
    const rightLabel = String(rightVal);
    const eq = `${leftLabel} [ ? ] ${rightLabel}`;
    return g1Problem(diff, category, {
      inputType: 'compare',
      maxDigits: undefined,
      prompt: PROMPTS.compare,
      displayEquation: eq,
      questionText: eq,
      correctAnswer: compareSign(leftVal, rightVal),
      leftLabel,
      rightLabel,
      visual: { type: 'compareBars', leftVal, rightVal, alwaysShow: diff === 1 },
    });
  }

  // Swiss money (CHF / Rp.)
  if (diff >= 2 && Math.random() < 0.4) {
    return buildCoinsProblem(diff, {
      unit: 'Rp.',
      coinTypes: [50, 20, 10],
      maxTotal: 100,
      maxCoins: 4,
      fallback: [20, 10],
      fillWithOne: false,
      prompt: PROMPTS.moneyRp,
    });
  }
  return buildCoinsProblem(diff, {
    unit: 'Fr.',
    coinTypes: [5, 2, 1],
    maxTotal: diff === 1 ? 10 : 20,
    maxCoins: diff === 1 ? 4 : 6,
    fallback: [2, 1],
    fillWithOne: true,
    prompt: PROMPTS.moneyFr,
  });
}

export const mathGrade1Module: CurriculumModule<G1ModuleConfig, G1CategoryKey> = {
  id: 'math-g1',
  subject: 'math',
  grade: 1,
  zyklus: 1,
  subjectLabel: bi('Mathematik', 'Mathematics'),
  gradeLabel: bi('1. Klasse', '1st Grade'),
  subtitle: bi('1. Klasse • Lehrplan 21', '1st Grade • Swiss Lehrplan 21'),
  hintButtonLabel: bi('Tipp & Zwanzigerfeld', 'Hint & 20-Frame'),
  retryHintMessage: bi(
    'Fast! Schau dir die Hilfe an und versuche es noch einmal.',
    'Almost! Check the visual helper and try again.'
  ),
  topics: G1_TOPICS,
  levels: {
    de: {
      1: {
        title: 'Stufe 1 (Leicht)',
        desc: 'Zahlen bis 10, kein Zehnerübergang, Zwanzigerfeld immer sichtbar.',
      },
      2: {
        title: 'Stufe 2 (Mittel)',
        desc: 'Zahlen bis 20, optionaler Zehnerübergang, Hilfe auf Knopfdruck.',
      },
      3: {
        title: 'Stufe 3 (Profi)',
        desc: 'Zahlen bis 20 mit Zehnerübergang, Platzhalter-Aufgaben & Kopfrechnen.',
      },
    },
    en: {
      1: {
        title: 'Level 1 (Easy)',
        desc: 'Numbers up to 10, no bridging 10, 20-frame visual helper always shown.',
      },
      2: {
        title: 'Level 2 (Medium)',
        desc: 'Numbers up to 20, optional bridging 10, visual helper on tap.',
      },
      3: {
        title: 'Level 3 (Pro)',
        desc: 'Numbers up to 20 with bridging 10, missing addend equations & mental math.',
      },
    },
  },
  defaultConfig: DEFAULT_G1_CONFIG,
  resolveConfig: resolveG1Config,
  generateProblem: generateG1Problem,
};
