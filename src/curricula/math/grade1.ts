import {
  DEFAULT_G1_CONFIG,
  G1_CATEGORY_KEYS,
  type ChildProfile,
  type G1CategoryKey,
  type G1ModuleConfig,
  type LocalizedString,
  type Problem,
} from '../../types';
import {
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

const PROMPTS: Record<string, LocalizedString> = {
  counting: {
    de: 'Wie viele Punkte siehst du im Zwanzigerfeld?',
    en: 'How many dots do you see in the 20-frame?',
  },
  bonds10: {
    de: 'Verliebte Zahlen: Ergänze auf 10!',
    en: 'Number bonds: Make 10!',
  },
  bonds20: {
    de: 'Ergänze auf 20!',
    en: 'Make 20!',
  },
  addsub: {
    de: 'Rechne aus!',
    en: 'Solve the equation!',
  },
  addsubMissing: {
    de: 'Welche Zahl fehlt?',
    en: 'Which number is missing?',
  },
  double: {
    de: 'Verdopple die Zahl!',
    en: 'Double the number!',
  },
  half: {
    de: 'Halbiere die Zahl!',
    en: 'Halve the number!',
  },
  compare: {
    de: 'Welches Zeichen passt in die Mitte?',
    en: 'Which sign belongs in the middle?',
  },
  moneyFr: {
    de: 'Wie viele Franken (Fr.) sind das zusammen?',
    en: 'How many Swiss Francs (Fr.) in total?',
  },
  moneyRp: {
    de: 'Wie viele Rappen (Rp.) sind das zusammen?',
    en: 'How many Rappen (Rp.) in total?',
  },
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

function generateG1Once(config: G1ModuleConfig): Problem {
  const enabled = config.enabledTopics.length > 0 ? config.enabledTopics : (['addsub'] as const);
  const category = pickRandom(enabled);
  const diff = config.difficulty;
  const allowBridging = diff === 1 ? false : diff === 3 ? true : config.allowBridging;
  const id = makeProblemId();
  const baseMeta = {
    id,
    moduleId: 'math-g1' as const,
    subject: 'math' as const,
    grade: 1 as const,
    difficulty: diff,
  };

  if (category === 'counting') {
    const count = randInt(diff === 1 ? 1 : 6, diff === 1 ? 10 : 20);
    return {
      ...baseMeta,
      category,
      inputType: 'number',
      maxDigits: 3,
      prompt: PROMPTS.counting,
      questionText: `Zwanzigerfeld: ${count}`,
      correctAnswer: String(count),
      visual: {
        type: 'twentyFrame',
        primary: count,
        secondary: 0,
        alwaysShow: true,
      },
    };
  }

  if (category === 'bonds') {
    const target = diff === 1 ? 10 : diff === 2 ? (Math.random() < 0.6 ? 10 : 20) : 20;
    const a = randInt(1, target - 1);
    const missing = target - a;
    const leftMissing = diff === 3 && Math.random() < 0.4;
    const equation = leftMissing ? `__ + ${a} = ${target}` : `${a} + __ = ${target}`;
    return {
      ...baseMeta,
      category,
      inputType: 'number',
      maxDigits: 3,
      prompt: target === 10 ? PROMPTS.bonds10 : PROMPTS.bonds20,
      displayEquation: equation,
      questionText: equation,
      correctAnswer: String(missing),
      visual: {
        type: 'twentyFrame',
        primary: a,
        secondary: missing,
        showSecondaryOnlyOnHint: true,
        alwaysShow: diff === 1,
      },
    };
  }

  if (category === 'addsub') {
    const isPlus = Math.random() < 0.55;
    if (isPlus) {
      let a: number;
      let b: number;
      if (diff === 1) {
        a = randInt(1, 8);
        b = randInt(1, 10 - a);
      } else if (!allowBridging) {
        if (Math.random() < 0.5) {
          a = randInt(1, 8);
          b = randInt(1, 10 - a);
        } else {
          a = randInt(11, 18);
          b = randInt(1, 20 - a);
        }
      } else {
        a = randInt(4, 9);
        b = randInt(11 - a, 9);
      }
      const ans = a + b;
      const isMissing = diff === 3 && Math.random() < 0.45;
      if (isMissing) {
        const eq = `${a} + __ = ${ans}`;
        return {
          ...baseMeta,
          category,
          inputType: 'number',
          maxDigits: 3,
          prompt: PROMPTS.addsubMissing,
          displayEquation: eq,
          questionText: eq,
          correctAnswer: String(b),
          visual: {
            type: 'twentyFrame',
            primary: a,
            secondary: b,
            showSecondaryOnlyOnHint: true,
            alwaysShow: false,
          },
        };
      }
      return {
        ...baseMeta,
        category,
        inputType: 'number',
        maxDigits: 3,
        prompt: PROMPTS.addsub,
        displayEquation: `${a} + ${b} = ?`,
        questionText: `${a} + ${b}`,
        correctAnswer: String(ans),
        visual: {
          type: 'twentyFrame',
          primary: a,
          secondary: b,
          alwaysShow: diff === 1,
        },
      };
    }

    let a: number;
    let b: number;
    if (diff === 1) {
      a = randInt(2, 10);
      b = randInt(1, a - 1);
    } else if (!allowBridging) {
      if (Math.random() < 0.5) {
        a = randInt(2, 10);
        b = randInt(1, a - 1);
      } else {
        a = randInt(12, 20);
        b = randInt(1, a - 10);
      }
    } else {
      a = randInt(11, 18);
      const ones = a - 10;
      b = randInt(ones + 1, 9);
    }
    const ans = a - b;
    const isMissing = diff === 3 && Math.random() < 0.4;
    if (isMissing) {
      const eq = `${a} − __ = ${ans}`;
      return {
        ...baseMeta,
        category,
        inputType: 'number',
        maxDigits: 3,
        prompt: PROMPTS.addsubMissing,
        displayEquation: eq,
        questionText: eq,
        correctAnswer: String(b),
        visual: {
          type: 'twentyFrameSubtract',
          total: a,
          subtracted: b,
          alwaysShow: false,
        },
      };
    }
    return {
      ...baseMeta,
      category,
      inputType: 'number',
      maxDigits: 3,
      prompt: PROMPTS.addsub,
      displayEquation: `${a} − ${b} = ?`,
      questionText: `${a} − ${b}`,
      correctAnswer: String(ans),
      visual: {
        type: 'twentyFrameSubtract',
        total: a,
        subtracted: b,
        alwaysShow: diff === 1,
      },
    };
  }

  if (category === 'doublehalf') {
    const isDouble = Math.random() < 0.5;
    if (isDouble) {
      const base = diff === 1 ? randInt(1, 5) : randInt(3, 10);
      return {
        ...baseMeta,
        category,
        inputType: 'number',
        maxDigits: 3,
        prompt: PROMPTS.double,
        displayEquation: `${base} + ${base} = ?`,
        questionText: `Verdoppeln: ${base}`,
        correctAnswer: String(base * 2),
        visual: {
          type: 'doubleRows',
          base,
          alwaysShow: diff === 1,
        },
      };
    }
    const half = diff === 1 ? randInt(1, 5) : randInt(3, 10);
    const full = half * 2;
    return {
      ...baseMeta,
      category,
      inputType: 'number',
      maxDigits: 3,
      prompt: PROMPTS.half,
      displayEquation: {
        de: `½ von ${full} = ?`,
        en: `½ of ${full} = ?`,
      },
      questionText: `Halbieren: ${full}`,
      correctAnswer: String(half),
      visual: {
        type: 'halfRows',
        full,
        half,
        alwaysShow: diff === 1,
      },
    };
  }

  if (category === 'compare') {
    const maxN = diff === 1 ? 10 : 20;
    let leftVal: number;
    let rightVal: number;
    let leftLabel: string;
    let rightLabel: string;

    if (diff === 3) {
      const a = randInt(2, 10);
      const b = randInt(1, 9);
      leftVal = a + b;
      leftLabel = `${a} + ${b}`;
      const offsets = [-2, -1, 0, 1, 2];
      const offset = pickRandom(offsets);
      rightVal = Math.min(20, Math.max(1, leftVal + offset));
      rightLabel = String(rightVal);
    } else {
      leftVal = randInt(1, maxN);
      rightVal = Math.random() < 0.25 ? leftVal : randInt(1, maxN);
      leftLabel = String(leftVal);
      rightLabel = String(rightVal);
    }

    const sign = leftVal < rightVal ? '<' : leftVal > rightVal ? '>' : '=';
    return {
      ...baseMeta,
      category,
      inputType: 'compare',
      prompt: PROMPTS.compare,
      displayEquation: `${leftLabel} [ ? ] ${rightLabel}`,
      questionText: `${leftLabel} [ ? ] ${rightLabel}`,
      correctAnswer: sign,
      leftLabel,
      rightLabel,
      visual: {
        type: 'compareBars',
        leftVal,
        rightVal,
        alwaysShow: diff === 1,
      },
    };
  }

  // Swiss money (CHF / Rp.)
  const useRappen = diff >= 2 && Math.random() < 0.4;
  if (useRappen) {
    const coinTypes = [50, 20, 10];
    const coins: number[] = [];
    let total = 0;
    while (coins.length < 4 && total < 100) {
      const c = pickRandom(coinTypes);
      if (total + c <= 100) {
        coins.push(c);
        total += c;
      } else {
        break;
      }
    }
    if (total === 0) {
      coins.push(20, 10);
      total = 30;
    }
    coins.sort((a, b) => b - a);
    return {
      ...baseMeta,
      category: 'money',
      inputType: 'number',
      maxDigits: 3,
      prompt: PROMPTS.moneyRp,
      questionText: `Geld: ${coins.map((c) => `${c} Rp.`).join(' + ')}`,
      correctAnswer: String(total),
      unitSuffix: 'Rp.',
      visual: {
        type: 'swissCoins',
        unit: 'Rp.',
        coins,
        alwaysShow: true,
      },
    };
  }

  const coinTypes = [5, 2, 1];
  const maxTotal = diff === 1 ? 10 : 20;
  const maxCoins = diff === 1 ? 4 : 6;
  const coins: number[] = [];
  let total = 0;
  while (coins.length < maxCoins && total < maxTotal) {
    const c = pickRandom(coinTypes);
    if (total + c <= maxTotal) {
      coins.push(c);
      total += c;
    } else if (total + 1 <= maxTotal) {
      coins.push(1);
      total += 1;
    } else {
      break;
    }
  }
  if (total === 0) {
    coins.push(2, 1);
    total = 3;
  }
  coins.sort((a, b) => b - a);
  return {
    ...baseMeta,
    category: 'money',
    inputType: 'number',
    maxDigits: 3,
    prompt: PROMPTS.moneyFr,
    questionText: `Geld: ${coins.map((c) => `${c} Fr.`).join(' + ')}`,
    correctAnswer: String(total),
    unitSuffix: 'Fr.',
    visual: {
      type: 'swissCoins',
      unit: 'Fr.',
      coins,
      alwaysShow: true,
    },
  };
}

export function generateG1Problem(config: G1ModuleConfig, previousQuestion?: string): Problem {
  for (let attempt = 0; attempt < 5; attempt++) {
    const problem = generateG1Once(config);
    if (!previousQuestion || problem.questionText !== previousQuestion) {
      return problem;
    }
  }
  return generateG1Once(config);
}

export const mathGrade1Module: CurriculumModule<G1ModuleConfig, G1CategoryKey> = {
  id: 'math-g1',
  subject: 'math',
  grade: 1,
  zyklus: 1,
  subjectLabel: {
    de: 'Mathematik',
    en: 'Mathematics',
  },
  gradeLabel: {
    de: '1. Klasse',
    en: '1st Grade',
  },
  subtitle: {
    de: '1. Klasse • Lehrplan 21',
    en: '1st Grade • Swiss Lehrplan 21',
  },
  hintButtonLabel: {
    de: 'Tipp & Zwanzigerfeld',
    en: 'Hint & 20-Frame',
  },
  retryHintMessage: {
    de: 'Fast! Schau dir die Hilfe an und versuche es noch einmal.',
    en: 'Almost! Check the visual helper and try again.',
  },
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
