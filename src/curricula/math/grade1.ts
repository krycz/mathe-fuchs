import * as v from 'valibot';
import {
  DEFAULT_G1_CONFIG,
  G1_CATEGORY_KEYS,
  G1ModuleConfigSchema,
  type ChildProfile,
  type G1CategoryKey,
  type G1ModuleConfig,
  type Problem,
} from '../../types';
import {
  bi,
  buildDoubleHalfProblem,
  formatMissingEq,
  makeCompareProblem,
  makeProblemBuilder,
  pickMoneyItems,
  pickRandom,
  randInt,
  type CurriculumModule,
  type TopicDefinition,
} from '../types';
import data from './grade1.data.json';

export const G1_TOPICS = data.topics as unknown as readonly TopicDefinition<G1CategoryKey>[];
const PROMPTS = data.prompts;
const build = makeProblemBuilder<G1CategoryKey>('math-g1', 1, 3);

export function resolveG1Config(child: ChildProfile): G1ModuleConfig {
  const parsed = v.safeParse(G1ModuleConfigSchema, child.moduleSettings?.['math-g1']);
  if (parsed.success) return { ...parsed.output, enabledTopics: [...parsed.output.enabledTopics] };
  const activeFromLegacy = G1_CATEGORY_KEYS.filter((k) => child.settings.categories[k]);
  return {
    difficulty: child.settings.difficulty,
    allowBridging: child.settings.allowBridging,
    enabledTopics: activeFromLegacy.length > 0 ? activeFromLegacy : ['addsub'],
  };
}

function generateG1Problem(config: G1ModuleConfig): Problem {
  const category = pickRandom(config.enabledTopics.length > 0 ? config.enabledTopics : (['addsub'] as const));
  const diff = config.difficulty;
  const allowBridging = diff === 1 ? false : diff === 3 ? true : config.allowBridging;

  if (category === 'counting') {
    const count = randInt(diff === 1 ? 1 : 6, diff === 1 ? 10 : 20);
    return build(diff, category, {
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
    const leftMissing = diff === 3 && Math.random() < 0.4;
    const bond = leftMissing
      ? formatMissingEq(missing, '+', a, target, 'left')
      : formatMissingEq(a, '+', missing, target, 'right');
    return build(diff, category, {
      prompt: target === 10 ? PROMPTS.bonds10 : PROMPTS.bonds20,
      displayEquation: bond.eq,
      questionText: bond.questionText,
      correctAnswer: bond.answer,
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
    const { eq, questionText, answer } = formatMissingEq(a, op, b, ans, isMissing ? 'right' : 'none');
    return build(diff, category, {
      prompt: isMissing ? PROMPTS.addsubMissing : PROMPTS.addsub,
      displayEquation: eq,
      questionText,
      correctAnswer: answer,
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
    const isDouble = Math.random() < 0.5;
    const displayed = isDouble ? val : val * 2;
    return buildDoubleHalfProblem(
      build,
      diff,
      category,
      val,
      isDouble,
      { double: PROMPTS.double, half: PROMPTS.half },
      isDouble ? bi(`${val} + ${val} = ?`) : bi(`½ von ${displayed} = ?`, `½ of ${displayed} = ?`),
      displayed,
      isDouble
        ? { type: 'doubleRows', base: val, alwaysShow: diff === 1 }
        : { type: 'halfRows', full: displayed, half: val, alwaysShow: diff === 1 }
    );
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
    return makeCompareProblem(
      build,
      diff,
      category,
      PROMPTS.compare,
      leftVal,
      rightVal,
      leftLabel,
      String(rightVal),
      { type: 'compareBars', leftVal, rightVal, alwaysShow: diff === 1 }
    );
  }

  const useRp = diff >= 2 && Math.random() < 0.4;
  const unit: 'Fr.' | 'Rp.' = useRp ? 'Rp.' : 'Fr.';
  const { items, total } = pickMoneyItems(
    useRp
      ? [{ count: 4, pool: [50, 20, 10].map((value) => ({ value })) }]
      : [{ count: diff === 1 ? 4 : 6, pool: [5, 2, 1].map((value) => ({ value })), fill: { value: 1 } }],
    useRp ? 100 : diff === 1 ? 10 : 20,
    (useRp ? [20, 10] : [2, 1]).map((value) => ({ value }))
  );
  const coins = items.map((i) => i.value);
  return build(diff, 'money', {
    prompt: useRp ? PROMPTS.moneyRp : PROMPTS.moneyFr,
    questionText: `Geld: ${coins.map((c) => `${c} ${unit}`).join(' + ')}`,
    correctAnswer: String(total),
    unitSuffix: unit,
    visual: { type: 'swissCoins', unit, coins, alwaysShow: true },
  });
}

export const mathGrade1Module: CurriculumModule<G1ModuleConfig, G1CategoryKey> = {
  id: 'math-g1',
  subject: 'math',
  grade: 1,
  zyklus: 1,
  subjectLabel: data.subjectLabel,
  gradeLabel: data.gradeLabel,
  subtitle: data.subtitle,
  hintButtonLabel: data.hintButtonLabel,
  retryHintMessage: data.retryHintMessage,
  topics: G1_TOPICS,
  levels: data.levels as CurriculumModule<G1ModuleConfig, G1CategoryKey>['levels'],
  defaultConfig: DEFAULT_G1_CONFIG,
  resolveConfig: resolveG1Config,
  generateProblem: generateG1Problem,
  level2Toggle: {
    titleKey: 'allowBridgingTitle',
    descKey: 'allowBridgingDesc',
    getChecked: (cfg) => cfg.allowBridging,
    setChecked: (cfg, allowBridging) => ({ ...cfg, allowBridging }),
  },
};
