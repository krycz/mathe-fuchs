import {
  CATEGORY_KEYS,
  type CategoryKey,
  type ChildSettings,
  type Problem,
} from '../types';

function randInt(min: number, max: number): number {
  const lo = Math.ceil(min);
  const hi = Math.floor(max);
  return Math.floor(Math.random() * (hi - lo + 1)) + lo;
}

function makeProblemId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function pickEnabledCategories(settings: ChildSettings): CategoryKey[] {
  const active = CATEGORY_KEYS.filter((k) => settings.categories[k]);
  return active.length > 0 ? active : ['addsub'];
}

export function generateProblem(settings: ChildSettings, previousQuestion?: string): Problem {
  // Retry briefly to avoid showing the exact same question twice in a row
  for (let attempt = 0; attempt < 5; attempt++) {
    const problem = generateOnce(settings);
    if (!previousQuestion || problem.questionText !== previousQuestion) {
      return problem;
    }
  }
  return generateOnce(settings);
}

function generateOnce(settings: ChildSettings): Problem {
  const enabled = pickEnabledCategories(settings);
  const category = enabled[randInt(0, enabled.length - 1)];
  const diff = settings.difficulty;
  const allowBridging = diff === 1 ? false : diff === 3 ? true : settings.allowBridging;
  const id = makeProblemId();

  if (category === 'counting') {
    const count = randInt(diff === 1 ? 1 : 6, diff === 1 ? 10 : 20);
    return {
      id,
      category,
      difficulty: diff,
      promptKey: 'counting',
      inputType: 'number',
      displayEquation: '?',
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
      id,
      category,
      difficulty: diff,
      promptKey: target === 10 ? 'bonds10' : 'bonds20',
      inputType: 'number',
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
          id,
          category,
          difficulty: diff,
          promptKey: 'addsubMissing',
          inputType: 'number',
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
        id,
        category,
        difficulty: diff,
        promptKey: 'addsub',
        inputType: 'number',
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

    // Subtraction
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
        id,
        category,
        difficulty: diff,
        promptKey: 'addsubMissing',
        inputType: 'number',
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
      id,
      category,
      difficulty: diff,
      promptKey: 'addsub',
      inputType: 'number',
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
        id,
        category,
        difficulty: diff,
        promptKey: 'double',
        inputType: 'number',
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
      id,
      category,
      difficulty: diff,
      promptKey: 'half',
      inputType: 'number',
      displayEquation: `½ von ${full} = ?`,
      questionText: `Halbieren: ${full}`,
      correctAnswer: String(half),
      halfOfValue: full,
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
      const offset = offsets[randInt(0, offsets.length - 1)];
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
      id,
      category,
      difficulty: diff,
      promptKey: 'compare',
      inputType: 'compare',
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
      const c = coinTypes[randInt(0, coinTypes.length - 1)];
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
      id,
      category: 'money',
      difficulty: diff,
      promptKey: 'moneyRp',
      inputType: 'number',
      displayEquation: '? Rp.',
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
    const c = coinTypes[randInt(0, coinTypes.length - 1)];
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
    id,
    category: 'money',
    difficulty: diff,
    promptKey: 'moneyFr',
    inputType: 'number',
    displayEquation: '? Fr.',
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
