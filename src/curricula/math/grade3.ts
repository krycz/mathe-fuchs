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
  type VisualAid,
} from '../../types';
import {
  bi,
  compareSign,
  formatChNumber,
  makeProblemId,
  pickRandom,
  randInt,
  strategyVisual,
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
  if (!cfg) {
    return {
      difficulty: DEFAULT_G3_CONFIG.difficulty,
      enabledTopics: [...DEFAULT_G3_CONFIG.enabledTopics],
      timesTables: [...DEFAULT_G3_CONFIG.timesTables],
      allowRemainders: DEFAULT_G3_CONFIG.allowRemainders,
    };
  }
  const validTopics = cfg.enabledTopics.filter((t) => G3_TOPICS.some((def) => def.id === t));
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

function g3Problem(
  difficulty: Difficulty,
  category: G3CategoryKey,
  fields: Omit<Problem, 'id' | 'moduleId' | 'subject' | 'grade' | 'difficulty' | 'category' | 'inputType'> &
    Partial<Pick<Problem, 'inputType'>>
): Problem {
  return {
    id: makeProblemId(),
    moduleId: 'math-g3',
    subject: 'math',
    grade: 3,
    difficulty,
    category,
    inputType: 'number',
    maxDigits: 4,
    ...fields,
  };
}

function makeCompareProblem(
  diff: Difficulty,
  category: G3CategoryKey,
  prompt: LocalizedString,
  leftVal: number,
  rightVal: number,
  leftLabel: string,
  rightLabel: string,
  visual: VisualAid
): Problem {
  const eq = `${leftLabel} [ ? ] ${rightLabel}`;
  return g3Problem(diff, category, {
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

const decomposeHZE = (n: number) => ({
  hundreds: Math.floor(n / 100),
  tens: Math.floor((n % 100) / 10),
  ones: n % 10,
});

const pad2 = (n: number): string => String(n).padStart(2, '0');

function generatePlaceValue(diff: Difficulty): Problem {
  const roll = Math.random();

  if (roll < 0.25) {
    const h = randInt(1, diff === 1 ? 5 : 9);
    const z = diff >= 2 && Math.random() < 0.3 ? 0 : randInt(1, diff === 1 ? 6 : 9);
    const e = diff >= 2 && Math.random() < 0.25 ? 0 : randInt(1, diff === 1 ? 6 : 9);
    return g3Problem(diff, 'placevalue', {
      prompt: bi(
        'Welche Zahl ist in der Stellenwerttafel dargestellt?',
        'Which number is shown in the place-value chart?'
      ),
      questionText: `Stellenwerttafel: ${h}H ${z}Z ${e}E`,
      correctAnswer: String(h * 100 + z * 10 + e),
      visual: { type: 'placeValue', hundreds: h, tens: z, ones: e, hideDigits: true, alwaysShow: true },
    });
  }

  if (roll < 0.48) {
    const h = randInt(1, 9);
    const z = diff >= 2 && Math.random() < 0.35 ? 0 : randInt(1, 9);
    const e = diff >= 2 && Math.random() < 0.25 ? 0 : randInt(1, 9);
    let eqDe = `${h} H + ${z} Z + ${e} E = ?`;
    let eqEn = `${h} H + ${z} T + ${e} O = ?`;
    if (diff === 3) {
      const partsDe = [...(e > 0 ? [`${e} E`] : []), `${h} H`, ...(z > 0 ? [`${z} Z`] : [])];
      const partsEn = [...(e > 0 ? [`${e} O`] : []), `${h} H`, ...(z > 0 ? [`${z} T`] : [])];
      if (Math.random() < 0.5 && partsDe.length === 3) {
        [partsDe[1], partsDe[2]] = [partsDe[2], partsDe[1]];
        [partsEn[1], partsEn[2]] = [partsEn[2], partsEn[1]];
      }
      eqDe = `${partsDe.join(' + ')} = ?`;
      eqEn = `${partsEn.join(' + ')} = ?`;
    }
    return g3Problem(diff, 'placevalue', {
      prompt: bi('Setze die Stellenwerte zur Zahl zusammen!', 'Combine the place values into one number!'),
      displayEquation: bi(eqDe, eqEn),
      questionText: eqDe.replace(' = ?', ''),
      correctAnswer: String(h * 100 + z * 10 + e),
      visual: { type: 'placeValue', hundreds: h, tens: z, ones: e, alwaysShow: diff === 1 },
    });
  }

  if (roll < 0.72) {
    const target = diff === 1 && Math.random() < 0.5 ? 100 : 1000;
    const a =
      diff === 1
        ? randInt(1, 9) * (target === 100 ? 10 : 100)
        : diff === 2
          ? randInt(11, 95) * 10
          : randInt(115, 895);
    const leftMissing = diff === 3 && Math.random() < 0.35;
    const fmtEq = (lang: 'de' | 'en') =>
      leftMissing
        ? `__ + ${a} = ${formatChNumber(target, lang)}`
        : `${a} + __ = ${formatChNumber(target, lang)}`;
    const eq = bi(fmtEq('de'), fmtEq('en'));

    const nextTen = Math.ceil(a / 10) * 10;
    const nextHundred = Math.ceil(nextTen / 100) * 100;
    const jumps: { from: number; to: number; label: string }[] = [];
    if (nextTen > a && nextTen <= target) jumps.push({ from: a, to: nextTen, label: `+${nextTen - a}` });
    if (nextHundred > nextTen && nextHundred <= target) {
      jumps.push({ from: nextTen, to: nextHundred, label: `+${nextHundred - nextTen}` });
    }
    const lastStart = jumps.length > 0 ? jumps[jumps.length - 1].to : a;
    if (target > lastStart) jumps.push({ from: lastStart, to: target, label: `+${target - lastStart}` });

    return g3Problem(diff, 'placevalue', {
      prompt: bi(
        `Ergänze auf ${formatChNumber(target, 'de')}!`,
        `Complete to ${formatChNumber(target, 'en')}!`
      ),
      displayEquation: eq,
      questionText: eq.de,
      correctAnswer: String(target - a),
      visual: {
        type: 'numberLine',
        min: 0,
        max: target,
        step: target === 100 ? 10 : 100,
        target: a,
        jumps,
        alwaysShow: false,
      },
    });
  }

  if (Math.random() < 0.55) {
    let min = 0;
    let max = 1000;
    let step = 100;
    let targetVal: number;
    if (diff === 1) {
      targetVal = Math.min(950, randInt(1, 9) * 100 + (Math.random() < 0.5 ? 50 : 0));
    } else if (diff === 2) {
      min = randInt(1, 8) * 100;
      max = min + 100;
      step = 10;
      targetVal = min + randInt(1, 9) * 10 + (Math.random() < 0.4 ? 5 : 0);
    } else {
      min = randInt(0, 7) * 100;
      max = min + 200;
      step = 20;
      targetVal = min + randInt(1, 19) * 10;
    }
    return g3Problem(diff, 'placevalue', {
      prompt: bi(
        'Welche Zahl ist auf dem Zahlenstrahl markiert?',
        'Which number is marked on the number line?'
      ),
      questionText: `Zahlenstrahl (${min}–${max}): ${targetVal}`,
      correctAnswer: String(targetVal),
      visual: { type: 'numberLine', min, max, step, target: targetVal, hideTargetLabel: true, alwaysShow: true },
    });
  }

  let leftVal: number;
  let rightVal: number;
  let leftLabel: string;
  if (diff === 1) {
    leftVal = randInt(100, 950);
    rightVal = Math.random() < 0.2 ? leftVal : randInt(100, 950);
    leftLabel = String(leftVal);
  } else if (diff === 2) {
    const [h, d1, d2] = [randInt(1, 9), randInt(0, 9), randInt(0, 9)];
    leftVal = h * 100 + d1 * 10 + d2;
    rightVal = Math.random() < 0.2 ? leftVal : h * 100 + d2 * 10 + d1;
    leftLabel = String(leftVal);
  } else {
    const a = randInt(22, 75) * 10;
    const b = randInt(3, 18) * 10;
    leftVal = a + b;
    leftLabel = `${a} + ${b}`;
    rightVal = Math.max(100, Math.min(1000, leftVal + pickRandom([-20, -10, 0, 10, 20])));
  }
  const { hundreds, tens, ones } = decomposeHZE(leftVal);
  return makeCompareProblem(
    diff,
    'placevalue',
    bi('Vergleiche im Tausenderraum: Welches Zeichen passt?', 'Compare up to 1,000: Which sign fits?'),
    leftVal,
    rightVal,
    leftLabel,
    String(rightVal),
    strategyVisual(bi('Stellenwert-Vergleich', 'Place-value check'), [
      bi(
        `Links: ${leftLabel} = ${leftVal} (${hundreds} H, ${tens} Z, ${ones} E)`,
        `Left: ${leftLabel} = ${leftVal} (${hundreds} H, ${tens} T, ${ones} O)`
      ),
      bi(`Rechts: ${rightVal} = ${rightVal}`, `Right: ${rightVal} = ${rightVal}`),
    ])
  );
}

function generateAddSub1000(diff: Difficulty): Problem {
  if (Math.random() < 0.22) {
    const isDouble = Math.random() < 0.5;
    const baseNum =
      diff === 1
        ? pickRandom([100, 150, 200, 250, 300, 400, isDouble ? 450 : 500])
        : diff === 2
          ? randInt(isDouble ? 11 : 12, isDouble ? 48 : 49) * 10
          : randInt(115, isDouble ? 485 : 490);
    const displayed = isDouble ? baseNum : baseNum * 2;
    const { hundreds, tens, ones } = decomposeHZE(displayed);
    const parts = [hundreds * 100, tens * 10, ones].filter((v, i) => i === 0 || v > 0);
    const steps = parts.map((p) =>
      isDouble ? bi(`${p} · 2 = ${p * 2}`) : bi(`½ von ${p} = ${p / 2}`, `½ of ${p} = ${p / 2}`)
    );
    return g3Problem(diff, 'addsub1000', {
      prompt: isDouble
        ? bi('Verdopple die Zahl!', 'Double the number!')
        : bi('Halbiere die Zahl!', 'Halve the number!'),
      displayEquation: isDouble
        ? bi(`2 · ${baseNum} = ?`)
        : bi(`½ von ${formatChNumber(displayed, 'de')} = ?`, `½ of ${formatChNumber(displayed, 'en')} = ?`),
      questionText: `${isDouble ? 'Verdoppeln' : 'Halbieren'}: ${displayed}`,
      correctAnswer: String(isDouble ? baseNum * 2 : baseNum),
      visual: strategyVisual(
        isDouble
          ? bi('Schrittweise verdoppeln', 'Double step by step')
          : bi('Stellenweise halbieren', 'Halve by place value'),
        steps
      ),
    });
  }

  const isPlus = Math.random() < 0.52;
  let a: number;
  let b: number;
  if (isPlus) {
    if (diff === 1) {
      const [hA, tA] = [randInt(1, 6), randInt(1, 5)];
      a = hA * 100 + tA * 10;
      b = randInt(0, 8 - hA) * 100 + randInt(1, 9 - tA) * 10;
    } else if (diff === 2) {
      const [hA, tA] = [randInt(1, 6), randInt(4, 9)];
      a = hA * 100 + tA * 10;
      b = (Math.random() < 0.4 ? 0 : randInt(1, 8 - hA)) * 100 + randInt(10 - tA + 1, 9) * 10;
    } else {
      a = randInt(135, 645);
      b = randInt(75, Math.min(350, 995 - a));
    }
  } else if (diff === 1) {
    const [hA, tA] = [randInt(2, 9), randInt(3, 9)];
    a = hA * 100 + tA * 10;
    b = randInt(0, hA - 1) * 100 + randInt(1, tA - 1) * 10;
  } else if (diff === 2) {
    const [hA, tA] = [randInt(2, 9), randInt(1, 6)];
    a = hA * 100 + tA * 10;
    b = (Math.random() < 0.45 ? 0 : randInt(1, hA - 2 > 0 ? hA - 2 : 1)) * 100 + randInt(tA + 1, 9) * 10;
  } else {
    a = randInt(320, 960);
    b = randInt(85, a - 75);
  }

  const sign = isPlus ? 1 : -1;
  const op = isPlus ? '+' : '−';
  const ans = a + sign * b;
  const isMissing = diff === 3 && Math.random() < 0.35;

  if (isMissing) {
    const eq = `${a} ${op} __ = ${ans}`;
    return g3Problem(diff, 'addsub1000', {
      prompt: isPlus
        ? bi('Welche Zahl fehlt in der Rechnung?', 'Which number is missing in the equation?')
        : bi('Welche Zahl wurde abgezogen?', 'Which number was subtracted?'),
      displayEquation: eq,
      questionText: eq,
      correctAnswer: String(b),
      visual: strategyVisual(
        isPlus
          ? bi('Umkehrrechnung', 'Inverse operation')
          : bi('Tipp: Unterschied suchen', 'Hint: Find the difference'),
        [
          isPlus
            ? bi(`Rechne die Differenz: ${ans} − ${a}`, `Subtract to find the missing part: ${ans} − ${a}`)
            : bi(`Rechne: ${a} − ${ans}`, `Compute: ${a} − ${ans}`),
        ]
      ),
    });
  }

  const { hundreds, tens, ones } = decomposeHZE(b);
  let cur = a;
  const steps = [hundreds * 100, tens * 10, ones]
    .filter((v) => v > 0)
    .map((v) => {
      const next = cur + sign * v;
      const step = bi(`${cur} ${op} ${v} = ${next}`);
      cur = next;
      return step;
    });
  return g3Problem(diff, 'addsub1000', {
    prompt: isPlus
      ? bi('Rechne schrittweise im Kopf!', 'Solve step by step!')
      : bi('Rechne Minus im Tausenderraum!', 'Subtract within 1,000!'),
    displayEquation: `${a} ${op} ${b} = ?`,
    questionText: `${a} ${op} ${b}`,
    correctAnswer: String(ans),
    visual: strategyVisual(bi('Rechenweg (H → Z → E)', 'Step-by-step (H → T → O)'), steps),
  });
}

function pickTableRow(timesTables: TimesTableNumber[], diff: Difficulty): TimesTableNumber {
  const pool = timesTables.length > 0 ? timesTables : [...ALL_TIMES_TABLES];
  // On Level 1 with all 9 rows enabled, lean 70% toward LP21 Kernaufgaben (2, 5, 10)
  if (diff === 1 && pool.length === ALL_TIMES_TABLES.length && Math.random() < 0.7) {
    return pickRandom([2, 5, 10] as const);
  }
  return pickRandom(pool);
}

function generateMultiply(diff: Difficulty, timesTables: TimesTableNumber[]): Problem {
  const row = pickTableRow(timesTables, diff);

  if (diff === 3 && Math.random() < 0.4) {
    const other = randInt(2, 10);
    const scaleFirst = Math.random() < 0.5;
    const a = scaleFirst ? other * 10 : other;
    const b = scaleFirst ? row : row * 10;
    const ans = a * b;
    const baseProd = other * row;
    return g3Problem(diff, 'multiply', {
      prompt: bi(
        'Zehnereinmaleins: Nutze die kleine 1×1-Aufgabe!',
        'Tens multiplication: Use the basic times-table fact!'
      ),
      displayEquation: `${a} · ${b} = ?`,
      questionText: `${a} · ${b}`,
      correctAnswer: String(ans),
      visual: strategyVisual(bi('Verwandte 1×1-Aufgabe', 'Related times-table fact'), [
        bi(`Kleine Aufgabe: ${other} · ${row} = ${baseProd}`, `Basic fact: ${other} · ${row} = ${baseProd}`),
        bi(`Mal 10: ${baseProd} · 10 = ${ans}`, `Times 10: ${baseProd} · 10 = ${ans}`),
      ]),
    });
  }

  const factor = diff === 1 ? randInt(1, 10) : randInt(2, 10);
  const swap = Math.random() < 0.5;
  const a = swap ? factor : row;
  const b = swap ? row : factor;
  const ans = a * b;

  if (diff === 3 && Math.random() < 0.5) {
    const leftMissing = Math.random() < 0.4;
    const eq = leftMissing ? `__ · ${b} = ${ans}` : `${a} · __ = ${ans}`;
    return g3Problem(diff, 'multiply', {
      maxDigits: 3,
      prompt: bi('Welcher Faktor fehlt?', 'Which factor is missing?'),
      displayEquation: eq,
      questionText: eq,
      correctAnswer: String(leftMissing ? a : b),
      visual: { type: 'hundredArray', rows: a, cols: b, alwaysShow: false },
    });
  }

  return g3Problem(diff, 'multiply', {
    maxDigits: 3,
    prompt: bi(`Einmaleins (${row}er-Reihe): Rechne aus!`, `Times table (${row}s): Solve!`),
    displayEquation: `${a} · ${b} = ?`,
    questionText: `${a} · ${b}`,
    correctAnswer: String(ans),
    visual: { type: 'hundredArray', rows: a, cols: b, alwaysShow: diff === 1 },
  });
}

function generateDivide(
  diff: Difficulty,
  timesTables: TimesTableNumber[],
  allowRemainders: boolean
): Problem {
  const divisor = pickTableRow(timesTables, diff);

  if (diff === 3 && Math.random() < 0.28) {
    const qBase = randInt(2, 9);
    const dividend = qBase * divisor * 10;
    const ans = qBase * 10;
    return g3Problem(diff, 'divide', {
      maxDigits: 3,
      prompt: bi(
        'Grosse Geteiltaufgabe: Nutze das kleine 1×1!',
        'Tens division: Use the basic 1×1 fact!'
      ),
      displayEquation: `${dividend} : ${divisor} = ?`,
      questionText: `${dividend} : ${divisor}`,
      correctAnswer: String(ans),
      visual: strategyVisual(bi('Umkehraufgabe', 'Inverse times-table fact'), [
        bi(
          `${qBase * divisor} : ${divisor} = ${qBase} (weil ${qBase} · ${divisor} = ${qBase * divisor})`,
          `${qBase * divisor} : ${divisor} = ${qBase} (since ${qBase} · ${divisor} = ${qBase * divisor})`
        ),
        bi(`Also ist ${dividend} : ${divisor} = ${ans}`, `Therefore ${dividend} : ${divisor} = ${ans}`),
      ]),
    });
  }

  const useRemainder =
    diff === 3 ? Math.random() < 0.55 : diff === 2 && allowRemainders && Math.random() < 0.45;
  if (useRemainder) {
    const quotient = randInt(1, 9);
    const remainder = randInt(1, divisor - 1);
    const dividend = quotient * divisor + remainder;
    return g3Problem(diff, 'divide', {
      inputType: 'quotientRemainder',
      maxDigits: 2,
      prompt: bi(
        'Teilen mit Rest: Gib Ergebnis und Rest ein!',
        'Division with remainder: Enter quotient and remainder!'
      ),
      displayEquation: `${dividend} : ${divisor} = ?`,
      questionText: `${dividend} : ${divisor}`,
      correctAnswer: `${quotient} Rest ${remainder}`,
      expectedAnswerDisplay: bi(`${quotient} Rest ${remainder}`, `${quotient} R ${remainder}`),
      expectedQuotient: quotient,
      expectedRemainder: remainder,
      visual:
        dividend <= 100
          ? { type: 'hundredArray', rows: quotient, cols: divisor, remainder, alwaysShow: false }
          : strategyVisual(bi('Nächstkleinere 1×1-Zahl', 'Closest multiple below'), [
              bi(`${quotient} · ${divisor} = ${quotient * divisor}`),
              bi(
                `Rest: ${dividend} − ${quotient * divisor} = ${remainder}`,
                `Remainder: ${dividend} − ${quotient * divisor} = ${remainder}`
              ),
            ]),
    });
  }

  const quotient = diff === 1 ? randInt(1, 10) : randInt(2, 10);
  const dividend = quotient * divisor;
  if (diff === 3 && Math.random() < 0.4) {
    const eq = `${dividend} : __ = ${quotient}`;
    return g3Problem(diff, 'divide', {
      maxDigits: 3,
      prompt: bi('Durch welche Zahl wurde geteilt?', 'Which divisor is missing?'),
      displayEquation: eq,
      questionText: eq,
      correctAnswer: String(divisor),
      visual: { type: 'hundredArray', rows: quotient, cols: divisor, alwaysShow: false },
    });
  }
  return g3Problem(diff, 'divide', {
    maxDigits: 3,
    prompt: bi('Teile gerecht (Umkehraufgabe zum 1×1)!', 'Divide evenly (inverse of times tables)!'),
    displayEquation: `${dividend} : ${divisor} = ?`,
    questionText: `${dividend} : ${divisor}`,
    correctAnswer: String(quotient),
    visual: { type: 'hundredArray', rows: quotient, cols: divisor, alwaysShow: diff === 1 },
  });
}

function generateMoney1000(diff: Difficulty): Problem {
  const roll = Math.random();

  if (diff >= 2 && roll < 0.42) {
    if (diff === 3 && Math.random() < 0.45) {
      const paidFr = pickRandom([5, 10] as const);
      const priceFr = randInt(1, paidFr - 2);
      const priceRp = randInt(1, 9) * 10;
      return g3Problem(diff, 'money1000', {
        unitSuffix: 'Rp.',
        prompt: bi(
          'Wie viel Rückgeld gibt es (in Rappen)?',
          'How much change do you get back (in Rappen)?'
        ),
        questionText: `Rückgeld: ${paidFr} Fr. − ${priceFr} Fr. ${priceRp} Rp.`,
        correctAnswer: String(paidFr * 100 - (priceFr * 100 + priceRp)),
        visual: {
          type: 'swissMoneyMixed',
          items: [{ value: paidFr, unit: 'Fr.', kind: paidFr >= 10 ? 'note' : 'coin' }],
          priceTag: bi(`Preis: ${priceFr} Fr. ${priceRp} Rp. (1 Fr. = 100 Rp.)`, `Price: ${priceFr} Fr. ${priceRp} Rp. (1 Fr. = 100 Rp.)`),
          alwaysShow: true,
        },
      });
    }
    const note = pickRandom(diff === 2 ? ([20, 50, 100] as const) : ([50, 100, 200] as const));
    const price = randInt(Math.max(4, Math.floor(note * 0.25)), note - 3);
    return g3Problem(diff, 'money1000', {
      unitSuffix: 'Fr.',
      prompt: bi('Wie viel Rückgeld bekommst du zurück?', 'How much change do you receive?'),
      questionText: `Rückgeld: ${note} Fr. − ${price} Fr.`,
      correctAnswer: String(note - price),
      visual: {
        type: 'swissMoneyMixed',
        items: [{ value: note, unit: 'Fr.', kind: 'note' }],
        priceTag: bi(`Preis: ${price} Fr. • Bezahlt mit:`, `Price: ${price} Fr. • Paid with:`),
        alwaysShow: true,
      },
    });
  }

  if (diff >= 2 && roll < 0.68) {
    const fr = randInt(1, 9);
    if (Math.random() < 0.6) {
      const rp = pickRandom([5, 10, 20, 25, 45, 50, 75, 80, 95]);
      return g3Problem(diff, 'money1000', {
        unitSuffix: 'Rp.',
        prompt: bi('Rechne in Rappen (Rp.) um!', 'Convert into Rappen (Rp.)!'),
        displayEquation: `${fr} Fr. ${rp} Rp. = ?`,
        questionText: `${fr} Fr. ${rp} Rp. in Rp.`,
        correctAnswer: String(fr * 100 + rp),
        visual: strategyVisual(bi('Umrechnung Franken → Rappen', 'Francs → Rappen'), [
          bi('1 Fr. = 100 Rp.'),
          bi(`${fr} Fr. = ${fr * 100} Rp., plus ${rp} Rp.`),
        ]),
      });
    }
    const totalRp = fr * 100;
    return g3Problem(diff, 'money1000', {
      maxDigits: 3,
      unitSuffix: 'Fr.',
      prompt: bi('Wie viele Franken (Fr.) sind das?', 'How many Swiss Francs (Fr.) is this?'),
      displayEquation: `${totalRp} Rp. = ?`,
      questionText: `${totalRp} Rp. in Fr.`,
      correctAnswer: String(fr),
      visual: strategyVisual(bi('Umrechnung Rappen → Franken', 'Rappen → Francs'), [bi('100 Rp. = 1 Fr.')]),
    });
  }

  const notePool = diff === 1 ? [50, 20, 10] : [200, 100, 50, 20, 10];
  const maxTotal = diff === 1 ? 100 : 950;
  const items: { value: number; unit: 'Fr.' | 'Rp.'; kind: 'note' | 'coin' }[] = [];
  let total = 0;
  const addBatch = (count: number, pool: number[], kind: 'note' | 'coin') => {
    for (let i = 0; i < count; i++) {
      const v = pickRandom(pool);
      if (total + v <= maxTotal) {
        items.push({ value: v, unit: 'Fr.', kind });
        total += v;
      }
    }
  };
  addBatch(randInt(2, diff === 1 ? 3 : 4), notePool, 'note');
  addBatch(randInt(1, 3), [5, 2, 1], 'coin');
  if (items.length === 0) {
    items.push({ value: 20, unit: 'Fr.', kind: 'note' }, { value: 5, unit: 'Fr.', kind: 'coin' });
    total = 25;
  }
  items.sort((a, b) => b.value - a.value);
  return g3Problem(diff, 'money1000', {
    unitSuffix: 'Fr.',
    prompt: bi('Zähle die Schweizer Noten und Münzen zusammen!', 'Add up the Swiss banknotes and coins!'),
    questionText: `Geld: ${items.map((i) => `${i.value} Fr.`).join(' + ')}`,
    correctAnswer: String(total),
    visual: { type: 'swissMoneyMixed', items, alwaysShow: true },
  });
}

const UNIT_CONVERSIONS: {
  big: string;
  small: string;
  factor: number;
  maxBig: number;
  rule: LocalizedString;
  parts: number[];
  diff1: boolean;
  diff2: boolean;
  subValues?: number[] | [number, number];
}[] = [
  { big: 'm', small: 'cm', factor: 100, maxBig: 8, rule: bi('1 m = 100 cm'), parts: [5, 15, 25, 40, 65, 80], diff1: true, diff2: true, subValues: [15, 85] },
  { big: 'cm', small: 'mm', factor: 10, maxBig: 9, rule: bi('1 cm = 10 mm'), parts: [], diff1: true, diff2: false },
  { big: 'l', small: 'dl', factor: 10, maxBig: 6, rule: bi('1 Liter (l) = 10 Deziliter (dl)', '1 liter (l) = 10 deciliters (dl)'), parts: [1, 2, 3, 4, 5, 6, 7, 8, 9], diff1: true, diff2: true },
  { big: 'kg', small: 'g', factor: 1000, maxBig: 4, rule: bi("1 kg = 1'000 g", '1 kg = 1,000 g'), parts: [50, 200, 350, 500, 750], diff1: true, diff2: true, subValues: [150, 250, 350, 400, 650, 750] },
  { big: 'km', small: 'm', factor: 1000, maxBig: 4, rule: bi("1 km = 1'000 m", '1 km = 1,000 m'), parts: [50, 120, 250, 400, 750], diff1: false, diff2: true },
];

function generateMeasures(diff: Difficulty): Problem {
  const roll = Math.random();

  if (roll < 0.38) {
    if (diff === 1) {
      const hour = randInt(1, 11);
      const mins = pickRandom([0, 15, 30, 45, 10, 20, 25, 35, 40, 50]);
      const correct = `${pad2(hour)}:${pad2(mins)}`;
      const distractors = new Set<string>([correct]);
      const shifts = [
        [hour, (mins + 15) % 60],
        [hour, (60 - mins) % 60],
        [(hour % 12) + 1, mins],
        [Math.max(1, Math.round(mins / 5) || 12), (hour * 5) % 60],
      ];
      for (const [h, m] of shifts) if (distractors.size < 4) distractors.add(`${pad2(h)}:${pad2(m)}`);
      while (distractors.size < 4) distractors.add(`${pad2(randInt(1, 12))}:${pad2(randInt(0, 11) * 5)}`);
      const choices: ChoiceOption[] = Array.from(distractors)
        .sort()
        .map((val) => ({ value: val, label: bi(`${val} Uhr`, val) }));
      return g3Problem(diff, 'measures', {
        inputType: 'choice',
        maxDigits: undefined,
        prompt: bi('Welche Uhrzeit zeigt diese Uhr?', 'What time does this clock show?'),
        questionText: `Uhrzeit ablesen: ${correct}`,
        correctAnswer: correct,
        choices,
        visual: { type: 'analogClock', hours: hour, minutes: mins, alwaysShow: true },
      });
    }

    const startH = randInt(8, 16);
    const startM = randInt(1, 10) * 5;
    const durationMin = (diff === 2 ? randInt(3, 11) : randInt(13, 25)) * 5;
    const totalEnd = startH * 60 + startM + durationMin;
    const [endH, endM] = [Math.floor(totalEnd / 60), totalEnd % 60];
    const [startStr, endStr] = [`${pad2(startH)}:${pad2(startM)}`, `${pad2(endH)}:${pad2(endM)}`];
    return g3Problem(diff, 'measures', {
      maxDigits: 3,
      unitSuffix: 'min',
      prompt: bi(
        'Wie viele Minuten vergehen von der Startzeit bis zur Endzeit?',
        'How many minutes pass from the start time to the end time?'
      ),
      displayEquation: bi(`${startStr} Uhr → ${endStr} Uhr = ?`, `${startStr} → ${endStr} = ?`),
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
            ? bi(`Tipp: Gleiche Stunde – rechne ${endM} − ${startM} min!`, `Hint: Same hour – calculate ${endM} − ${startM} min!`)
            : bi(
                `Tipp: Zuerst bis zur vollen Stunde (${60 - startM} min), dann weiter!`,
                `Hint: First jump to the next full hour (${60 - startM} min), then add the rest!`
              ),
        alwaysShow: true,
      },
    });
  }

  if (diff === 3 && roll < 0.58) {
    const kind = pickRandom(['weight', 'length', 'time', 'volume'] as const);
    let spec: { left: number; right: number; leftLabel: string; rightLabel: string; unit: string; rule: LocalizedString };
    if (kind === 'weight') {
      const kg = randInt(1, 3);
      const g = pickRandom([50, 80, 200, 250, 500, 750]);
      const left = kg * 1000 + g;
      const right = Math.min(5000, pickRandom([left, kg * 1000 + g * 10, left + 100]));
      spec = { left, right: right === 5000 ? left - 50 : right, leftLabel: `${kg} kg ${g} g`, rightLabel: `${formatChNumber(right === 5000 ? left - 50 : right, 'de')} g`, unit: 'g', rule: bi("1 kg = 1'000 g", '1 kg = 1,000 g') };
    } else if (kind === 'length') {
      const m = randInt(1, 5);
      const cm = pickRandom([5, 8, 25, 40, 60]);
      const left = m * 100 + cm;
      let right = pickRandom([left, m * 100 + cm * 10, left + 15]);
      if (right > 999) right = left - 10;
      spec = { left, right, leftLabel: `${m} m ${cm} cm`, rightLabel: `${right} cm`, unit: 'cm', rule: bi('1 m = 100 cm') };
    } else if (kind === 'volume') {
      const l = randInt(1, 4);
      const dl = randInt(1, 9);
      const left = l * 10 + dl;
      const right = left + pickRandom([-2, 0, 2, 5]);
      spec = { left, right, leftLabel: `${l} l ${dl} dl`, rightLabel: `${right} dl`, unit: 'dl', rule: bi('1 l = 10 dl') };
    } else {
      const h = randInt(1, 2);
      const m = pickRandom([10, 15, 20, 25, 30, 45]);
      const left = h * 60 + m;
      const right = pickRandom([left, h * 100 + m, left + 10, left - 10]);
      spec = { left, right, leftLabel: `${h} h ${m} min`, rightLabel: `${right} min`, unit: 'min', rule: bi('1 h = 60 min') };
    }
    return makeCompareProblem(
      diff,
      'measures',
      bi('Vergleiche die beiden Grössen!', 'Compare the two measurements!'),
      spec.left,
      spec.right,
      spec.leftLabel,
      spec.rightLabel,
      strategyVisual(bi('Masseinheit umrechnen', 'Unit conversion'), [
        spec.rule,
        bi(
          `Links umgerechnet: ${formatChNumber(spec.left, 'de')} ${spec.unit}`,
          `Left side converted: ${formatChNumber(spec.left, 'en')} ${spec.unit}`
        ),
      ])
    );
  }

  // Direct unit conversions & complements
  const pool = UNIT_CONVERSIONS.filter((u) => (diff === 1 ? u.diff1 : u.diff2));
  const useSub = diff >= 2 && Math.random() < 1 / 3;
  let eq: string;
  let ans: number;
  let unit: string;
  let rule: LocalizedString;
  let step: LocalizedString;

  if (useSub) {
    const u = pickRandom(pool.filter((x) => x.subValues));
    const sub = u.subValues!.length === 2 ? randInt(u.subValues![0], u.subValues![1]) : pickRandom(u.subValues!);
    ans = u.factor - sub;
    eq = `1 ${u.big} − ${sub} ${u.small} = ?`;
    unit = u.small;
    rule = u.rule;
    step = bi(
      `${formatChNumber(u.factor, 'de')} ${u.small} − ${sub} ${u.small} = ${ans} ${u.small}`,
      `${formatChNumber(u.factor, 'en')} ${u.small} − ${sub} ${u.small} = ${ans} ${u.small}`
    );
  } else {
    const u = pickRandom(pool);
    const bigVal = randInt(1, diff === 1 && u.big === 'kg' ? 5 : u.maxBig);
    const part = diff === 1 ? 0 : pickRandom(u.parts);
    ans = bigVal * u.factor + part;
    eq = part ? `${bigVal} ${u.big} ${part} ${u.small} = ?` : `${bigVal} ${u.big} = ?`;
    unit = u.small;
    rule = u.rule;
    step = part
      ? bi(`${bigVal * u.factor} ${u.small} + ${part} ${u.small} = ${ans} ${u.small}`)
      : bi(
          `${bigVal} · ${formatChNumber(u.factor, 'de')} ${u.small} = ${ans} ${u.small}`,
          `${bigVal} · ${formatChNumber(u.factor, 'en')} ${u.small} = ${ans} ${u.small}`
        );
  }

  return g3Problem(diff, 'measures', {
    maxDigits: 5,
    unitSuffix: unit,
    prompt: bi(`Rechne in ${unit} um!`, `Convert into ${unit}!`),
    displayEquation: eq,
    questionText: `${eq} ${unit}`,
    correctAnswer: String(ans),
    visual: strategyVisual(bi('Merkregel Grössen', 'Unit conversion rule'), [rule, step]),
  });
}

const SOLID_DEFS: Record<
  SolidKind,
  { label: LocalizedString; articleDe: 'ein' | 'eine'; faces: number; edges: number; vertices: number; desc: LocalizedString }
> = {
  cube: {
    label: bi('Würfel', 'Cube'),
    articleDe: 'ein',
    faces: 6,
    edges: 12,
    vertices: 8,
    desc: bi(
      'Ich habe 6 gleich grosse quadratische Flächen, 12 Kanten und 8 Ecken.',
      'I have 6 equal square faces, 12 edges, and 8 vertices.'
    ),
  },
  cuboid: {
    label: bi('Quader', 'Cuboid'),
    articleDe: 'ein',
    faces: 6,
    edges: 12,
    vertices: 8,
    desc: bi(
      'Ich habe 6 rechteckige Flächen, 12 Kanten und 8 Ecken.',
      'I have 6 rectangular faces, 12 edges, and 8 vertices.'
    ),
  },
  pyramid: {
    label: bi('Pyramide', 'Square Pyramid'),
    articleDe: 'eine',
    faces: 5,
    edges: 8,
    vertices: 5,
    desc: bi(
      'Ich habe 1 quadratische Grundfläche, 4 Dreiecke, 8 Kanten und 5 Ecken.',
      'I have 1 square base, 4 triangles, 8 edges, and 5 vertices.'
    ),
  },
  cylinder: {
    label: bi('Zylinder', 'Cylinder'),
    articleDe: 'ein',
    faces: 3,
    edges: 2,
    vertices: 0,
    desc: bi(
      'Ich habe 2 runde Kreisflächen, 1 gekrümmte Mantelfläche und 0 Ecken.',
      'I have 2 flat circular faces, 1 curved surface, and 0 vertices.'
    ),
  },
  cone: {
    label: bi('Kegel', 'Cone'),
    articleDe: 'ein',
    faces: 2,
    edges: 1,
    vertices: 1,
    desc: bi(
      'Ich habe 1 Kreisfläche unten und 1 Spitze oben.',
      'I have 1 flat circular base and 1 apex at the top.'
    ),
  },
  sphere: {
    label: bi('Kugel', 'Sphere'),
    articleDe: 'eine',
    faces: 1,
    edges: 0,
    vertices: 0,
    desc: bi(
      'Ich bin ganz rund und habe 0 Ecken und 0 Kanten.',
      'I am completely round with 0 vertices and 0 edges.'
    ),
  },
};

const SYMMETRY_SHAPES: { shape: SymmetryShapeKind; axes: number; name: LocalizedString }[] = [
  { shape: 'butterfly', axes: 1, name: bi('Schmetterling', 'Butterfly') },
  { shape: 'heart', axes: 1, name: bi('Herz', 'Heart') },
  { shape: 'arrow', axes: 1, name: bi('Pfeil', 'Arrow') },
  { shape: 'isoscelesTriangle', axes: 1, name: bi('Gleichschenkliges Dreieck', 'Isosceles triangle') },
  { shape: 'rectangle', axes: 2, name: bi('Rechteck', 'Rectangle') },
  { shape: 'equilateralTriangle', axes: 3, name: bi('Gleichseitiges Dreieck', 'Equilateral triangle') },
  { shape: 'square', axes: 4, name: bi('Quadrat', 'Square') },
  { shape: 'parallelogram', axes: 0, name: bi('Parallelogramm', 'Parallelogram') },
];

const PROP_LABELS = {
  vertices: bi('Ecken', 'vertices (corners)'),
  edges: bi('Kanten', 'edges'),
  faces: bi('Flächen', 'faces'),
};

const DICE_ORIENTATIONS: [number, number, number][] = [
  [1, 2, 3], [2, 3, 1], [3, 1, 2], [6, 5, 4], [5, 4, 6], [4, 6, 5], [2, 6, 3], [5, 1, 4],
];

function generateGeometry(diff: Difficulty): Problem {
  const roll = Math.random();

  if (roll < 0.35) {
    const allSolids = Object.keys(SOLID_DEFS) as SolidKind[];
    if (diff === 1 || diff === 3) {
      const pool: SolidKind[] = diff === 1 ? allSolids : ['cube', 'pyramid', 'cylinder', 'sphere'];
      const target = pickRandom(pool);
      const picked = diff === 1 ? [target] : [...pool];
      while (picked.length < 4) {
        const cand = pickRandom(allSolids);
        if (!picked.includes(cand)) picked.push(cand);
      }
      if (diff === 1) picked.sort();
      return g3Problem(diff, 'geometry', {
        inputType: 'choice',
        maxDigits: undefined,
        prompt:
          diff === 1
            ? bi('Wie heisst dieser geometrische Körper?', 'What is the name of this 3D solid?')
            : bi('Körper-Rätsel: Welcher Körper wird beschrieben?', '3D Solid Riddle: Which solid is described?'),
        ...(diff === 3 ? { storyText: bi(`«${SOLID_DEFS[target].desc.de}»`, `"${SOLID_DEFS[target].desc.en}"`) } : {}),
        questionText: `${diff === 1 ? 'Körper erkennen' : 'Körper-Rätsel'}: ${SOLID_DEFS[target].label.de}`,
        correctAnswer: target,
        expectedAnswerDisplay: SOLID_DEFS[target].label,
        choices: picked.map((s) => ({ value: s, label: SOLID_DEFS[s].label })),
        visual: { type: 'geometryVisual', variant: 'solid', solid: target, alwaysShow: diff === 1 },
      });
    }

    const target = pickRandom(['cube', 'cuboid', 'pyramid', 'cylinder'] as const);
    const prop = pickRandom(['vertices', 'edges', 'faces'] as const);
    const def = SOLID_DEFS[target];
    return g3Problem(diff, 'geometry', {
      maxDigits: 2,
      prompt: bi(
        `Wie viele ${PROP_LABELS[prop].de} hat ${def.articleDe} ${def.label.de}?`,
        `How many ${PROP_LABELS[prop].en} does a ${def.label.en.toLowerCase()} have?`
      ),
      questionText: `${def.label.de}: ${PROP_LABELS[prop].de}`,
      correctAnswer: String(def[prop]),
      visual: { type: 'geometryVisual', variant: 'solid', solid: target, alwaysShow: true },
    });
  }

  if (roll < 0.63) {
    const item = pickRandom(
      diff === 1 ? SYMMETRY_SHAPES.filter((s) => s.axes === 1 || s.shape === 'square') : SYMMETRY_SHAPES
    );
    return g3Problem(diff, 'geometry', {
      maxDigits: 2,
      prompt: bi(
        `Achsensymmetrie (${item.name.de}): Wie viele Symmetrieachsen hat diese Figur?`,
        `Line symmetry (${item.name.en}): How many lines of symmetry does this shape have?`
      ),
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
    });
  }

  if (roll < 0.81) {
    const [top, front, right] = pickRandom(DICE_ORIENTATIONS);
    const bottom = 7 - top;
    const isHard = diff === 3;
    return g3Problem(diff, 'geometry', {
      maxDigits: 2,
      prompt: isHard
        ? bi(
            `Kopfgeometrie am Spielwürfel: Oben liegt die ${top}, vorne die ${front}. Wie viele Augen liegen UNTEN und HINTEN zusammen?`,
            `Dice geometry: ${top} is on top and ${front} is in front. What is the sum of the BOTTOM and BACK faces together?`
          )
        : bi(
            `Kopfgeometrie am Spielwürfel: Oben liegt die ${top}. Welche Augenzahl liegt ganz unten?`,
            `Dice mental geometry: ${top} is on top. Which number is on the bottom face?`
          ),
      questionText: isHard
        ? `Spielwürfel (oben ${top}, vorne ${front}): unten + hinten`
        : `Spielwürfel: Oben ${top}, unten ?`,
      correctAnswer: String(isHard ? bottom + (7 - front) : bottom),
      visual: { type: 'geometryVisual', variant: 'dice', top, front, right, alwaysShow: true },
    });
  }

  const stacks =
    diff === 1
      ? [[randInt(1, 3), randInt(1, 2)], [randInt(0, 1), randInt(0, 1)]]
      : diff === 2
        ? [[randInt(2, 3), randInt(1, 3)], [randInt(1, 2), randInt(0, 2)]]
        : [[randInt(2, 4), randInt(2, 3), randInt(1, 3)], [randInt(1, 2), randInt(1, 2), randInt(0, 2)]];
  const totalCubes = stacks.flat().reduce((s, v) => s + v, 0);
  return g3Problem(diff, 'geometry', {
    maxDigits: 2,
    prompt: bi(
      'Würfelgebäude: Aus wie vielen kleinen Würfeln besteht dieses Bauwerk?',
      'Cube building: How many unit cubes make up this structure?'
    ),
    questionText: `Würfelgebäude (${totalCubes} Würfel)`,
    correctAnswer: String(totalCubes),
    visual: { type: 'geometryVisual', variant: 'cubeBuilding', stacks, alwaysShow: true },
  });
}

function generatePatterns(diff: Difficulty): Problem {
  if (Math.random() < 0.52) {
    const b0 = diff === 1 ? randInt(1, 6) * 10 : diff === 2 ? randInt(25, 140) : randInt(45, 220);
    const b1 = diff === 1 ? randInt(1, 6) * 10 : diff === 2 ? randInt(20, 130) : randInt(35, 190);
    const b2 = diff === 1 ? randInt(1, 6) * 10 : diff === 2 ? randInt(15, 120) : randInt(30, 210);
    const [m0, m1] = [b0 + b1, b1 + b2];
    const top = m0 + m1;
    const vals = [b0, b1, b2, m0, m1, top];

    const [missingIndex, cells]: [number, [string, string, string, string, string, string]] =
      diff === 1
        ? [5, [String(b0), String(b1), String(b2), String(m0), String(m1), '?']]
        : diff === 2
          ? Math.random() < 0.5
            ? [5, [String(b0), String(b1), String(b2), '', '', '?']]
            : [0, ['?', String(b1), String(b2), String(m0), String(m1), String(top)]]
          : Math.random() < 0.5
            ? [2, [String(b0), String(b1), '?', String(m0), '', String(top)]]
            : [1, [String(b0), '?', String(b2), '', '', String(top)]];

    return g3Problem(diff, 'patterns', {
      prompt: bi(
        'Zahlenmauer: Jeder Stein ist die Summe der zwei Steine darunter. Welche Zahl gehört ins «?»-Feld?',
        'Number pyramid: Each brick equals the sum of the two bricks below it. Find "?"!'
      ),
      questionText: `Zahlenmauer: [${cells.map((c) => c || '·').join(', ')}]`,
      correctAnswer: String(vals[missingIndex]),
      visual: { type: 'numberPyramid', cells, missingIndex, alwaysShow: true },
    });
  }

  let seq: number[];
  let ans: number;
  let ruleHint: LocalizedString;
  if (diff <= 2) {
    const step = pickRandom(diff === 1 ? [10, 20, 25, 50, 100] : [15, 25, 35, 45, 60, 75]);
    const asc = Math.random() < (diff === 1 ? 0.65 : 0.55);
    const start =
      diff === 1 ? (asc ? randInt(1, 5) : randInt(6, 10)) * step : asc ? randInt(80, 420) : randInt(520, 920);
    const d = asc ? step : -step;
    seq = [0, 1, 2, 3].map((i) => start + i * d);
    ans = start + 4 * d;
    const stepText = asc ? `+${step}` : `−${step}`;
    ruleHint = bi(diff === 1 ? `Immer ${stepText}` : `Regel: Immer ${stepText}`, `Rule: ${stepText} each step`);
  } else if (Math.random() < 0.5) {
    const start = pickRandom([12, 15, 20, 25, 30, 40]);
    seq = [start, start * 2, start * 4, start * 8];
    ans = start * 16;
    ruleHint = bi('Regel: Jede Zahl wird verdoppelt (· 2)', 'Rule: Each number is doubled (· 2)');
  } else {
    const unit = pickRandom([10, 15, 20, 25]);
    const start = randInt(50, 300);
    seq = [start, start + unit, start + 3 * unit, start + 6 * unit];
    ans = start + 10 * unit;
    ruleHint = bi(
      `Wachsende Sprünge: +${unit}, +${2 * unit}, +${3 * unit}, +${4 * unit}`,
      `Growing jumps: +${unit}, +${2 * unit}, +${3 * unit}, +${4 * unit}`
    );
  }
  const eq = `${seq.join(', ')}, __`;
  return g3Problem(diff, 'patterns', {
    prompt: bi(
      'Zahlenfolge: Entdecke die Regel und setze fort!',
      'Number sequence: Spot the pattern and find the next number!'
    ),
    displayEquation: eq,
    questionText: `Folge: ${eq}`,
    correctAnswer: String(ans),
    visual: strategyVisual(bi('Muster in der Zahlenfolge', 'Sequence pattern'), [ruleHint]),
  });
}

function generateWordData(diff: Difficulty): Problem {
  if (Math.random() < 0.5) {
    const stepY = diff === 1 ? 5 : 10;
    const maxY = stepY * 6;
    const barStep = stepY / (diff === 1 ? 1 : 2);
    const vals = [randInt(2, 5), randInt(3, 6), randInt(1, 5), randInt(2, 6)].map((k) => k * barStep);
    if (vals[0] === vals[2]) vals[2] += vals[2] + barStep <= maxY ? barStep : -barStep;
    const bars = [
      { label: bi('Äpfel', 'Apples'), value: vals[0], color: '#ef4444' },
      { label: bi('Beeren', 'Berries'), value: vals[1], color: '#8b5cf6' },
      { label: bi('Birnen', 'Pears'), value: vals[2], color: '#10b981' },
      { label: bi('Trauben', 'Grapes'), value: vals[3], color: '#f59e0b' },
    ];
    const visual: VisualAid = {
      type: 'barChart',
      title: bi('Lieblingsfrüchte (Stimmen)', 'Favorite Fruits (Votes)'),
      bars,
      maxY,
      stepY,
      alwaysShow: true,
    };

    if (diff === 1) {
      const i = randInt(0, 3);
      const j = (i + randInt(1, 3)) % 4;
      return g3Problem(diff, 'worddata', {
        prompt: bi(
          `Säulendiagramm: Wie viele Stimmen haben ${bars[i].label.de} und ${bars[j].label.de} zusammen?`,
          `Bar chart: How many votes did ${bars[i].label.en} and ${bars[j].label.en} get together?`
        ),
        questionText: `Diagramm: ${bars[i].label.de} (${bars[i].value}) + ${bars[j].label.de} (${bars[j].value})`,
        correctAnswer: String(bars[i].value + bars[j].value),
        visual,
      });
    }
    if (diff === 2) {
      const [hi, lo] = bars[0].value >= bars[2].value ? [bars[0], bars[2]] : [bars[2], bars[0]];
      return g3Problem(diff, 'worddata', {
        prompt: bi(
          `Säulendiagramm: Wie viele Stimmen mehr haben ${hi.label.de} als ${lo.label.de}?`,
          `Bar chart: How many more votes did ${hi.label.en} receive than ${lo.label.en}?`
        ),
        questionText: `Diagramm Differenz: ${hi.label.de} − ${lo.label.de}`,
        correctAnswer: String(hi.value - lo.value),
        visual,
      });
    }
    return g3Problem(diff, 'worddata', {
      prompt: bi(
        'Säulendiagramm: Wie viele Stimmen wurden insgesamt abgegeben?',
        'Bar chart: How many votes were cast in total across all four bars?'
      ),
      questionText: `Diagramm Gesamt: ${vals.join(' + ')}`,
      correctAnswer: String(vals.reduce((s, v) => s + v, 0)),
      visual,
    });
  }

  if (diff === 1) {
    const packs = randInt(3, 8);
    const perPack = pickRandom([5, 6, 8, 10]);
    return g3Problem(diff, 'worddata', {
      prompt: bi('Löse die Rechengeschichte!', 'Solve the word problem!'),
      storyText: bi(
        `Für die Schulreise kauft die Lehrerin ${packs} Packungen Müesliriegel. In jeder Packung sind ${perPack} Riegel. Wie viele Riegel sind das zusammen?`,
        `For the class trip, the teacher buys ${packs} packs of granola bars. Each pack holds ${perPack} bars. How many bars are there in total?`
      ),
      questionText: `Sachaufgabe: ${packs} · ${perPack} Riegel`,
      correctAnswer: String(packs * perPack),
      visual: strategyVisual(bi('Rechnung finden', 'Find the equation'), [
        bi(`${packs} Packungen mit je ${perPack} Stück → ${packs} · ${perPack}`, `${packs} packs of ${perPack} → ${packs} · ${perPack}`),
      ]),
    });
  }

  if (diff === 2) {
    const pagesTotal = randInt(15, 28) * 10;
    const read1 = randInt(3, 6) * 10;
    const read2 = randInt(25, 65);
    return g3Problem(diff, 'worddata', {
      prompt: bi('Löse die zweischrittige Sachaufgabe!', 'Solve the two-step word problem!'),
      storyText: bi(
        `Leons Buch hat ${pagesTotal} Seiten. Am Samstag liest er ${read1} Seiten und am Sonntag nochmals ${read2} Seiten. Wie viele Seiten bleiben noch übrig?`,
        `Leon's book has ${pagesTotal} pages. On Saturday he reads ${read1} pages, and on Sunday another ${read2} pages. How many pages are left?`
      ),
      questionText: `Sachaufgabe Buch: ${pagesTotal} − ${read1} − ${read2}`,
      correctAnswer: String(pagesTotal - read1 - read2),
      visual: strategyVisual(bi('Zwei Rechenschritte', 'Two-step strategy'), [
        bi(`1) Gelesene Seiten: ${read1} + ${read2} = ${read1 + read2}`, `1) Pages read: ${read1} + ${read2} = ${read1 + read2}`),
        bi(`2) Übrig: ${pagesTotal} − ${read1 + read2}`, `2) Remaining: ${pagesTotal} − ${read1 + read2}`),
      ]),
    });
  }

  const kids = randInt(4, 9);
  const ticketPrice = randInt(6, 9);
  const adultPrice = pickRandom([14, 16, 18]);
  const cost = kids * ticketPrice + adultPrice;
  return g3Problem(diff, 'worddata', {
    unitSuffix: 'Fr.',
    prompt: bi(
      'Sachaufgabe mit Franken: Wie viel Rückgeld gibt es?',
      'Swiss Francs word problem: How much change is left?'
    ),
    storyText: bi(
      `Im Zoo kostet ein Kinderbillett ${ticketPrice} Fr. und ein Erwachsenenbillett ${adultPrice} Fr. Ein Vater kauft Billette für ${kids} Kinder und sich selbst und bezahlt mit einer 100-Fr.-Note. Wie viel Rückgeld erhält er?`,
      `At the zoo, a child ticket costs ${ticketPrice} Fr. and an adult ticket costs ${adultPrice} Fr. A father buys tickets for ${kids} children and himself, paying with a 100 Fr. note. How much change does he get?`
    ),
    questionText: `Sachaufgabe Zoo: 100 − (${kids}·${ticketPrice} + ${adultPrice})`,
    correctAnswer: String(100 - cost),
    visual: strategyVisual(bi('Schritt für Schritt', 'Step by step'), [
      bi(`1) Kinderbillette: ${kids} · ${ticketPrice} Fr. = ${kids * ticketPrice} Fr.`, `1) Child tickets: ${kids} · ${ticketPrice} Fr. = ${kids * ticketPrice} Fr.`),
      bi(`2) Gesamtpreis: ${kids * ticketPrice} Fr. + ${adultPrice} Fr. = ${cost} Fr.`, `2) Total cost: ${kids * ticketPrice} Fr. + ${adultPrice} Fr. = ${cost} Fr.`),
      bi(`3) Rückgeld: 100 Fr. − ${cost} Fr.`, `3) Change: 100 Fr. − ${cost} Fr.`),
    ]),
  });
}

function generateG3Problem(config: G3ModuleConfig): Problem {
  const topic = pickRandom(config.enabledTopics.length > 0 ? config.enabledTopics : DEFAULT_G3_CORE_TOPICS);
  const diff = config.difficulty;
  switch (topic) {
    case 'placevalue':
      return generatePlaceValue(diff);
    case 'addsub1000':
      return generateAddSub1000(diff);
    case 'multiply':
      return generateMultiply(diff, config.timesTables);
    case 'divide':
      return generateDivide(diff, config.timesTables, config.allowRemainders);
    case 'money1000':
      return generateMoney1000(diff);
    case 'measures':
      return generateMeasures(diff);
    case 'geometry':
      return generateGeometry(diff);
    case 'patterns':
      return generatePatterns(diff);
    case 'worddata':
      return generateWordData(diff);
  }
}

export const mathGrade3Module: CurriculumModule<G3ModuleConfig, G3CategoryKey> = {
  id: 'math-g3',
  subject: 'math',
  grade: 3,
  zyklus: 2,
  subjectLabel: bi('Mathematik', 'Mathematics'),
  gradeLabel: bi('3. Klasse', '3rd Grade'),
  subtitle: bi('3. Klasse • Lehrplan 21', '3rd Grade • Swiss Lehrplan 21'),
  hintButtonLabel: bi('Tipp & Rechenhilfe', 'Hint & Visual Aid'),
  retryHintMessage: bi(
    'Fast! Schau dir die Rechenhilfe an und versuche es noch einmal.',
    'Almost! Check the visual helper and try again.'
  ),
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
