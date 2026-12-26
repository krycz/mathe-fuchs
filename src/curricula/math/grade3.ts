import {
  ALL_TIMES_TABLES,
  DEFAULT_G3_CONFIG,
  DEFAULT_G3_CORE_TOPICS,
  type ChildProfile,
  type ChoiceOption,
  type Difficulty,
  type G3CategoryKey,
  type G3ModuleConfig,
  type LocalizedString,
  type Problem,
  type SolidKind,
  type SymmetryShapeKind,
  type TimesTableNumber,
} from '../../types';
import {
  formatChNumber,
  makeProblemId,
  pickRandom,
  randInt,
  type CurriculumModule,
  type TopicDefinition,
} from '../types';

export const G3_TOPICS: readonly TopicDefinition<G3CategoryKey>[] = [
  {
    id: 'placevalue',
    color: '#f97316',
    defaultEnabled: true,
    group: 'core',
    copy: {
      de: {
        name: "Tausenderraum & Stellenwerte (bis 1'000)",
        short: 'Tausenderraum',
        desc: "Hunderter, Zehner, Einer, Zahlenstrahl, Nachbarzahlen & Ergänzen auf 1'000.",
      },
      en: {
        name: 'Numbers & Place Value (up to 1,000)',
        short: 'Place Value',
        desc: 'Hundreds, tens, ones, number line, neighbor numbers & complements to 1,000.',
      },
    },
  },
  {
    id: 'addsub1000',
    color: '#3b82f6',
    defaultEnabled: true,
    group: 'core',
    copy: {
      de: {
        name: "Plus & Minus bis 1'000",
        short: "Plus & Minus 1'000",
        desc: "Kopfrechnen, Hunderterübergang, Platzhalter sowie Verdoppeln & Halbieren bis 1'000.",
      },
      en: {
        name: 'Plus & Minus up to 1,000',
        short: 'Plus & Minus 1,000',
        desc: 'Mental addition & subtraction across hundreds, missing operands, doubling & halving.',
      },
    },
  },
  {
    id: 'multiply',
    color: '#8b5cf6',
    defaultEnabled: true,
    group: 'core',
    copy: {
      de: {
        name: 'Kleines Einmaleins (1×1) & Zehnereinmaleins',
        short: 'Einmaleins (1×1)',
        desc: 'Wählbare 1×1-Reihen (2er bis 10er), Tauschaufgaben & auf Stufe 3 Zehnereinmaleins.',
      },
      en: {
        name: 'Times Tables (1×1) & Tens Multiples',
        short: 'Times Tables',
        desc: 'Selectable multiplication rows (2–10), missing factors & tens multiples on Level 3.',
      },
    },
  },
  {
    id: 'divide',
    color: '#ec4899',
    defaultEnabled: true,
    group: 'core',
    copy: {
      de: {
        name: 'Division & Teilen mit Rest (:)',
        short: 'Division (:)',
        desc: 'Geteiltaufgaben passend zu den gewählten 1×1-Reihen, mit und ohne Rest.',
      },
      en: {
        name: 'Division & Remainders (:)',
        short: 'Division (:)',
        desc: 'Division matching your selected times tables, exact and with remainders.',
      },
    },
  },
  {
    id: 'money1000',
    color: '#eab308',
    defaultEnabled: true,
    group: 'core',
    copy: {
      de: {
        name: 'Schweizer Geld: Noten, Münzen & Rückgeld',
        short: 'Noten & Rückgeld',
        desc: 'Schweizer Banknoten (10–200 Fr.) & Münzen, Franken/Rappen umrechnen und Rückgeld.',
      },
      en: {
        name: 'Swiss Money: Banknotes, Coins & Change',
        short: 'Notes & Change',
        desc: 'Swiss banknotes (10–200 Fr.) & coins, Francs/Rappen conversions, and making change.',
      },
    },
  },
  {
    id: 'measures',
    color: '#10b981',
    defaultEnabled: true,
    group: 'core',
    copy: {
      de: {
        name: 'Grössen, Masse & Zeitspannen',
        short: 'Grössen & Zeit',
        desc: 'Längen (mm/cm/m/km), Gewichte (g/kg), Hohlmasse (dl/l) sowie Uhrzeit & Zeitspannen.',
      },
      en: {
        name: 'Measurements, Units & Elapsed Time',
        short: 'Units & Time',
        desc: 'Length (mm/cm/m/km), weight (g/kg), volume (dl/l), analog clocks & time durations.',
      },
    },
  },
  // Extra Lehrplan 21 topics (optional in Parent Settings)
  {
    id: 'geometry',
    color: '#06b6d4',
    defaultEnabled: false,
    group: 'extra',
    copy: {
      de: {
        name: 'Formen, Körper & Symmetrie (MA.2)',
        short: 'Formen & Körper',
        desc: 'Würfel, Quader, Pyramide, Zylinder (Ecken/Kanten/Flächen), Symmetrieachsen & Kopfgeometrie.',
      },
      en: {
        name: 'Shapes, 3D Solids & Symmetry (MA.2)',
        short: 'Shapes & Solids',
        desc: '3D solids (vertices/edges/faces), lines of symmetry, opposite dice faces & cube buildings.',
      },
    },
  },
  {
    id: 'patterns',
    color: '#f43f5e',
    defaultEnabled: false,
    group: 'extra',
    copy: {
      de: {
        name: 'Zahlenmauern & Zahlenfolgen (MA.1.B)',
        short: 'Mauern & Folgen',
        desc: 'Fehlende Steine in Zahlenmauern berechnen und Zahlengesetze in Folgen fortsetzen.',
      },
      en: {
        name: 'Number Pyramids & Sequences (MA.1.B)',
        short: 'Pyramids & Patterns',
        desc: 'Find missing bricks in Swiss number pyramids and continue number sequences.',
      },
    },
  },
  {
    id: 'worddata',
    color: '#6366f1',
    defaultEnabled: false,
    group: 'extra',
    copy: {
      de: {
        name: 'Sachaufgaben & Säulendiagramme (MA.3)',
        short: 'Sachrechnen & Daten',
        desc: 'Kurze Rechengeschichten aus dem Alltag lösen und Säulendiagramme auswerten.',
      },
      en: {
        name: 'Word Problems & Bar Charts (MA.3)',
        short: 'Stories & Charts',
        desc: 'Solve everyday math word problems and read/compare values from bar charts.',
      },
    },
  },
];

export function resolveG3Config(child: ChildProfile): G3ModuleConfig {
  const cfg = child.moduleSettings?.['math-g3'];
  if (cfg) {
    const validTopics = cfg.enabledTopics.filter((t) =>
      G3_TOPICS.some((def) => def.id === t)
    );
    const validTables = cfg.timesTables.filter((n): n is TimesTableNumber =>
      (ALL_TIMES_TABLES as readonly number[]).includes(n)
    );
    return {
      difficulty: cfg.difficulty,
      enabledTopics: validTopics.length > 0 ? validTopics : [...DEFAULT_G3_CORE_TOPICS],
      timesTables: validTables.length > 0 ? validTables : [...ALL_TIMES_TABLES],
      allowRemainders: Boolean(cfg.allowRemainders),
    };
  }
  return {
    difficulty: DEFAULT_G3_CONFIG.difficulty,
    enabledTopics: [...DEFAULT_G3_CONFIG.enabledTopics],
    timesTables: [...DEFAULT_G3_CONFIG.timesTables],
    allowRemainders: DEFAULT_G3_CONFIG.allowRemainders,
  };
}

function makeBaseMeta(id: string, diff: Difficulty) {
  return {
    id,
    moduleId: 'math-g3' as const,
    subject: 'math' as const,
    grade: 3 as const,
    difficulty: diff,
  };
}

function decomposeHZE(n: number) {
  const hundreds = Math.floor(n / 100);
  const tens = Math.floor((n % 100) / 10);
  const ones = n % 10;
  return { hundreds, tens, ones };
}

function generatePlaceValue(id: string, diff: Difficulty): Problem {
  const base = makeBaseMeta(id, diff);
  const roll = Math.random();

  // 1. Read Dienes H-Z-E blocks directly
  if (roll < 0.25) {
    const h = randInt(1, diff === 1 ? 5 : 9);
    const z = diff >= 2 && Math.random() < 0.3 ? 0 : randInt(1, diff === 1 ? 6 : 9);
    const e = diff >= 2 && Math.random() < 0.25 ? 0 : randInt(1, diff === 1 ? 6 : 9);
    const n = h * 100 + z * 10 + e;
    return {
      ...base,
      category: 'placevalue',
      inputType: 'number',
      maxDigits: 4,
      prompt: {
        de: 'Welche Zahl ist in der Stellenwerttafel dargestellt?',
        en: 'Which number is shown in the place-value chart?',
      },
      questionText: `Stellenwerttafel: ${h}H ${z}Z ${e}E`,
      correctAnswer: String(n),
      visual: {
        type: 'placeValue',
        hundreds: h,
        tens: z,
        ones: e,
        hideDigits: true,
        alwaysShow: true,
      },
    };
  }

  // 2. Compose H / Z / E (scrambled order on Level 3, e.g. 5 E + 7 H + 0 Z)
  if (roll < 0.48) {
    const h = randInt(1, 9);
    const z = diff >= 2 && Math.random() < 0.35 ? 0 : randInt(1, 9);
    const e = diff >= 2 && Math.random() < 0.25 ? 0 : randInt(1, 9);
    const n = h * 100 + z * 10 + e;

    let eqDe = `${h} H + ${z} Z + ${e} E = ?`;
    let eqEn = `${h} H + ${z} T + ${e} O = ?`;
    if (diff === 3) {
      const partsDe = [
        ...(e > 0 ? [`${e} E`] : []),
        `${h} H`,
        ...(z > 0 ? [`${z} Z`] : []),
      ];
      const partsEn = [
        ...(e > 0 ? [`${e} O`] : []),
        `${h} H`,
        ...(z > 0 ? [`${z} T`] : []),
      ];
      if (Math.random() < 0.5 && partsDe.length === 3) {
        [partsDe[1], partsDe[2]] = [partsDe[2], partsDe[1]];
        [partsEn[1], partsEn[2]] = [partsEn[2], partsEn[1]];
      }
      eqDe = `${partsDe.join(' + ')} = ?`;
      eqEn = `${partsEn.join(' + ')} = ?`;
    }

    return {
      ...base,
      category: 'placevalue',
      inputType: 'number',
      maxDigits: 4,
      prompt: {
        de: 'Setze die Stellenwerte zur Zahl zusammen!',
        en: 'Combine the place values into one number!',
      },
      displayEquation: { de: eqDe, en: eqEn },
      questionText: eqDe.replace(' = ?', ''),
      correctAnswer: String(n),
      visual: {
        type: 'placeValue',
        hundreds: h,
        tens: z,
        ones: e,
        alwaysShow: diff === 1,
      },
    };
  }

  // 3. Complement to 100 or 1'000
  if (roll < 0.72) {
    let target = 1000;
    let a: number;
    if (diff === 1) {
      if (Math.random() < 0.5) {
        target = 100;
        a = randInt(1, 9) * 10;
      } else {
        target = 1000;
        a = randInt(1, 9) * 100;
      }
    } else if (diff === 2) {
      target = 1000;
      a = randInt(11, 95) * 10;
    } else {
      target = 1000;
      a = randInt(115, 895);
    }
    const missing = target - a;
    const leftMissing = diff === 3 && Math.random() < 0.35;
    const eqDe = leftMissing
      ? `__ + ${a} = ${formatChNumber(target, 'de')}`
      : `${a} + __ = ${formatChNumber(target, 'de')}`;
    const eqEn = leftMissing
      ? `__ + ${a} = ${formatChNumber(target, 'en')}`
      : `${a} + __ = ${formatChNumber(target, 'en')}`;

    const nextTen = Math.ceil(a / 10) * 10;
    const nextHundred = Math.ceil(nextTen / 100) * 100;
    const jumps: { from: number; to: number; label: string }[] = [];
    if (nextTen > a && nextTen <= target) {
      jumps.push({ from: a, to: nextTen, label: `+${nextTen - a}` });
    }
    if (nextHundred > nextTen && nextHundred <= target) {
      jumps.push({ from: nextTen, to: nextHundred, label: `+${nextHundred - nextTen}` });
    }
    const lastStart = jumps.length > 0 ? jumps[jumps.length - 1].to : a;
    if (target > lastStart) {
      jumps.push({ from: lastStart, to: target, label: `+${target - lastStart}` });
    }

    return {
      ...base,
      category: 'placevalue',
      inputType: 'number',
      maxDigits: 4,
      prompt: {
        de: `Ergänze auf ${formatChNumber(target, 'de')}!`,
        en: `Complete to ${formatChNumber(target, 'en')}!`,
      },
      displayEquation: { de: eqDe, en: eqEn },
      questionText: eqDe,
      correctAnswer: String(missing),
      visual: {
        type: 'numberLine',
        min: 0,
        max: target,
        step: target === 100 ? 10 : 100,
        target: a,
        jumps,
        alwaysShow: false,
      },
    };
  }

  // 4. Number line reading OR Comparing up to 1'000
  if (Math.random() < 0.55) {
    let min = 0;
    let max = 1000;
    let step = 100;
    let targetVal: number;
    if (diff === 1) {
      targetVal = randInt(1, 9) * 100 + (Math.random() < 0.5 ? 50 : 0);
      if (targetVal >= 1000) targetVal = 950;
    } else if (diff === 2) {
      const baseHundred = randInt(1, 8) * 100;
      min = baseHundred;
      max = baseHundred + 100;
      step = 10;
      targetVal = baseHundred + randInt(1, 9) * 10 + (Math.random() < 0.4 ? 5 : 0);
    } else {
      const baseHundred = randInt(0, 7) * 100;
      min = baseHundred;
      max = baseHundred + 200;
      step = 20;
      targetVal = baseHundred + randInt(1, 19) * 10;
    }
    return {
      ...base,
      category: 'placevalue',
      inputType: 'number',
      maxDigits: 4,
      prompt: {
        de: 'Welche Zahl ist auf dem Zahlenstrahl markiert?',
        en: 'Which number is marked on the number line?',
      },
      questionText: `Zahlenstrahl (${min}–${max}): ${targetVal}`,
      correctAnswer: String(targetVal),
      visual: {
        type: 'numberLine',
        min,
        max,
        step,
        target: targetVal,
        hideTargetLabel: true,
        alwaysShow: true,
      },
    };
  }

  // Compare numbers / expressions up to 1'000
  let leftVal: number;
  let rightVal: number;
  let leftLabel: string;
  let rightLabel: string;

  if (diff === 1) {
    leftVal = randInt(100, 950);
    rightVal = Math.random() < 0.2 ? leftVal : randInt(100, 950);
    leftLabel = String(leftVal);
    rightLabel = String(rightVal);
  } else if (diff === 2) {
    // Digit swap trap (e.g. 708 vs 780, 463 vs 436)
    const h = randInt(1, 9);
    const d1 = randInt(0, 9);
    const d2 = randInt(0, 9);
    leftVal = h * 100 + d1 * 10 + d2;
    rightVal = Math.random() < 0.2 ? leftVal : h * 100 + d2 * 10 + d1;
    leftLabel = String(leftVal);
    rightLabel = String(rightVal);
  } else {
    const a = randInt(22, 75) * 10;
    const b = randInt(3, 18) * 10;
    leftVal = a + b;
    leftLabel = `${a} + ${b}`;
    const offset = pickRandom([-20, -10, 0, 10, 20]);
    rightVal = Math.max(100, Math.min(1000, leftVal + offset));
    rightLabel = String(rightVal);
  }
  const sign = leftVal < rightVal ? '<' : leftVal > rightVal ? '>' : '=';
  const { hundreds, tens, ones } = decomposeHZE(leftVal);

  return {
    ...base,
    category: 'placevalue',
    inputType: 'compare',
    prompt: {
      de: 'Vergleiche im Tausenderraum: Welches Zeichen passt?',
      en: 'Compare up to 1,000: Which sign fits?',
    },
    displayEquation: `${leftLabel} [ ? ] ${rightLabel}`,
    questionText: `${leftLabel} [ ? ] ${rightLabel}`,
    correctAnswer: sign,
    leftLabel,
    rightLabel,
    visual: {
      type: 'strategySteps',
      title: { de: 'Stellenwert-Vergleich', en: 'Place-value check' },
      steps: [
        {
          de: `Links: ${leftLabel} = ${leftVal} (${hundreds} H, ${tens} Z, ${ones} E)`,
          en: `Left: ${leftLabel} = ${leftVal} (${hundreds} H, ${tens} T, ${ones} O)`,
        },
        {
          de: `Rechts: ${rightLabel} = ${rightVal}`,
          en: `Right: ${rightLabel} = ${rightVal}`,
        },
      ],
      alwaysShow: false,
    },
  };
}

function generateAddSub1000(id: string, diff: Difficulty): Problem {
  const base = makeBaseMeta(id, diff);
  const roll = Math.random();

  // 20%: Doubling & Halving up to 1'000
  if (roll < 0.22) {
    const isDouble = Math.random() < 0.5;
    if (isDouble) {
      const n =
        diff === 1
          ? pickRandom([100, 150, 200, 250, 300, 400, 450])
          : diff === 2
            ? randInt(11, 48) * 10
            : randInt(115, 485);
      const ans = n * 2;
      const { hundreds, tens, ones } = decomposeHZE(n);
      return {
        ...base,
        category: 'addsub1000',
        inputType: 'number',
        maxDigits: 4,
        prompt: {
          de: 'Verdopple die Zahl!',
          en: 'Double the number!',
        },
        displayEquation: {
          de: `2 · ${n} = ?`,
          en: `2 · ${n} = ?`,
        },
        questionText: `Verdoppeln: ${n}`,
        correctAnswer: String(ans),
        visual: {
          type: 'strategySteps',
          title: { de: 'Schrittweise verdoppeln', en: 'Double step by step' },
          steps: [
            {
              de: `${hundreds * 100} · 2 = ${hundreds * 200}`,
              en: `${hundreds * 100} · 2 = ${hundreds * 200}`,
            },
            ...(tens > 0
              ? [{ de: `${tens * 10} · 2 = ${tens * 20}`, en: `${tens * 10} · 2 = ${tens * 20}` }]
              : []),
            ...(ones > 0
              ? [{ de: `${ones} · 2 = ${ones * 2}`, en: `${ones} · 2 = ${ones * 2}` }]
              : []),
          ],
          alwaysShow: false,
        },
      };
    }

    const half =
      diff === 1
        ? pickRandom([100, 150, 200, 250, 300, 400, 500])
        : diff === 2
          ? randInt(12, 49) * 10
          : randInt(115, 490);
    const full = half * 2;
    const { hundreds, tens, ones } = decomposeHZE(full);
    return {
      ...base,
      category: 'addsub1000',
      inputType: 'number',
      maxDigits: 4,
      prompt: {
        de: 'Halbiere die Zahl!',
        en: 'Halve the number!',
      },
      displayEquation: {
        de: `½ von ${formatChNumber(full, 'de')} = ?`,
        en: `½ of ${formatChNumber(full, 'en')} = ?`,
      },
      questionText: `Halbieren: ${full}`,
      correctAnswer: String(half),
      visual: {
        type: 'strategySteps',
        title: { de: 'Stellenweise halbieren', en: 'Halve by place value' },
        steps: [
          {
            de: `½ von ${hundreds * 100} = ${(hundreds * 100) / 2}`,
            en: `½ of ${hundreds * 100} = ${(hundreds * 100) / 2}`,
          },
          ...(tens > 0
            ? [
                {
                  de: `½ von ${tens * 10} = ${(tens * 10) / 2}`,
                  en: `½ of ${tens * 10} = ${(tens * 10) / 2}`,
                },
              ]
            : []),
          ...(ones > 0
            ? [{ de: `½ von ${ones} = ${ones / 2}`, en: `½ of ${ones} = ${ones / 2}` }]
            : []),
        ],
        alwaysShow: false,
      },
    };
  }

  const isPlus = Math.random() < 0.52;
  if (isPlus) {
    let a: number;
    let b: number;
    if (diff === 1) {
      // No hundred-crossing
      const hA = randInt(1, 6);
      const tA = randInt(1, 5);
      const hB = randInt(0, 8 - hA);
      const tB = randInt(1, 9 - tA);
      a = hA * 100 + tA * 10;
      b = hB * 100 + tB * 10;
    } else if (diff === 2) {
      // Tens crossing hundreds (e.g. 380 + 50, 460 + 270)
      const hA = randInt(1, 6);
      const tA = randInt(4, 9);
      const hB = Math.random() < 0.4 ? 0 : randInt(1, 8 - hA);
      const tB = randInt(10 - tA + 1, 9);
      a = hA * 100 + tA * 10;
      b = hB * 100 + tB * 10;
    } else {
      a = randInt(135, 645);
      b = randInt(75, Math.min(350, 995 - a));
    }

    const ans = a + b;
    const isMissing = diff === 3 && Math.random() < 0.35;
    const { hundreds: bH, tens: bT, ones: bO } = decomposeHZE(b);
    const s1 = a + bH * 100;
    const s2 = s1 + bT * 10;
    const steps: LocalizedString[] = [];
    if (bH > 0) steps.push({ de: `${a} + ${bH * 100} = ${s1}`, en: `${a} + ${bH * 100} = ${s1}` });
    if (bT > 0) steps.push({ de: `${s1} + ${bT * 10} = ${s2}`, en: `${s1} + ${bT * 10} = ${s2}` });
    if (bO > 0) steps.push({ de: `${s2} + ${bO} = ${ans}`, en: `${s2} + ${bO} = ${ans}` });

    if (isMissing) {
      const eq = `${a} + __ = ${ans}`;
      return {
        ...base,
        category: 'addsub1000',
        inputType: 'number',
        maxDigits: 4,
        prompt: {
          de: 'Welche Zahl fehlt in der Rechnung?',
          en: 'Which number is missing in the equation?',
        },
        displayEquation: eq,
        questionText: eq,
        correctAnswer: String(b),
        visual: {
          type: 'strategySteps',
          title: { de: 'Umkehrrechnung', en: 'Inverse operation' },
          steps: [
            {
              de: `Rechne die Differenz: ${ans} − ${a}`,
              en: `Subtract to find the missing part: ${ans} − ${a}`,
            },
          ],
          alwaysShow: false,
        },
      };
    }

    return {
      ...base,
      category: 'addsub1000',
      inputType: 'number',
      maxDigits: 4,
      prompt: {
        de: 'Rechne schrittweise im Kopf!',
        en: 'Solve step by step!',
      },
      displayEquation: `${a} + ${b} = ?`,
      questionText: `${a} + ${b}`,
      correctAnswer: String(ans),
      visual: {
        type: 'strategySteps',
        title: { de: 'Rechenweg (H → Z → E)', en: 'Step-by-step (H → T → O)' },
        steps,
        alwaysShow: false,
      },
    };
  }

  // Subtraction up to 1'000
  let a: number;
  let b: number;
  if (diff === 1) {
    const hA = randInt(2, 9);
    const tA = randInt(3, 9);
    const hB = randInt(0, hA - 1);
    const tB = randInt(1, tA - 1);
    a = hA * 100 + tA * 10;
    b = hB * 100 + tB * 10;
  } else if (diff === 2) {
    const hA = randInt(2, 9);
    const tA = randInt(1, 6);
    const hB = Math.random() < 0.45 ? 0 : randInt(1, hA - 2 > 0 ? hA - 2 : 1);
    const tB = randInt(tA + 1, 9);
    a = hA * 100 + tA * 10;
    b = hB * 100 + tB * 10;
  } else {
    a = randInt(320, 960);
    b = randInt(85, a - 75);
  }

  const ans = a - b;
  const isMissing = diff === 3 && Math.random() < 0.35;
  const { hundreds: bH, tens: bT, ones: bO } = decomposeHZE(b);
  const s1 = a - bH * 100;
  const s2 = s1 - bT * 10;
  const steps: LocalizedString[] = [];
  if (bH > 0) steps.push({ de: `${a} − ${bH * 100} = ${s1}`, en: `${a} − ${bH * 100} = ${s1}` });
  if (bT > 0) steps.push({ de: `${s1} − ${bT * 10} = ${s2}`, en: `${s1} − ${bT * 10} = ${s2}` });
  if (bO > 0) steps.push({ de: `${s2} − ${bO} = ${ans}`, en: `${s2} − ${bO} = ${ans}` });

  if (isMissing) {
    const eq = `${a} − __ = ${ans}`;
    return {
      ...base,
      category: 'addsub1000',
      inputType: 'number',
      maxDigits: 4,
      prompt: {
        de: 'Welche Zahl wurde abgezogen?',
        en: 'Which number was subtracted?',
      },
      displayEquation: eq,
      questionText: eq,
      correctAnswer: String(b),
      visual: {
        type: 'strategySteps',
        title: { de: 'Tipp: Unterschied suchen', en: 'Hint: Find the difference' },
        steps: [
          {
            de: `Rechne: ${a} − ${ans}`,
            en: `Compute: ${a} − ${ans}`,
          },
        ],
        alwaysShow: false,
      },
    };
  }

  return {
    ...base,
    category: 'addsub1000',
    inputType: 'number',
    maxDigits: 4,
    prompt: {
      de: 'Rechne Minus im Tausenderraum!',
      en: 'Subtract within 1,000!',
    },
    displayEquation: `${a} − ${b} = ?`,
    questionText: `${a} − ${b}`,
    correctAnswer: String(ans),
    visual: {
      type: 'strategySteps',
      title: { de: 'Rechenweg (H → Z → E)', en: 'Step-by-step (H → T → O)' },
      steps,
      alwaysShow: false,
    },
  };
}

function pickTableRow(timesTables: TimesTableNumber[], diff: Difficulty): TimesTableNumber {
  const pool = timesTables.length > 0 ? timesTables : [...ALL_TIMES_TABLES];
  // If all 9 rows are enabled on Level 1, lean 70% toward LP21 Kernaufgaben (2, 5, 10)
  if (diff === 1 && pool.length === ALL_TIMES_TABLES.length && Math.random() < 0.7) {
    return pickRandom([2, 5, 10] as const);
  }
  return pickRandom(pool);
}

function generateMultiply(id: string, diff: Difficulty, timesTables: TimesTableNumber[]): Problem {
  const base = makeBaseMeta(id, diff);
  const row = pickTableRow(timesTables, diff);

  // Level 3: 40% Zehnereinmaleins (e.g. 6 · 70 = 420 or 40 · 8 = 320)
  if (diff === 3 && Math.random() < 0.4) {
    const other = randInt(2, 10);
    const scaleFirst = Math.random() < 0.5;
    const a = scaleFirst ? other * 10 : other;
    const b = scaleFirst ? row : row * 10;
    const ans = a * b;
    const baseProd = other * row;
    return {
      ...base,
      category: 'multiply',
      inputType: 'number',
      maxDigits: 4,
      prompt: {
        de: 'Zehnereinmaleins: Nutze die kleine 1×1-Aufgabe!',
        en: 'Tens multiplication: Use the basic times-table fact!',
      },
      displayEquation: `${a} · ${b} = ?`,
      questionText: `${a} · ${b}`,
      correctAnswer: String(ans),
      visual: {
        type: 'strategySteps',
        title: { de: 'Verwandte 1×1-Aufgabe', en: 'Related times-table fact' },
        steps: [
          {
            de: `Kleine Aufgabe: ${other} · ${row} = ${baseProd}`,
            en: `Basic fact: ${other} · ${row} = ${baseProd}`,
          },
          {
            de: `Mal 10: ${baseProd} · 10 = ${ans}`,
            en: `Times 10: ${baseProd} · 10 = ${ans}`,
          },
        ],
        alwaysShow: false,
      },
    };
  }

  const factor = diff === 1 ? randInt(1, 10) : randInt(2, 10);
  const swap = Math.random() < 0.5;
  const a = swap ? factor : row;
  const b = swap ? row : factor;
  const ans = a * b;

  // Level 3: Missing factor equation (e.g. 7 · __ = 56)
  if (diff === 3 && Math.random() < 0.5) {
    const leftMissing = Math.random() < 0.4;
    const eq = leftMissing ? `__ · ${b} = ${ans}` : `${a} · __ = ${ans}`;
    const missing = leftMissing ? a : b;
    return {
      ...base,
      category: 'multiply',
      inputType: 'number',
      maxDigits: 3,
      prompt: {
        de: 'Welcher Faktor fehlt?',
        en: 'Which factor is missing?',
      },
      displayEquation: eq,
      questionText: eq,
      correctAnswer: String(missing),
      visual: {
        type: 'hundredArray',
        rows: a,
        cols: b,
        alwaysShow: false,
      },
    };
  }

  return {
    ...base,
    category: 'multiply',
    inputType: 'number',
    maxDigits: 3,
    prompt: {
      de: `Einmaleins (${row}er-Reihe): Rechne aus!`,
      en: `Times table (${row}s): Solve!`,
    },
    displayEquation: `${a} · ${b} = ?`,
    questionText: `${a} · ${b}`,
    correctAnswer: String(ans),
    visual: {
      type: 'hundredArray',
      rows: a,
      cols: b,
      alwaysShow: diff === 1,
    },
  };
}

function generateDivide(
  id: string,
  diff: Difficulty,
  timesTables: TimesTableNumber[],
  allowRemainders: boolean
): Problem {
  const base = makeBaseMeta(id, diff);
  const divisor = pickTableRow(timesTables, diff);

  // Level 3: 25% Tens division (e.g. 420 : 7 = 60)
  if (diff === 3 && Math.random() < 0.28) {
    const qBase = randInt(2, 9);
    const dividend = qBase * divisor * 10;
    const ans = qBase * 10;
    return {
      ...base,
      category: 'divide',
      inputType: 'number',
      maxDigits: 3,
      prompt: {
        de: 'Grosse Geteiltaufgabe: Nutze das kleine 1×1!',
        en: 'Tens division: Use the basic 1×1 fact!',
      },
      displayEquation: `${dividend} : ${divisor} = ?`,
      questionText: `${dividend} : ${divisor}`,
      correctAnswer: String(ans),
      visual: {
        type: 'strategySteps',
        title: { de: 'Umkehraufgabe', en: 'Inverse times-table fact' },
        steps: [
          {
            de: `${qBase * divisor} : ${divisor} = ${qBase} (weil ${qBase} · ${divisor} = ${qBase * divisor})`,
            en: `${qBase * divisor} : ${divisor} = ${qBase} (since ${qBase} · ${divisor} = ${qBase * divisor})`,
          },
          {
            de: `Also ist ${dividend} : ${divisor} = ${ans}`,
            en: `Therefore ${dividend} : ${divisor} = ${ans}`,
          },
        ],
        alwaysShow: false,
      },
    };
  }

  const useRemainder =
    diff === 3 ? Math.random() < 0.55 : diff === 2 && allowRemainders ? Math.random() < 0.45 : false;

  if (useRemainder) {
    const quotient = randInt(1, 9);
    const remainder = randInt(1, divisor - 1);
    const dividend = quotient * divisor + remainder;

    return {
      ...base,
      category: 'divide',
      inputType: 'quotientRemainder',
      maxDigits: 2,
      prompt: {
        de: 'Teilen mit Rest: Gib Ergebnis und Rest ein!',
        en: 'Division with remainder: Enter quotient and remainder!',
      },
      displayEquation: `${dividend} : ${divisor} = ?`,
      questionText: `${dividend} : ${divisor}`,
      correctAnswer: `${quotient} Rest ${remainder}`,
      expectedAnswerDisplay: {
        de: `${quotient} Rest ${remainder}`,
        en: `${quotient} R ${remainder}`,
      },
      expectedQuotient: quotient,
      expectedRemainder: remainder,
      visual:
        dividend <= 100
          ? {
              type: 'hundredArray',
              rows: quotient,
              cols: divisor,
              remainder,
              alwaysShow: false,
            }
          : {
              type: 'strategySteps',
              title: { de: 'Nächstkleinere 1×1-Zahl', en: 'Closest multiple below' },
              steps: [
                {
                  de: `${quotient} · ${divisor} = ${quotient * divisor}`,
                  en: `${quotient} · ${divisor} = ${quotient * divisor}`,
                },
                {
                  de: `Rest: ${dividend} − ${quotient * divisor} = ${remainder}`,
                  en: `Remainder: ${dividend} − ${quotient * divisor} = ${remainder}`,
                },
              ],
              alwaysShow: false,
            },
    };
  }

  // Exact division
  const quotient = diff === 1 ? randInt(1, 10) : randInt(2, 10);
  const dividend = quotient * divisor;

  if (diff === 3 && Math.random() < 0.4) {
    const eq = `${dividend} : __ = ${quotient}`;
    return {
      ...base,
      category: 'divide',
      inputType: 'number',
      maxDigits: 3,
      prompt: {
        de: 'Durch welche Zahl wurde geteilt?',
        en: 'Which divisor is missing?',
      },
      displayEquation: eq,
      questionText: eq,
      correctAnswer: String(divisor),
      visual: {
        type: 'hundredArray',
        rows: quotient,
        cols: divisor,
        alwaysShow: false,
      },
    };
  }

  return {
    ...base,
    category: 'divide',
    inputType: 'number',
    maxDigits: 3,
    prompt: {
      de: 'Teile gerecht (Umkehraufgabe zum 1×1)!',
      en: 'Divide evenly (inverse of times tables)!',
    },
    displayEquation: `${dividend} : ${divisor} = ?`,
    questionText: `${dividend} : ${divisor}`,
    correctAnswer: String(quotient),
    visual: {
      type: 'hundredArray',
      rows: quotient,
      cols: divisor,
      alwaysShow: diff === 1,
    },
  };
}

function generateMoney1000(id: string, diff: Difficulty): Problem {
  const base = makeBaseMeta(id, diff);
  const roll = Math.random();

  // 1. Making change (Rückgeld) on Level 2 & 3
  if (diff >= 2 && roll < 0.42) {
    if (diff === 3 && Math.random() < 0.45) {
      // Rappen change from 5 Fr. or 10 Fr.
      const paidFr = pickRandom([5, 10] as const);
      const priceFr = randInt(1, paidFr - 2);
      const priceRp = pickRandom([10, 20, 30, 40, 50, 60, 70, 80, 90]);
      const changeRp = paidFr * 100 - (priceFr * 100 + priceRp);
      return {
        ...base,
        category: 'money1000',
        inputType: 'number',
        maxDigits: 4,
        unitSuffix: 'Rp.',
        prompt: {
          de: 'Wie viel Rückgeld gibt es (in Rappen)?',
          en: 'How much change do you get back (in Rappen)?',
        },
        questionText: `Rückgeld: ${paidFr} Fr. − ${priceFr} Fr. ${priceRp} Rp.`,
        correctAnswer: String(changeRp),
        visual: {
          type: 'swissMoneyMixed',
          items: [{ value: paidFr, unit: 'Fr.', kind: paidFr >= 10 ? 'note' : 'coin' }],
          priceTag: {
            de: `Preis: ${priceFr} Fr. ${priceRp} Rp. (1 Fr. = 100 Rp.)`,
            en: `Price: ${priceFr} Fr. ${priceRp} Rp. (1 Fr. = 100 Rp.)`,
          },
          alwaysShow: true,
        },
      };
    }

    const note = diff === 2 ? pickRandom([20, 50, 100] as const) : pickRandom([50, 100, 200] as const);
    const price = randInt(Math.max(4, Math.floor(note * 0.25)), note - 3);
    const change = note - price;
    return {
      ...base,
      category: 'money1000',
      inputType: 'number',
      maxDigits: 4,
      unitSuffix: 'Fr.',
      prompt: {
        de: 'Wie viel Rückgeld bekommst du zurück?',
        en: 'How much change do you receive?',
      },
      questionText: `Rückgeld: ${note} Fr. − ${price} Fr.`,
      correctAnswer: String(change),
      visual: {
        type: 'swissMoneyMixed',
        items: [{ value: note, unit: 'Fr.', kind: 'note' }],
        priceTag: {
          de: `Preis: ${price} Fr. • Bezahlt mit:`,
          en: `Price: ${price} Fr. • Paid with:`,
        },
        alwaysShow: true,
      },
    };
  }

  // 2. Francs <-> Rappen conversion on Level 2 & 3
  if (diff >= 2 && roll < 0.68) {
    const toRappen = Math.random() < 0.6;
    const fr = randInt(1, 9);
    const rp = toRappen ? pickRandom([5, 10, 20, 25, 45, 50, 75, 80, 95]) : 0;
    if (toRappen) {
      const totalRp = fr * 100 + rp;
      return {
        ...base,
        category: 'money1000',
        inputType: 'number',
        maxDigits: 4,
        unitSuffix: 'Rp.',
        prompt: {
          de: 'Rechne in Rappen (Rp.) um!',
          en: 'Convert into Rappen (Rp.)!',
        },
        displayEquation: `${fr} Fr. ${rp} Rp. = ?`,
        questionText: `${fr} Fr. ${rp} Rp. in Rp.`,
        correctAnswer: String(totalRp),
        visual: {
          type: 'strategySteps',
          title: { de: 'Umrechnung Franken → Rappen', en: 'Francs → Rappen' },
          steps: [
            { de: '1 Fr. = 100 Rp.', en: '1 Fr. = 100 Rp.' },
            {
              de: `${fr} Fr. = ${fr * 100} Rp., plus ${rp} Rp.`,
              en: `${fr} Fr. = ${fr * 100} Rp., plus ${rp} Rp.`,
            },
          ],
          alwaysShow: false,
        },
      };
    }

    const totalRp = fr * 100;
    return {
      ...base,
      category: 'money1000',
      inputType: 'number',
      maxDigits: 3,
      unitSuffix: 'Fr.',
      prompt: {
        de: 'Wie viele Franken (Fr.) sind das?',
        en: 'How many Swiss Francs (Fr.) is this?',
      },
      displayEquation: `${totalRp} Rp. = ?`,
      questionText: `${totalRp} Rp. in Fr.`,
      correctAnswer: String(fr),
      visual: {
        type: 'strategySteps',
        title: { de: 'Umrechnung Rappen → Franken', en: 'Rappen → Francs' },
        steps: [{ de: '100 Rp. = 1 Fr.', en: '100 Rp. = 1 Fr.' }],
        alwaysShow: false,
      },
    };
  }

  // 3. Counting Swiss banknotes + coins
  const notePool = diff === 1 ? [50, 20, 10] : [200, 100, 50, 20, 10];
  const coinPool = [5, 2, 1];
  const maxTotal = diff === 1 ? 100 : 950;
  const items: { value: number; unit: 'Fr.' | 'Rp.'; kind: 'note' | 'coin' }[] = [];
  let total = 0;

  const noteCount = randInt(2, diff === 1 ? 3 : 4);
  for (let i = 0; i < noteCount; i++) {
    const n = pickRandom(notePool);
    if (total + n <= maxTotal) {
      items.push({ value: n, unit: 'Fr.', kind: 'note' });
      total += n;
    }
  }
  const coinCount = randInt(1, 3);
  for (let i = 0; i < coinCount; i++) {
    const c = pickRandom(coinPool);
    if (total + c <= maxTotal) {
      items.push({ value: c, unit: 'Fr.', kind: 'coin' });
      total += c;
    }
  }
  if (items.length === 0) {
    items.push({ value: 20, unit: 'Fr.', kind: 'note' }, { value: 5, unit: 'Fr.', kind: 'coin' });
    total = 25;
  }
  items.sort((a, b) => b.value - a.value);

  return {
    ...base,
    category: 'money1000',
    inputType: 'number',
    maxDigits: 4,
    unitSuffix: 'Fr.',
    prompt: {
      de: 'Zähle die Schweizer Noten und Münzen zusammen!',
      en: 'Add up the Swiss banknotes and coins!',
    },
    questionText: `Geld: ${items.map((i) => `${i.value} Fr.`).join(' + ')}`,
    correctAnswer: String(total),
    visual: {
      type: 'swissMoneyMixed',
      items,
      alwaysShow: true,
    },
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function generateMeasures(id: string, diff: Difficulty): Problem {
  const base = makeBaseMeta(id, diff);
  const roll = Math.random();

  // 1. Clocks & Elapsed Time (Zeitspannen) — 38%
  if (roll < 0.38) {
    if (diff === 1) {
      const hour = randInt(1, 11);
      const mins = pickRandom([0, 15, 30, 45, 10, 20, 25, 35, 40, 50]);
      const correct = `${pad2(hour)}:${pad2(mins)}`;
      const distractors = new Set<string>([correct]);
      const candidateShifts = [
        [hour, (mins + 15) % 60],
        [hour, (60 - mins) % 60],
        [(hour % 12) + 1, mins],
        [Math.max(1, Math.round(mins / 5) || 12), (hour * 5) % 60],
      ];
      for (const [h, m] of candidateShifts) {
        if (distractors.size < 4) {
          distractors.add(`${pad2(h)}:${pad2(m)}`);
        }
      }
      while (distractors.size < 4) {
        distractors.add(`${pad2(randInt(1, 12))}:${pad2(randInt(0, 11) * 5)}`);
      }
      const choices: ChoiceOption[] = Array.from(distractors)
        .sort()
        .map((val) => ({
          value: val,
          label: { de: `${val} Uhr`, en: val },
        }));

      return {
        ...base,
        category: 'measures',
        inputType: 'choice',
        prompt: {
          de: 'Welche Uhrzeit zeigt diese Uhr?',
          en: 'What time does this clock show?',
        },
        questionText: `Uhrzeit ablesen: ${correct}`,
        correctAnswer: correct,
        choices,
        visual: {
          type: 'analogClock',
          hours: hour,
          minutes: mins,
          alwaysShow: true,
        },
      };
    }

    // Level 2 & 3: Elapsed time in minutes between two clocks
    const startH = randInt(8, 16);
    const startM = pickRandom([5, 10, 15, 20, 25, 30, 35, 40, 45, 50]);
    const durationMin =
      diff === 2 ? randInt(3, 11) * 5 : randInt(13, 25) * 5;
    const totalEndMin = startH * 60 + startM + durationMin;
    const endH = Math.floor(totalEndMin / 60);
    const endM = totalEndMin % 60;
    const startStr = `${pad2(startH)}:${pad2(startM)}`;
    const endStr = `${pad2(endH)}:${pad2(endM)}`;

    return {
      ...base,
      category: 'measures',
      inputType: 'number',
      maxDigits: 3,
      unitSuffix: 'min',
      prompt: {
        de: 'Wie viele Minuten vergehen von der Startzeit bis zur Endzeit?',
        en: 'How many minutes pass from the start time to the end time?',
      },
      displayEquation: {
        de: `${startStr} Uhr → ${endStr} Uhr = ?`,
        en: `${startStr} → ${endStr} = ?`,
      },
      questionText: `Zeitspanne: ${startStr} bis ${endStr}`,
      correctAnswer: String(durationMin),
      visual: {
        type: 'analogClock',
        hours: startH,
        minutes: startM,
        endHours: endH,
        endMinutes: endM,
        caption:
          startH === endH
            ? {
                de: `Tipp: Gleiche Stunde – rechne ${endM} − ${startM} min!`,
                en: `Hint: Same hour – calculate ${endM} − ${startM} min!`,
              }
            : {
                de: `Tipp: Zuerst bis zur vollen Stunde (${60 - startM} min), dann weiter!`,
                en: `Hint: First jump to the next full hour (${60 - startM} min), then add the rest!`,
              },
        alwaysShow: true,
      },
    };
  }

  // 2. Level 3 Unit comparison trap (e.g. 1 kg 80 g [ ? ] 1'800 g, 1 h 20 min [ ? ] 85 min)
  if (diff === 3 && roll < 0.58) {
    const kind = pickRandom(['weight', 'length', 'time', 'volume'] as const);
    let leftVal: number;
    let rightVal: number;
    let leftLabel: string;
    let rightLabel: string;
    let unit: string;
    let ruleText: LocalizedString;

    if (kind === 'weight') {
      const kg = randInt(1, 3);
      const g = pickRandom([50, 80, 200, 250, 500, 750]);
      leftVal = kg * 1000 + g;
      leftLabel = `${kg} kg ${g} g`;
      rightVal = pickRandom([kg * 1000 + g, kg * 1000 + g * 10, kg * 1000 + g + 100]);
      if (rightVal > 5000) rightVal = leftVal - 50;
      rightLabel = `${formatChNumber(rightVal, 'de')} g`;
      unit = 'g';
      ruleText = { de: "1 kg = 1'000 g", en: '1 kg = 1,000 g' };
    } else if (kind === 'length') {
      const m = randInt(1, 5);
      const cm = pickRandom([5, 8, 25, 40, 60]);
      leftVal = m * 100 + cm;
      leftLabel = `${m} m ${cm} cm`;
      rightVal = pickRandom([leftVal, m * 100 + cm * 10, leftVal + 15]);
      if (rightVal > 999) rightVal = leftVal - 10;
      rightLabel = `${rightVal} cm`;
      unit = 'cm';
      ruleText = { de: '1 m = 100 cm', en: '1 m = 100 cm' };
    } else if (kind === 'volume') {
      const l = randInt(1, 4);
      const dl = randInt(1, 9);
      leftVal = l * 10 + dl;
      leftLabel = `${l} l ${dl} dl`;
      rightVal = leftVal + pickRandom([-2, 0, 2, 5]);
      rightLabel = `${rightVal} dl`;
      unit = 'dl';
      ruleText = { de: '1 l = 10 dl', en: '1 l = 10 dl' };
    } else {
      const h = randInt(1, 2);
      const m = pickRandom([10, 15, 20, 25, 30, 45]);
      leftVal = h * 60 + m;
      leftLabel = `${h} h ${m} min`;
      rightVal = pickRandom([leftVal, h * 100 + m, leftVal + 10, leftVal - 10]);
      rightLabel = `${rightVal} min`;
      unit = 'min';
      ruleText = { de: '1 h = 60 min', en: '1 h = 60 min' };
    }

    const sign = leftVal < rightVal ? '<' : leftVal > rightVal ? '>' : '=';
    return {
      ...base,
      category: 'measures',
      inputType: 'compare',
      prompt: {
        de: 'Vergleiche die beiden Grössen!',
        en: 'Compare the two measurements!',
      },
      displayEquation: `${leftLabel} [ ? ] ${rightLabel}`,
      questionText: `${leftLabel} [ ? ] ${rightLabel}`,
      correctAnswer: sign,
      leftLabel,
      rightLabel,
      visual: {
        type: 'strategySteps',
        title: { de: 'Masseinheit umrechnen', en: 'Unit conversion' },
        steps: [
          ruleText,
          {
            de: `Links umgerechnet: ${formatChNumber(leftVal, 'de')} ${unit}`,
            en: `Left side converted: ${formatChNumber(leftVal, 'en')} ${unit}`,
          },
        ],
        alwaysShow: false,
      },
    };
  }

  // 3. Direct Unit Conversions & Complementing to 1 m / 1 km / 1 kg / 1 l
  type ConversionTemplate = {
    eq: string;
    ans: number;
    unit: string;
    rule: LocalizedString;
    step: LocalizedString;
  };

  const templates: ConversionTemplate[] = [];
  if (diff === 1) {
    const m = randInt(1, 9);
    const cm = randInt(1, 9);
    const l = randInt(1, 9);
    const kg = randInt(1, 5);
    templates.push(
      {
        eq: `${m} m = ?`,
        ans: m * 100,
        unit: 'cm',
        rule: { de: '1 m = 100 cm', en: '1 m = 100 cm' },
        step: { de: `${m} · 100 cm = ${m * 100} cm`, en: `${m} · 100 cm = ${m * 100} cm` },
      },
      {
        eq: `${cm} cm = ?`,
        ans: cm * 10,
        unit: 'mm',
        rule: { de: '1 cm = 10 mm', en: '1 cm = 10 mm' },
        step: { de: `${cm} · 10 mm = ${cm * 10} mm`, en: `${cm} · 10 mm = ${cm * 10} mm` },
      },
      {
        eq: `${l} l = ?`,
        ans: l * 10,
        unit: 'dl',
        rule: { de: '1 Liter (l) = 10 Deziliter (dl)', en: '1 liter (l) = 10 deciliters (dl)' },
        step: { de: `${l} · 10 dl = ${l * 10} dl`, en: `${l} · 10 dl = ${l * 10} dl` },
      },
      {
        eq: `${kg} kg = ?`,
        ans: kg * 1000,
        unit: 'g',
        rule: { de: "1 kg = 1'000 g", en: '1 kg = 1,000 g' },
        step: { de: `${kg} · 1'000 g = ${kg * 1000} g`, en: `${kg} · 1,000 g = ${kg * 1000} g` },
      }
    );
  } else {
    const m = randInt(1, 8);
    const cmPart = pickRandom([5, 15, 25, 40, 65, 80]);
    const km = randInt(1, 4);
    const mPart = pickRandom([50, 120, 250, 400, 750]);
    const kg = randInt(1, 4);
    const gPart = pickRandom([50, 200, 350, 500, 750]);
    const l = randInt(1, 6);
    const dlPart = randInt(1, 9);
    const subG = pickRandom([150, 250, 350, 400, 650, 750]);
    const subCm = randInt(15, 85);

    templates.push(
      {
        eq: `${m} m ${cmPart} cm = ?`,
        ans: m * 100 + cmPart,
        unit: 'cm',
        rule: { de: '1 m = 100 cm', en: '1 m = 100 cm' },
        step: {
          de: `${m * 100} cm + ${cmPart} cm = ${m * 100 + cmPart} cm`,
          en: `${m * 100} cm + ${cmPart} cm = ${m * 100 + cmPart} cm`,
        },
      },
      {
        eq: `${km} km ${mPart} m = ?`,
        ans: km * 1000 + mPart,
        unit: 'm',
        rule: { de: "1 km = 1'000 m", en: '1 km = 1,000 m' },
        step: {
          de: `${km * 1000} m + ${mPart} m = ${km * 1000 + mPart} m`,
          en: `${km * 1000} m + ${mPart} m = ${km * 1000 + mPart} m`,
        },
      },
      {
        eq: `${kg} kg ${gPart} g = ?`,
        ans: kg * 1000 + gPart,
        unit: 'g',
        rule: { de: "1 kg = 1'000 g", en: '1 kg = 1,000 g' },
        step: {
          de: `${kg * 1000} g + ${gPart} g = ${kg * 1000 + gPart} g`,
          en: `${kg * 1000} g + ${gPart} g = ${kg * 1000 + gPart} g`,
        },
      },
      {
        eq: `${l} l ${dlPart} dl = ?`,
        ans: l * 10 + dlPart,
        unit: 'dl',
        rule: { de: '1 l = 10 dl', en: '1 l = 10 dl' },
        step: {
          de: `${l * 10} dl + ${dlPart} dl = ${l * 10 + dlPart} dl`,
          en: `${l * 10} dl + ${dlPart} dl = ${l * 10 + dlPart} dl`,
        },
      },
      {
        eq: `1 kg − ${subG} g = ?`,
        ans: 1000 - subG,
        unit: 'g',
        rule: { de: "1 kg = 1'000 g", en: '1 kg = 1,000 g' },
        step: {
          de: `1'000 g − ${subG} g = ${1000 - subG} g`,
          en: `1,000 g − ${subG} g = ${1000 - subG} g`,
        },
      },
      {
        eq: `1 m − ${subCm} cm = ?`,
        ans: 100 - subCm,
        unit: 'cm',
        rule: { de: '1 m = 100 cm', en: '1 m = 100 cm' },
        step: {
          de: `100 cm − ${subCm} cm = ${100 - subCm} cm`,
          en: `100 cm − ${subCm} cm = ${100 - subCm} cm`,
        },
      }
    );
  }

  const chosen = pickRandom(templates);
  return {
    ...base,
    category: 'measures',
    inputType: 'number',
    maxDigits: 5,
    unitSuffix: chosen.unit,
    prompt: {
      de: `Rechne in ${chosen.unit} um!`,
      en: `Convert into ${chosen.unit}!`,
    },
    displayEquation: chosen.eq,
    questionText: `${chosen.eq} ${chosen.unit}`,
    correctAnswer: String(chosen.ans),
    visual: {
      type: 'strategySteps',
      title: { de: 'Merkregel Grössen', en: 'Unit conversion rule' },
      steps: [chosen.rule, chosen.step],
      alwaysShow: false,
    },
  };
}

const SOLID_DEFS: Record<
  SolidKind,
  {
    label: LocalizedString;
    articleDe: 'ein' | 'eine';
    faces: number;
    edges: number;
    vertices: number;
    desc: LocalizedString;
  }
> = {
  cube: {
    label: { de: 'Würfel', en: 'Cube' },
    articleDe: 'ein',
    faces: 6,
    edges: 12,
    vertices: 8,
    desc: {
      de: 'Ich habe 6 gleich grosse quadratische Flächen, 12 Kanten und 8 Ecken.',
      en: 'I have 6 equal square faces, 12 edges, and 8 vertices.',
    },
  },
  cuboid: {
    label: { de: 'Quader', en: 'Cuboid' },
    articleDe: 'ein',
    faces: 6,
    edges: 12,
    vertices: 8,
    desc: {
      de: 'Ich habe 6 rechteckige Flächen, 12 Kanten und 8 Ecken.',
      en: 'I have 6 rectangular faces, 12 edges, and 8 vertices.',
    },
  },
  pyramid: {
    label: { de: 'Pyramide', en: 'Square Pyramid' },
    articleDe: 'eine',
    faces: 5,
    edges: 8,
    vertices: 5,
    desc: {
      de: 'Ich habe 1 quadratische Grundfläche, 4 Dreiecke, 8 Kanten und 5 Ecken.',
      en: 'I have 1 square base, 4 triangles, 8 edges, and 5 vertices.',
    },
  },
  cylinder: {
    label: { de: 'Zylinder', en: 'Cylinder' },
    articleDe: 'ein',
    faces: 3,
    edges: 2,
    vertices: 0,
    desc: {
      de: 'Ich habe 2 runde Kreisflächen, 1 gekrümmte Mantelfläche und 0 Ecken.',
      en: 'I have 2 flat circular faces, 1 curved surface, and 0 vertices.',
    },
  },
  cone: {
    label: { de: 'Kegel', en: 'Cone' },
    articleDe: 'ein',
    faces: 2,
    edges: 1,
    vertices: 1,
    desc: {
      de: 'Ich habe 1 Kreisfläche unten und 1 Spitze oben.',
      en: 'I have 1 flat circular base and 1 apex at the top.',
    },
  },
  sphere: {
    label: { de: 'Kugel', en: 'Sphere' },
    articleDe: 'eine',
    faces: 1,
    edges: 0,
    vertices: 0,
    desc: {
      de: 'Ich bin ganz rund und habe 0 Ecken und 0 Kanten.',
      en: 'I am completely round with 0 vertices and 0 edges.',
    },
  },
};

const SYMMETRY_SHAPES: {
  shape: SymmetryShapeKind;
  axes: number;
  name: LocalizedString;
}[] = [
  { shape: 'butterfly', axes: 1, name: { de: 'Schmetterling', en: 'Butterfly' } },
  { shape: 'heart', axes: 1, name: { de: 'Herz', en: 'Heart' } },
  { shape: 'arrow', axes: 1, name: { de: 'Pfeil', en: 'Arrow' } },
  { shape: 'isoscelesTriangle', axes: 1, name: { de: 'Gleichschenkliges Dreieck', en: 'Isosceles triangle' } },
  { shape: 'rectangle', axes: 2, name: { de: 'Rechteck', en: 'Rectangle' } },
  { shape: 'equilateralTriangle', axes: 3, name: { de: 'Gleichseitiges Dreieck', en: 'Equilateral triangle' } },
  { shape: 'square', axes: 4, name: { de: 'Quadrat', en: 'Square' } },
  { shape: 'parallelogram', axes: 0, name: { de: 'Parallelogramm', en: 'Parallelogram' } },
];

function generateGeometry(id: string, diff: Difficulty): Problem {
  const base = makeBaseMeta(id, diff);
  const roll = Math.random();

  // 1. 3D Solids (identify or count faces/edges/vertices) — 35%
  if (roll < 0.35) {
    const allSolids: SolidKind[] = ['cube', 'cuboid', 'pyramid', 'cylinder', 'cone', 'sphere'];
    if (diff === 1) {
      const target = pickRandom(allSolids);
      const others = allSolids.filter((s) => s !== target);
      const picked = [target];
      while (picked.length < 4) {
        const cand = pickRandom(others);
        if (!picked.includes(cand)) picked.push(cand);
      }
      picked.sort();
      return {
        ...base,
        category: 'geometry',
        inputType: 'choice',
        prompt: {
          de: 'Wie heisst dieser geometrische Körper?',
          en: 'What is the name of this 3D solid?',
        },
        questionText: `Körper erkennen: ${SOLID_DEFS[target].label.de}`,
        correctAnswer: target,
        expectedAnswerDisplay: SOLID_DEFS[target].label,
        choices: picked.map((s) => ({ value: s, label: SOLID_DEFS[s].label })),
        visual: {
          type: 'geometryVisual',
          variant: 'solid',
          solid: target,
          alwaysShow: true,
        },
      };
    }

    if (diff === 2) {
      const target = pickRandom(['cube', 'cuboid', 'pyramid', 'cylinder'] as const);
      const prop = pickRandom(['vertices', 'edges', 'faces'] as const);
      const propLabel: Record<typeof prop, LocalizedString> = {
        vertices: { de: 'Ecken', en: 'vertices (corners)' },
        edges: { de: 'Kanten', en: 'edges' },
        faces: { de: 'Flächen', en: 'faces' },
      };
      const ans = SOLID_DEFS[target][prop];
      return {
        ...base,
        category: 'geometry',
        inputType: 'number',
        maxDigits: 2,
        prompt: {
          de: `Wie viele ${propLabel[prop].de} hat ${SOLID_DEFS[target].articleDe} ${SOLID_DEFS[target].label.de}?`,
          en: `How many ${propLabel[prop].en} does a ${SOLID_DEFS[target].label.en.toLowerCase()} have?`,
        },
        questionText: `${SOLID_DEFS[target].label.de}: ${propLabel[prop].de}`,
        correctAnswer: String(ans),
        visual: {
          type: 'geometryVisual',
          variant: 'solid',
          solid: target,
          alwaysShow: true,
        },
      };
    }

    // Level 3: Solid riddle without showing the picture upfront!
    const riddleSolids: SolidKind[] = ['cube', 'pyramid', 'cylinder', 'sphere'];
    const target = pickRandom(riddleSolids);
    return {
      ...base,
      category: 'geometry',
      inputType: 'choice',
      prompt: {
        de: 'Körper-Rätsel: Welcher Körper wird beschrieben?',
        en: '3D Solid Riddle: Which solid is described?',
      },
      storyText: {
        de: `«${SOLID_DEFS[target].desc.de}»`,
        en: `"${SOLID_DEFS[target].desc.en}"`,
      },
      questionText: `Körper-Rätsel: ${SOLID_DEFS[target].label.de}`,
      correctAnswer: target,
      expectedAnswerDisplay: SOLID_DEFS[target].label,
      choices: riddleSolids.map((s) => ({ value: s, label: SOLID_DEFS[s].label })),
      visual: {
        type: 'geometryVisual',
        variant: 'solid',
        solid: target,
        alwaysShow: false,
      },
    };
  }

  // 2. Mirror Symmetry (Achsensymmetrie) — 28%
  if (roll < 0.63) {
    const pool =
      diff === 1
        ? SYMMETRY_SHAPES.filter((s) => s.axes === 1 || s.shape === 'square')
        : SYMMETRY_SHAPES;
    const item = pickRandom(pool);
    return {
      ...base,
      category: 'geometry',
      inputType: 'number',
      maxDigits: 2,
      prompt: {
        de: `Achsensymmetrie (${item.name.de}): Wie viele Symmetrieachsen hat diese Figur?`,
        en: `Line symmetry (${item.name.en}): How many lines of symmetry does this shape have?`,
      },
      questionText: `Symmetrieachsen: ${item.name.de}`,
      correctAnswer: String(item.axes),
      visual: {
        type: 'geometryVisual',
        variant: 'symmetry',
        shape: item.shape,
        axesCount: item.axes,
        showAxesOnHint: true,
        alwaysShow: true,
      },
    };
  }

  // 3. Kopfgeometrie: Dice opposite faces (Spielwürfel, Summe = 7) — 18%
  if (roll < 0.81) {
    const validOrientations: [number, number, number][] = [
      [1, 2, 3],
      [2, 3, 1],
      [3, 1, 2],
      [6, 5, 4],
      [5, 4, 6],
      [4, 6, 5],
      [2, 6, 3],
      [5, 1, 4],
    ];
    const [top, front, right] = pickRandom(validOrientations);
    const bottom = 7 - top;
    const back = 7 - front;

    if (diff <= 2) {
      return {
        ...base,
        category: 'geometry',
        inputType: 'number',
        maxDigits: 2,
        prompt: {
          de: `Kopfgeometrie am Spielwürfel: Oben liegt die ${top}. Welche Augenzahl liegt ganz unten?`,
          en: `Dice mental geometry: ${top} is on top. Which number is on the bottom face?`,
        },
        questionText: `Spielwürfel: Oben ${top}, unten ?`,
        correctAnswer: String(bottom),
        visual: {
          type: 'geometryVisual',
          variant: 'dice',
          top,
          front,
          right,
          alwaysShow: true,
        },
      };
    }

    const sumHidden = bottom + back;
    return {
      ...base,
      category: 'geometry',
      inputType: 'number',
      maxDigits: 2,
      prompt: {
        de: `Kopfgeometrie am Spielwürfel: Oben liegt die ${top}, vorne die ${front}. Wie viele Augen liegen UNTEN und HINTEN zusammen?`,
        en: `Dice geometry: ${top} is on top and ${front} is in front. What is the sum of the BOTTOM and BACK faces together?`,
      },
      questionText: `Spielwürfel (oben ${top}, vorne ${front}): unten + hinten`,
      correctAnswer: String(sumHidden),
      visual: {
        type: 'geometryVisual',
        variant: 'dice',
        top,
        front,
        right,
        alwaysShow: true,
      },
    };
  }

  // 4. Cube buildings (Würfelgebäude zählen) — 19%
  // Ensure back-to-front non-increasing or clearly visible isometric heights so no hidden ambiguity!
  const stacks: number[][] =
    diff === 1
      ? [
          [randInt(1, 3), randInt(1, 2)],
          [randInt(0, 1), randInt(0, 1)],
        ]
      : diff === 2
        ? [
            [randInt(2, 3), randInt(1, 3)],
            [randInt(1, 2), randInt(0, 2)],
          ]
        : [
            [randInt(2, 4), randInt(2, 3), randInt(1, 3)],
            [randInt(1, 2), randInt(1, 2), randInt(0, 2)],
          ];

  const totalCubes = stacks.flat().reduce((s, v) => s + v, 0);
  return {
    ...base,
    category: 'geometry',
    inputType: 'number',
    maxDigits: 2,
    prompt: {
      de: 'Würfelgebäude: Aus wie vielen kleinen Würfeln besteht dieses Bauwerk?',
      en: 'Cube building: How many unit cubes make up this structure?',
    },
    questionText: `Würfelgebäude (${totalCubes} Würfel)`,
    correctAnswer: String(totalCubes),
    visual: {
      type: 'geometryVisual',
      variant: 'cubeBuilding',
      stacks,
      alwaysShow: true,
    },
  };
}

function generatePatterns(id: string, diff: Difficulty): Problem {
  const base = makeBaseMeta(id, diff);

  // 50% Swiss Zahlenmauer (Number Pyramid)
  if (Math.random() < 0.52) {
    const b0 = diff === 1 ? randInt(1, 6) * 10 : diff === 2 ? randInt(25, 140) : randInt(45, 220);
    const b1 = diff === 1 ? randInt(1, 6) * 10 : diff === 2 ? randInt(20, 130) : randInt(35, 190);
    const b2 = diff === 1 ? randInt(1, 6) * 10 : diff === 2 ? randInt(15, 120) : randInt(30, 210);
    const m0 = b0 + b1;
    const m1 = b1 + b2;
    const top = m0 + m1;
    const values = [b0, b1, b2, m0, m1, top];

    // Pick which brick is '?' while hiding redundant bricks so deduction is genuine!
    let missingIndex: number;
    let cells: [string, string, string, string, string, string];

    if (diff === 1) {
      missingIndex = 5;
      cells = [String(b0), String(b1), String(b2), String(m0), String(m1), '?'];
    } else if (diff === 2) {
      if (Math.random() < 0.5) {
        // Compute top mentally across both rows (middle bricks left blank)
        missingIndex = 5;
        cells = [String(b0), String(b1), String(b2), '', '', '?'];
      } else {
        // Missing base brick
        missingIndex = 0;
        cells = ['?', String(b1), String(b2), String(m0), String(m1), String(top)];
      }
    } else {
      // Level 3: Missing middle-base brick b1 given top, b0, b2 (since top = b0 + 2*b1 + b2) OR missing b2 given top, m0, b1
      if (Math.random() < 0.5) {
        missingIndex = 2;
        cells = [String(b0), String(b1), '?', String(m0), '', String(top)];
      } else {
        missingIndex = 1;
        cells = [String(b0), '?', String(b2), '', '', String(top)];
      }
    }

    const ans = values[missingIndex];
    return {
      ...base,
      category: 'patterns',
      inputType: 'number',
      maxDigits: 4,
      prompt: {
        de: 'Zahlenmauer: Jeder Stein ist die Summe der zwei Steine darunter. Welche Zahl gehört ins «?»-Feld?',
        en: 'Number pyramid: Each brick equals the sum of the two bricks below it. Find "?"!',
      },
      questionText: `Zahlenmauer: [${cells.map((c) => c || '·').join(', ')}]`,
      correctAnswer: String(ans),
      visual: {
        type: 'numberPyramid',
        cells,
        missingIndex,
        alwaysShow: true,
      },
    };
  }

  // 50% Number Sequences (Zahlenfolgen)
  let seq: number[] = [];
  let ans = 0;
  let ruleHint: LocalizedString;

  if (diff === 1) {
    const step = pickRandom([10, 20, 25, 50, 100]);
    const asc = Math.random() < 0.65;
    const start = asc ? randInt(1, 5) * step : randInt(6, 10) * step;
    seq = [0, 1, 2, 3].map((i) => (asc ? start + i * step : start - i * step));
    ans = asc ? start + 4 * step : start - 4 * step;
    ruleHint = {
      de: `Immer ${asc ? `+${step}` : `−${step}`}`,
      en: `Rule: ${asc ? `+${step}` : `−${step}`} each step`,
    };
  } else if (diff === 2) {
    const step = pickRandom([15, 25, 35, 45, 60, 75]);
    const asc = Math.random() < 0.55;
    const start = asc ? randInt(80, 420) : randInt(520, 920);
    seq = [0, 1, 2, 3].map((i) => (asc ? start + i * step : start - i * step));
    ans = asc ? start + 4 * step : start - 4 * step;
    ruleHint = {
      de: `Regel: Immer ${asc ? `+${step}` : `−${step}`}`,
      en: `Rule: ${asc ? `+${step}` : `−${step}`} each step`,
    };
  } else {
    if (Math.random() < 0.5) {
      // Doubling sequence (e.g. 15, 30, 60, 120, ?)
      const start = pickRandom([12, 15, 20, 25, 30, 40]);
      seq = [start, start * 2, start * 4, start * 8];
      ans = start * 16;
      ruleHint = {
        de: 'Regel: Jede Zahl wird verdoppelt (· 2)',
        en: 'Rule: Each number is doubled (· 2)',
      };
    } else {
      // Growing difference (+10, +20, +30, +40)
      const unit = pickRandom([10, 15, 20, 25]);
      const start = randInt(50, 300);
      seq = [start, start + unit, start + 3 * unit, start + 6 * unit];
      ans = start + 10 * unit;
      ruleHint = {
        de: `Wachsende Sprünge: +${unit}, +${2 * unit}, +${3 * unit}, +${4 * unit}`,
        en: `Growing jumps: +${unit}, +${2 * unit}, +${3 * unit}, +${4 * unit}`,
      };
    }
  }

  const eq = `${seq.join(', ')}, __`;
  return {
    ...base,
    category: 'patterns',
    inputType: 'number',
    maxDigits: 4,
    prompt: {
      de: 'Zahlenfolge: Entdecke die Regel und setze fort!',
      en: 'Number sequence: Spot the pattern and find the next number!',
    },
    displayEquation: eq,
    questionText: `Folge: ${eq}`,
    correctAnswer: String(ans),
    visual: {
      type: 'strategySteps',
      title: { de: 'Muster in der Zahlenfolge', en: 'Sequence pattern' },
      steps: [ruleHint],
      alwaysShow: false,
    },
  };
}

function generateWordData(id: string, diff: Difficulty): Problem {
  const base = makeBaseMeta(id, diff);

  // 50% Bar Charts (Säulendiagramm)
  if (Math.random() < 0.5) {
    const stepY = diff === 1 ? 5 : 10;
    const maxY = stepY * 6;
    const vals = [
      randInt(2, 5) * (stepY / (diff === 1 ? 1 : 2)),
      randInt(3, 6) * (stepY / (diff === 1 ? 1 : 2)),
      randInt(1, 5) * (stepY / (diff === 1 ? 1 : 2)),
      randInt(2, 6) * (stepY / (diff === 1 ? 1 : 2)),
    ];
    // Ensure distinct values for Level 2 comparison (bars[0] vs bars[2])
    const barStep = stepY / (diff === 1 ? 1 : 2);
    if (vals[0] === vals[2]) {
      vals[2] = vals[2] + barStep <= maxY ? vals[2] + barStep : vals[2] - barStep;
    }

    const bars = [
      { label: { de: 'Äpfel', en: 'Apples' }, value: vals[0], color: '#ef4444' },
      { label: { de: 'Beeren', en: 'Berries' }, value: vals[1], color: '#8b5cf6' },
      { label: { de: 'Birnen', en: 'Pears' }, value: vals[2], color: '#10b981' },
      { label: { de: 'Trauben', en: 'Grapes' }, value: vals[3], color: '#f59e0b' },
    ];

    if (diff === 1) {
      const i = randInt(0, 3);
      let j = randInt(0, 3);
      if (j === i) j = (i + 1) % 4;
      const ans = bars[i].value + bars[j].value;
      return {
        ...base,
        category: 'worddata',
        inputType: 'number',
        maxDigits: 4,
        prompt: {
          de: `Säulendiagramm: Wie viele Stimmen haben ${bars[i].label.de} und ${bars[j].label.de} zusammen?`,
          en: `Bar chart: How many votes did ${bars[i].label.en} and ${bars[j].label.en} get together?`,
        },
        questionText: `Diagramm: ${bars[i].label.de} (${bars[i].value}) + ${bars[j].label.de} (${bars[j].value})`,
        correctAnswer: String(ans),
        visual: {
          type: 'barChart',
          title: { de: 'Lieblingsfrüchte (Stimmen)', en: 'Favorite Fruits (Votes)' },
          bars,
          maxY,
          stepY,
          alwaysShow: true,
        },
      };
    }

    if (diff === 2) {
      const hi = bars[0].value >= bars[2].value ? bars[0] : bars[2];
      const lo = bars[0].value >= bars[2].value ? bars[2] : bars[0];
      const ans = hi.value - lo.value;
      return {
        ...base,
        category: 'worddata',
        inputType: 'number',
        maxDigits: 4,
        prompt: {
          de: `Säulendiagramm: Wie viele Stimmen mehr haben ${hi.label.de} als ${lo.label.de}?`,
          en: `Bar chart: How many more votes did ${hi.label.en} receive than ${lo.label.en}?`,
        },
        questionText: `Diagramm Differenz: ${hi.label.de} − ${lo.label.de}`,
        correctAnswer: String(ans),
        visual: {
          type: 'barChart',
          title: { de: 'Lieblingsfrüchte (Stimmen)', en: 'Favorite Fruits (Votes)' },
          bars,
          maxY,
          stepY,
          alwaysShow: true,
        },
      };
    }

    const total = bars.reduce((s, b) => s + b.value, 0);
    return {
      ...base,
      category: 'worddata',
      inputType: 'number',
      maxDigits: 4,
      prompt: {
        de: 'Säulendiagramm: Wie viele Stimmen wurden insgesamt abgegeben?',
        en: 'Bar chart: How many votes were cast in total across all four bars?',
      },
      questionText: `Diagramm Gesamt: ${vals.join(' + ')}`,
      correctAnswer: String(total),
      visual: {
        type: 'barChart',
        title: { de: 'Lieblingsfrüchte (Stimmen)', en: 'Favorite Fruits (Votes)' },
        bars,
        maxY,
        stepY,
        alwaysShow: true,
      },
    };
  }

  // 50% Swiss Everyday Word Problems (Rechengeschichten)
  if (diff === 1) {
    const packs = randInt(3, 8);
    const perPack = pickRandom([5, 6, 8, 10]);
    const ans = packs * perPack;
    return {
      ...base,
      category: 'worddata',
      inputType: 'number',
      maxDigits: 4,
      prompt: {
        de: 'Löse die Rechengeschichte!',
        en: 'Solve the word problem!',
      },
      storyText: {
        de: `Für die Schulreise kauft die Lehrerin ${packs} Packungen Müesliriegel. In jeder Packung sind ${perPack} Riegel. Wie viele Riegel sind das zusammen?`,
        en: `For the class trip, the teacher buys ${packs} packs of granola bars. Each pack holds ${perPack} bars. How many bars are there in total?`,
      },
      questionText: `Sachaufgabe: ${packs} · ${perPack} Riegel`,
      correctAnswer: String(ans),
      visual: {
        type: 'strategySteps',
        title: { de: 'Rechnung finden', en: 'Find the equation' },
        steps: [
          {
            de: `${packs} Packungen mit je ${perPack} Stück → ${packs} · ${perPack}`,
            en: `${packs} packs of ${perPack} → ${packs} · ${perPack}`,
          },
        ],
        alwaysShow: false,
      },
    };
  }

  if (diff === 2) {
    const pagesTotal = randInt(15, 28) * 10;
    const read1 = randInt(3, 6) * 10;
    const read2 = randInt(25, 65);
    const ans = pagesTotal - read1 - read2;
    return {
      ...base,
      category: 'worddata',
      inputType: 'number',
      maxDigits: 4,
      prompt: {
        de: 'Löse die zweischrittige Sachaufgabe!',
        en: 'Solve the two-step word problem!',
      },
      storyText: {
        de: `Leons Buch hat ${pagesTotal} Seiten. Am Samstag liest er ${read1} Seiten und am Sonntag nochmals ${read2} Seiten. Wie viele Seiten bleiben noch übrig?`,
        en: `Leon's book has ${pagesTotal} pages. On Saturday he reads ${read1} pages, and on Sunday another ${read2} pages. How many pages are left?`,
      },
      questionText: `Sachaufgabe Buch: ${pagesTotal} − ${read1} − ${read2}`,
      correctAnswer: String(ans),
      visual: {
        type: 'strategySteps',
        title: { de: 'Zwei Rechenschritte', en: 'Two-step strategy' },
        steps: [
          {
            de: `1) Gelesene Seiten: ${read1} + ${read2} = ${read1 + read2}`,
            en: `1) Pages read: ${read1} + ${read2} = ${read1 + read2}`,
          },
          {
            de: `2) Übrig: ${pagesTotal} − ${read1 + read2}`,
            en: `2) Remaining: ${pagesTotal} − ${read1 + read2}`,
          },
        ],
        alwaysShow: false,
      },
    };
  }

  const kids = randInt(4, 9);
  const ticketPrice = randInt(6, 9);
  const adultPrice = pickRandom([14, 16, 18]);
  const paid = 100;
  const cost = kids * ticketPrice + adultPrice;
  const ans = paid - cost;
  return {
    ...base,
    category: 'worddata',
    inputType: 'number',
    maxDigits: 4,
    unitSuffix: 'Fr.',
    prompt: {
      de: 'Sachaufgabe mit Franken: Wie viel Rückgeld gibt es?',
      en: 'Swiss Francs word problem: How much change is left?',
    },
    storyText: {
      de: `Im Zoo kostet ein Kinderbillett ${ticketPrice} Fr. und ein Erwachsenenbillett ${adultPrice} Fr. Ein Vater kauft Billette für ${kids} Kinder und sich selbst und bezahlt mit einer 100-Fr.-Note. Wie viel Rückgeld erhält er?`,
      en: `At the zoo, a child ticket costs ${ticketPrice} Fr. and an adult ticket costs ${adultPrice} Fr. A father buys tickets for ${kids} children and himself, paying with a 100 Fr. note. How much change does he get?`,
    },
    questionText: `Sachaufgabe Zoo: 100 − (${kids}·${ticketPrice} + ${adultPrice})`,
    correctAnswer: String(ans),
    visual: {
      type: 'strategySteps',
      title: { de: 'Schritt für Schritt', en: 'Step by step' },
      steps: [
        {
          de: `1) Kinderbillette: ${kids} · ${ticketPrice} Fr. = ${kids * ticketPrice} Fr.`,
          en: `1) Child tickets: ${kids} · ${ticketPrice} Fr. = ${kids * ticketPrice} Fr.`,
        },
        {
          de: `2) Gesamtpreis: ${kids * ticketPrice} Fr. + ${adultPrice} Fr. = ${cost} Fr.`,
          en: `2) Total cost: ${kids * ticketPrice} Fr. + ${adultPrice} Fr. = ${cost} Fr.`,
        },
        {
          de: `3) Rückgeld: 100 Fr. − ${cost} Fr.`,
          en: `3) Change: 100 Fr. − ${cost} Fr.`,
        },
      ],
      alwaysShow: false,
    },
  };
}

function generateG3Once(config: G3ModuleConfig): Problem {
  const enabled =
    config.enabledTopics.length > 0 ? config.enabledTopics : DEFAULT_G3_CORE_TOPICS;
  const topic = pickRandom(enabled);
  const diff = config.difficulty;
  const id = makeProblemId();

  switch (topic) {
    case 'placevalue':
      return generatePlaceValue(id, diff);
    case 'addsub1000':
      return generateAddSub1000(id, diff);
    case 'multiply':
      return generateMultiply(id, diff, config.timesTables);
    case 'divide':
      return generateDivide(id, diff, config.timesTables, config.allowRemainders);
    case 'money1000':
      return generateMoney1000(id, diff);
    case 'measures':
      return generateMeasures(id, diff);
    case 'geometry':
      return generateGeometry(id, diff);
    case 'patterns':
      return generatePatterns(id, diff);
    case 'worddata':
      return generateWordData(id, diff);
  }
}

export function generateG3Problem(config: G3ModuleConfig, previousQuestion?: string): Problem {
  for (let attempt = 0; attempt < 5; attempt++) {
    const problem = generateG3Once(config);
    if (!previousQuestion || problem.questionText !== previousQuestion) {
      return problem;
    }
  }
  return generateG3Once(config);
}

export const mathGrade3Module: CurriculumModule<G3ModuleConfig, G3CategoryKey> = {
  id: 'math-g3',
  subject: 'math',
  grade: 3,
  zyklus: 2,
  subjectLabel: {
    de: 'Mathematik',
    en: 'Mathematics',
  },
  gradeLabel: {
    de: '3. Klasse',
    en: '3rd Grade',
  },
  subtitle: {
    de: '3. Klasse • Lehrplan 21',
    en: '3rd Grade • Swiss Lehrplan 21',
  },
  hintButtonLabel: {
    de: 'Tipp & Rechenhilfe',
    en: 'Hint & Visual Aid',
  },
  retryHintMessage: {
    de: 'Fast! Schau dir die Rechenhilfe an und versuche es noch einmal.',
    en: 'Almost! Check the visual helper and try again.',
  },
  topics: G3_TOPICS,
  levels: {
    de: {
      1: {
        title: 'Stufe 1 (Einstieg)',
        desc: "Hunderter & Zehner bis 1'000, Kernaufgaben im 1×1, genaue Division & visuelle Hilfen.",
      },
      2: {
        title: 'Stufe 2 (Sicher)',
        desc: "Ganzer Tausenderraum mit Übergängen, alle gewählten 1×1-Reihen, Rückgeld & Zeitspannen.",
      },
      3: {
        title: 'Stufe 3 (Knacknuss)',
        desc: 'Zehnereinmaleins, Teilen mit Rest, Platzhalter, Grössen-Vergleiche & mehrschrittige Aufgaben.',
      },
    },
    en: {
      1: {
        title: 'Level 1 (Starter)',
        desc: 'Clean hundreds & tens up to 1,000, core times tables, exact division & visual helpers shown.',
      },
      2: {
        title: 'Level 2 (Confident)',
        desc: 'Full 1,000 range with regrouping, all selected times tables, making change & elapsed time.',
      },
      3: {
        title: 'Level 3 (Challenge)',
        desc: 'Tens multiples, division with remainders, missing operands, unit traps & multi-step problems.',
      },
    },
  },
  defaultConfig: DEFAULT_G3_CONFIG,
  resolveConfig: resolveG3Config,
  generateProblem: generateG3Problem,
};
