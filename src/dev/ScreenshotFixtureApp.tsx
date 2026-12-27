import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import type { Timestamp } from 'firebase/firestore';
import { Header } from '../components/Header';
import { ParentPanel, type ChildCurriculumPatch } from '../components/ParentPanel';
import { PracticeView, type InputSlot } from '../components/PracticeView';
import { checkProblemAnswer, getChildModule } from '../curricula/registry';
import { TRANSLATIONS } from '../i18n';
import {
  DEFAULT_CHILD_SETTINGS,
  DEFAULT_G1_CONFIG,
  DEFAULT_G3_CORE_TOPICS,
  type AttemptLog,
  type ChildProfile,
  type FeedbackState,
  type GradeId,
  type Language,
  type Problem,
  type SubjectId,
  type TopicKey,
} from '../types';

type FixtureScenario =
  | 'practice-g1'
  | 'practice-g3'
  | 'parent-settings'
  | 'parent-progress';

function parseScenario(raw: string | null): FixtureScenario {
  switch (raw) {
    case 'practice-g3':
    case 'parent-settings':
    case 'parent-progress':
      return raw;
    default:
      return 'practice-g1';
  }
}

function parseLang(raw: string | null): Language {
  return raw === 'en' ? 'en' : 'de';
}

function makeTimestamp(daysAgo: number, hour = 16, minute = 15): Timestamp {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return {
    toDate: () => new Date(d.getTime()),
    toMillis: () => d.getTime(),
  } as unknown as Timestamp;
}

const DEMO_USER = {
  uid: 'demo-family',
  email: 'familie@example.ch',
  displayName: 'Familie',
} as User;

const INITIAL_CHILDREN: ChildProfile[] = [
  {
    id: 'child-lina',
    ownerId: 'demo-family',
    name: 'Lina',
    avatar: '🦊',
    subject: 'math',
    grade: 1,
    stars: 24,
    streak: 5,
    bestStreak: 9,
    settings: {
      difficulty: 2,
      allowBridging: true,
      categories: { ...DEFAULT_CHILD_SETTINGS.categories },
    },
    moduleSettings: {
      'math-g1': {
        difficulty: 2,
        allowBridging: true,
        enabledTopics: [...DEFAULT_G1_CONFIG.enabledTopics],
      },
    },
    createdAt: makeTimestamp(20, 9, 0),
    updatedAt: makeTimestamp(0, 15, 30),
  },
  {
    id: 'child-noah',
    ownerId: 'demo-family',
    name: 'Noah',
    avatar: '🦁',
    subject: 'math',
    grade: 3,
    stars: 47,
    streak: 8,
    bestStreak: 14,
    settings: {
      difficulty: 2,
      allowBridging: true,
      categories: { ...DEFAULT_CHILD_SETTINGS.categories },
    },
    moduleSettings: {
      'math-g3': {
        difficulty: 2,
        allowRemainders: true,
        enabledTopics: [...DEFAULT_G3_CORE_TOPICS],
        timesTables: [2, 5, 6, 7, 8, 9, 10],
      },
    },
    createdAt: makeTimestamp(30, 9, 0),
    updatedAt: makeTimestamp(0, 16, 10),
  },
];

const PROBLEM_G1: Problem = {
  id: 'fixture-g1-addsub',
  moduleId: 'math-g1',
  subject: 'math',
  grade: 1,
  category: 'addsub',
  difficulty: 2,
  inputType: 'number',
  prompt: {
    de: 'Rechne aus:',
    en: 'Calculate:',
  },
  displayEquation: '8 + 5 = ?',
  questionText: '8 + 5',
  correctAnswer: '13',
  maxDigits: 2,
  visual: {
    type: 'twentyFrame',
    primary: 8,
    secondary: 5,
    alwaysShow: false,
  },
};

const PROBLEM_G3_DIVIDE: Problem = {
  id: 'fixture-g3-divide',
  moduleId: 'math-g3',
  subject: 'math',
  grade: 3,
  category: 'divide',
  difficulty: 2,
  inputType: 'quotientRemainder',
  prompt: {
    de: 'Teile mit Rest:',
    en: 'Divide with remainder:',
  },
  displayEquation: '32 : 6 = ?',
  questionText: '32 : 6',
  correctAnswer: '5 R 2',
  expectedAnswerDisplay: {
    de: '5 Rest 2',
    en: '5 R 2',
  },
  expectedQuotient: 5,
  expectedRemainder: 2,
  maxDigits: 2,
  visual: {
    type: 'hundredArray',
    rows: 5,
    cols: 6,
    remainder: 2,
    alwaysShow: false,
  },
};

function makeAttempt(
  id: string,
  child: ChildProfile,
  daysAgo: number,
  category: TopicKey,
  question: string,
  expectedAnswer: string,
  firstTry: boolean,
  durationSec: number,
  hintUsed: boolean,
  minuteOffset: number
): AttemptLog {
  return {
    id,
    ownerId: 'demo-family',
    childId: child.id,
    childName: child.name,
    subject: 'math',
    grade: child.grade,
    category,
    difficulty: 2,
    question,
    expectedAnswer,
    firstTry,
    attemptsCount: firstTry ? 1 : 2,
    durationSec,
    hintUsed,
    createdAt: makeTimestamp(daysAgo, 16, 5 + minuteOffset),
  };
}

function buildInitialAttempts(): AttemptLog[] {
  const lina = INITIAL_CHILDREN[0];
  const noah = INITIAL_CHILDREN[1];
  const logs: AttemptLog[] = [
    // Noah — Grade 3, spanning days -9 through 0 across all 6 core topics
    // divide: 2/4 first-try (50%) -> triggers weak-spot banner (< 75% and >= 3 attempts)
    makeAttempt('n-01', noah, 0, 'divide', '32 : 6', '5 R 2', false, 16.4, true, 40),
    makeAttempt('n-02', noah, 0, 'multiply', '7 · 8', '56', true, 5.2, false, 35),
    makeAttempt('n-03', noah, 0, 'addsub1000', '340 + 280', '620', true, 9.8, false, 28),
    makeAttempt('n-04', noah, 0, 'placevalue', '4 H · 3 Z · 7 E', '437', true, 6.1, false, 20),

    makeAttempt('n-05', noah, 1, 'money1000', '20 Fr. − 13.50 Fr.', '6.50 Fr.', true, 12.6, false, 30),
    makeAttempt('n-06', noah, 1, 'measures', '14:15 → 14:50', '35 min', true, 11.4, false, 22),
    makeAttempt('n-07', noah, 1, 'multiply', '6 · 9', '54', true, 4.9, false, 15),

    makeAttempt('n-08', noah, 2, 'divide', '45 : 7', '6 R 3', false, 19.2, true, 25),
    makeAttempt('n-09', noah, 2, 'addsub1000', '720 − 150', '570', true, 8.5, false, 18),

    makeAttempt('n-10', noah, 3, 'placevalue', '640 + __ = 1000', '360', true, 7.9, false, 32),
    makeAttempt('n-11', noah, 3, 'multiply', '8 · 6', '48', false, 8.3, true, 20),
    makeAttempt('n-12', noah, 3, 'measures', '2 m 30 cm', '230 cm', true, 10.1, false, 10),

    makeAttempt('n-13', noah, 4, 'divide', '56 : 8', '7', true, 6.4, false, 28),
    makeAttempt('n-14', noah, 4, 'money1000', '50 Fr. − 38 Fr.', '12 Fr.', true, 7.6, false, 16),

    makeAttempt('n-15', noah, 5, 'addsub1000', '485 + 115', '600', false, 13.2, true, 22),
    makeAttempt('n-16', noah, 5, 'multiply', '9 · 5', '45', true, 4.4, false, 12),

    makeAttempt('n-17', noah, 6, 'placevalue', '3 H · 0 Z · 9 E', '309', true, 5.7, false, 30),
    makeAttempt('n-18', noah, 6, 'measures', '3 kg', '3000 g', true, 6.8, false, 19),

    makeAttempt('n-19', noah, 7, 'money1000', '10 Fr. − 4.20 Fr.', '5.80 Fr.', false, 15.1, true, 24),
    makeAttempt('n-20', noah, 7, 'multiply', '7 · 7', '49', true, 5.0, false, 11),

    makeAttempt('n-21', noah, 8, 'divide', '36 : 4', '9', true, 6.9, false, 20),
    makeAttempt('n-22', noah, 8, 'addsub1000', '290 + 410', '700', true, 7.2, false, 14),

    makeAttempt('n-23', noah, 9, 'placevalue', '520 + 80', '600', true, 5.9, false, 25),
    makeAttempt('n-24', noah, 9, 'measures', '4 l', '40 dl', false, 14.0, true, 12),

    // Lina — Grade 1, smaller set so "All children" view is populated too
    makeAttempt('l-01', lina, 0, 'addsub', '7 + 6', '13', true, 6.2, false, 18),
    makeAttempt('l-02', lina, 1, 'bonds', '6 + __ = 10', '4', true, 4.1, false, 14),
    makeAttempt('l-03', lina, 2, 'counting', '14 Punkte', '14', true, 5.3, false, 10),
    makeAttempt('l-04', lina, 3, 'doublehalf', '2 × 7', '14', true, 5.8, false, 8),
  ];

  return logs.sort((a, b) => {
    const ta = a.createdAt && typeof a.createdAt.toMillis === 'function' ? a.createdAt.toMillis() : 0;
    const tb = b.createdAt && typeof b.createdAt.toMillis === 'function' ? b.createdAt.toMillis() : 0;
    return tb - ta;
  });
}

export function ScreenshotFixtureApp() {
  const initialParams = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return {
      scenario: parseScenario(params.get('fixture')),
      lang: parseLang(params.get('lang')),
    };
  }, []);

  const { scenario } = initialParams;
  const isParent = scenario === 'parent-settings' || scenario === 'parent-progress';
  const initialChildId = scenario === 'practice-g1' ? 'child-lina' : 'child-noah';

  const [lang, setLang] = useState<Language>(initialParams.lang);
  const [mode, setMode] = useState<'practice' | 'parent'>(isParent ? 'parent' : 'practice');
  const [childrenList, setChildrenList] = useState<ChildProfile[]>(INITIAL_CHILDREN);
  const [selectedChildId, setSelectedChildId] = useState<string>(initialChildId);
  const [attempts, setAttempts] = useState<AttemptLog[]>(buildInitialAttempts);

  const selectedChild =
    childrenList.find((c) => c.id === selectedChildId) ?? childrenList[0];
  const activeModule = getChildModule(selectedChild);
  const t = TRANSLATIONS[lang];

  const problem = scenario === 'practice-g3' ? PROBLEM_G3_DIVIDE : PROBLEM_G1;
  const [userInput, setUserInput] = useState<string>(scenario === 'practice-g3' ? '5' : '');
  const [secondaryInput, setSecondaryInput] = useState<string>('');
  const [activeSlot, setActiveSlot] = useState<InputSlot>(
    scenario === 'practice-g3' ? 'secondary' : 'primary'
  );
  const [showHint, setShowHint] = useState<boolean>(true);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  useEffect(() => {
    document.documentElement.lang = t.htmlLang;
    document.title = `${t.appTitle} • ${activeModule.gradeLabel[lang]}`;
  }, [t.htmlLang, t.appTitle, activeModule, lang]);

  const handleDigit = (digit: string) => {
    if (feedback?.type === 'success') return;
    const maxDigits = problem.maxDigits ?? 4;
    if (problem.inputType === 'quotientRemainder' && activeSlot === 'secondary') {
      setSecondaryInput((prev) => (prev.length < maxDigits ? prev + digit : prev));
      return;
    }
    setUserInput((prev) => (prev.length < maxDigits ? prev + digit : prev));
  };

  const handleBackspace = () => {
    if (feedback?.type === 'success') return;
    if (problem.inputType === 'quotientRemainder' && activeSlot === 'secondary') {
      if (secondaryInput.length > 0) {
        setSecondaryInput((prev) => prev.slice(0, -1));
      } else {
        setActiveSlot('primary');
        setUserInput((prev) => prev.slice(0, -1));
      }
      return;
    }
    setUserInput((prev) => prev.slice(0, -1));
  };

  const handleSubmitAnswer = (overrideValue?: string) => {
    const primary = (overrideValue ?? userInput).trim();
    if (!primary) return;
    const ok = checkProblemAnswer(problem, primary, secondaryInput);
    if (ok) {
      setFeedback({
        type: 'success',
        message: t.avatarPraise[selectedChild.avatar] ?? t.greatJob[0],
        bonus: t.firstTryBonus,
      });
    } else {
      setFeedback({
        type: 'retry',
        message: activeModule.retryHintMessage[lang],
      });
      setShowHint(true);
    }
  };

  const handleAddChild = async (
    name: string,
    avatar: string,
    grade: GradeId = 1,
    subject: SubjectId = 'math'
  ): Promise<boolean> => {
    const id = `child-${Date.now()}`;
    const next: ChildProfile = {
      id,
      ownerId: 'demo-family',
      name: name.trim().slice(0, 40),
      avatar,
      subject,
      grade,
      stars: 0,
      streak: 0,
      bestStreak: 0,
      settings: { ...DEFAULT_CHILD_SETTINGS, categories: { ...DEFAULT_CHILD_SETTINGS.categories } },
      moduleSettings: {
        'math-g1': { ...DEFAULT_G1_CONFIG, enabledTopics: [...DEFAULT_G1_CONFIG.enabledTopics] },
      },
      createdAt: makeTimestamp(0, 12, 0),
      updatedAt: makeTimestamp(0, 12, 0),
    };
    setChildrenList((prev) => [...prev, next]);
    setSelectedChildId(id);
    return true;
  };

  const handleRenameChild = async (childId: string, name: string, avatar: string) => {
    setChildrenList((prev) =>
      prev.map((c) => (c.id === childId ? { ...c, name: name.trim().slice(0, 40), avatar } : c))
    );
  };

  const handleDeleteChild = async (childId: string) => {
    setChildrenList((prev) => (prev.length > 1 ? prev.filter((c) => c.id !== childId) : prev));
    setAttempts((prev) => prev.filter((a) => a.childId !== childId));
  };

  const handleUpdateChildCurriculum = async (childId: string, patch: ChildCurriculumPatch) => {
    setChildrenList((prev) =>
      prev.map((c) =>
        c.id === childId
          ? {
              ...c,
              subject: patch.subject,
              grade: patch.grade,
              settings: patch.settings,
              moduleSettings: patch.moduleSettings,
            }
          : c
      )
    );
  };

  const handleClearHistory = async (targetChildId: string | 'all') => {
    if (targetChildId === 'all') {
      setAttempts([]);
      return;
    }
    setAttempts((prev) => prev.filter((a) => a.childId !== targetChildId));
  };

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <Header
        lang={lang}
        t={t}
        mode={mode}
        user={DEMO_USER}
        childrenList={childrenList}
        selectedChild={selectedChild}
        syncStatus="synced"
        onToggleLang={() => setLang((prev) => (prev === 'de' ? 'en' : 'de'))}
        onToggleMode={() => setMode((prev) => (prev === 'practice' ? 'parent' : 'practice'))}
        onSelectChild={setSelectedChildId}
        onAddChild={handleAddChild}
        onSignIn={() => undefined}
        onSignOut={() => undefined}
      />

      <main className="flex flex-1 flex-col">
        {mode === 'practice' ? (
          <PracticeView
            lang={lang}
            t={t}
            child={selectedChild}
            problem={problem}
            userInput={userInput}
            secondaryInput={secondaryInput}
            activeSlot={activeSlot}
            showHint={showHint}
            feedback={feedback}
            submitting={false}
            onDigit={handleDigit}
            onBackspace={handleBackspace}
            onSelectSlot={setActiveSlot}
            onSubmitAnswer={(v) => handleSubmitAnswer(v)}
            onToggleHint={() => setShowHint((prev) => !prev)}
            onNextProblem={() => {
              setUserInput('');
              setSecondaryInput('');
              setFeedback(null);
            }}
          />
        ) : (
          <ParentPanel
            lang={lang}
            t={t}
            childrenList={childrenList}
            selectedChild={selectedChild}
            attempts={attempts}
            onSelectChild={setSelectedChildId}
            onUpdateChildCurriculum={handleUpdateChildCurriculum}
            onAddChild={handleAddChild}
            onRenameChild={handleRenameChild}
            onDeleteChild={handleDeleteChild}
            onClearHistory={handleClearHistory}
          />
        )}
      </main>
    </div>
  );
}
