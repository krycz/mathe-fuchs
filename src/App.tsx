import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type DocumentReference,
  type Timestamp,
} from 'firebase/firestore';
import { ExternalLink, LogIn, RotateCw } from 'lucide-react';
import { Header } from './components/Header';
import { ParentPanel, type ChildCurriculumPatch } from './components/ParentPanel';
import { PracticeView, type InputSlot } from './components/PracticeView';
import {
  checkProblemAnswer,
  generateProblemForChild,
  getChildModule,
} from './curricula/registry';
import {
  auth,
  db,
  getStandaloneUrl,
  handleFirestoreError,
  isEmbeddedIframe,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from './firebase';
import { TRANSLATIONS } from './i18n';
import {
  ALL_TIMES_TABLES,
  ALL_TOPIC_KEYS,
  DEFAULT_CHILD_SETTINGS,
  DEFAULT_G1_CONFIG,
  DEFAULT_G3_CONFIG,
  G1_CATEGORY_KEYS,
  G3_CATEGORY_KEYS,
  type AttemptLog,
  type CategoryMap,
  type ChildProfile,
  type Difficulty,
  type FeedbackState,
  type G1CategoryKey,
  type G3CategoryKey,
  type GradeId,
  type Language,
  type ModuleSettingsMap,
  type Problem,
  type SubjectId,
  type TimesTableNumber,
  type TopicKey,
} from './types';

function makeDefaultChildFields(
  ownerId: string,
  name: string,
  avatar = '🦊',
  grade: GradeId = 1,
  subject: SubjectId = 'math'
) {
  return {
    ownerId,
    name,
    avatar,
    subject,
    grade,
    stars: 0,
    streak: 0,
    bestStreak: 0,
    settings: {
      difficulty: DEFAULT_CHILD_SETTINGS.difficulty,
      allowBridging: DEFAULT_CHILD_SETTINGS.allowBridging,
      categories: { ...DEFAULT_CHILD_SETTINGS.categories },
    },
    moduleSettings: {
      'math-g1': { ...DEFAULT_G1_CONFIG, enabledTopics: [...DEFAULT_G1_CONFIG.enabledTopics] },
      'math-g3': {
        ...DEFAULT_G3_CONFIG,
        enabledTopics: [...DEFAULT_G3_CONFIG.enabledTopics],
        timesTables: [...DEFAULT_G3_CONFIG.timesTables],
      },
    },
  };
}

const makeGuestChild = (name: string): ChildProfile => ({
  id: 'preview-child',
  ...makeDefaultChildFields('', name),
  createdAt: null,
  updatedAt: null,
});

const parseDifficulty = (val: unknown): Difficulty => (val === 2 || val === 3 ? val : 1);

const toMillis = (ts: Timestamp | null | undefined, fallback: number): number =>
  ts && typeof ts.toMillis === 'function' ? ts.toMillis() : fallback;

function filterAllowed<T>(raw: unknown, allowed: readonly T[], coerce?: (v: unknown) => unknown): T[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((v): v is T => allowed.includes((coerce ? coerce(v) : v) as T));
}

function parseModuleSettings(raw: unknown): ModuleSettingsMap {
  const result: ModuleSettingsMap = {};
  if (!raw || typeof raw !== 'object') return result;
  const obj = raw as Record<string, unknown>;

  if (obj['math-g1'] && typeof obj['math-g1'] === 'object') {
    const g1 = obj['math-g1'] as Record<string, unknown>;
    const enabledTopics = filterAllowed<G1CategoryKey>(g1.enabledTopics, G1_CATEGORY_KEYS, String);
    if (enabledTopics.length > 0) {
      result['math-g1'] = {
        difficulty: parseDifficulty(g1.difficulty),
        allowBridging: Boolean(g1.allowBridging),
        enabledTopics,
      };
    }
  }

  if (obj['math-g3'] && typeof obj['math-g3'] === 'object') {
    const g3 = obj['math-g3'] as Record<string, unknown>;
    const enabledTopics = filterAllowed<G3CategoryKey>(g3.enabledTopics, G3_CATEGORY_KEYS, String);
    const timesTables = filterAllowed<TimesTableNumber>(g3.timesTables, ALL_TIMES_TABLES, Number);
    if (enabledTopics.length > 0) {
      result['math-g3'] = {
        difficulty: parseDifficulty(g3.difficulty),
        allowRemainders: Boolean(g3.allowRemainders),
        enabledTopics,
        timesTables: timesTables.length > 0 ? timesTables : [...ALL_TIMES_TABLES],
      };
    }
  }

  return result;
}

function parseChildDoc(id: string, data: DocumentData, fallbackUid: string): ChildProfile {
  const categories = Object.fromEntries(
    G1_CATEGORY_KEYS.map((k) => [k, Boolean(data.settings?.categories?.[k] ?? true)])
  ) as CategoryMap;
  return {
    id,
    ownerId: String(data.ownerId ?? fallbackUid),
    name: String(data.name ?? 'Kind 1'),
    avatar: String(data.avatar ?? '🦊'),
    subject: 'math',
    grade: data.grade === 3 ? 3 : 1,
    stars: Number(data.stars ?? 0),
    streak: Number(data.streak ?? 0),
    bestStreak: Number(data.bestStreak ?? 0),
    settings: {
      difficulty: parseDifficulty(data.settings?.difficulty),
      allowBridging: Boolean(data.settings?.allowBridging),
      categories,
    },
    moduleSettings: parseModuleSettings(data.moduleSettings),
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt ?? null,
  };
}

function parseAttemptDoc(id: string, data: DocumentData, fallbackUid: string): AttemptLog {
  const rawCat = String(data.category ?? 'addsub');
  const category: TopicKey = (ALL_TOPIC_KEYS as readonly string[]).includes(rawCat)
    ? (rawCat as TopicKey)
    : 'addsub';
  const grade: GradeId =
    data.grade === 3 || (G3_CATEGORY_KEYS as readonly string[]).includes(category) ? 3 : 1;
  return {
    id,
    ownerId: String(data.ownerId ?? fallbackUid),
    childId: String(data.childId ?? ''),
    childName: String(data.childName ?? ''),
    subject: 'math',
    grade,
    category,
    difficulty: parseDifficulty(data.difficulty),
    question: String(data.question ?? ''),
    expectedAnswer: String(data.expectedAnswer ?? ''),
    firstTry: Boolean(data.firstTry),
    attemptsCount: Number(data.attemptsCount ?? 1),
    durationSec: Number(data.durationSec ?? 0),
    hintUsed: Boolean(data.hintUsed),
    createdAt: data.createdAt ?? null,
  };
}

async function deleteDocsInBatches(refs: DocumentReference[]): Promise<void> {
  for (let i = 0; i < refs.length; i += 400) {
    const batch = writeBatch(db);
    for (const ref of refs.slice(i, i + 400)) batch.delete(ref);
    await batch.commit();
  }
}

interface PendingAttemptPayload {
  attemptId: string;
  problem: Problem;
  expectedAnswerText: string;
  firstTry: boolean;
  attemptsCount: number;
  durationSec: number;
  hintUsed: boolean;
}

interface FailedSaveItem {
  uid: string;
  targetChildId: string;
  payload: PendingAttemptPayload;
}

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [familyLoaded, setFamilyLoaded] = useState(false);
  const [lang, setLang] = useState<Language>('de');
  const [mode, setMode] = useState<'practice' | 'parent'>('practice');
  const [childrenList, setChildrenList] = useState<ChildProfile[]>([]);
  const [selectedChildId, setSelectedChildId] = useState<string>('');
  const [attempts, setAttempts] = useState<AttemptLog[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [needsExternalBrowser, setNeedsExternalBrowser] = useState(false);
  const [failedSaves, setFailedSaves] = useState<Record<string, FailedSaveItem>>({});

  const t = TRANSLATIONS[lang];
  const guestChild = useMemo(() => makeGuestChild(t.defaultChildName), [t.defaultChildName]);
  const activeChildren = user && childrenList.length > 0 ? childrenList : [guestChild];
  const selectedChild = activeChildren.find((c) => c.id === selectedChildId) ?? activeChildren[0];
  const activeModule = getChildModule(selectedChild);

  const [problem, setProblem] = useState<Problem>(() => generateProblemForChild(makeGuestChild('Kind 1')));
  const [userInput, setUserInput] = useState('');
  const [secondaryInput, setSecondaryInput] = useState('');
  const [activeSlot, setActiveSlot] = useState<InputSlot>('primary');
  const [showHint, setShowHint] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [attemptsCount, setAttemptsCount] = useState(0);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const startTimeRef = useRef<number>(Date.now());
  const seededUidRef = useRef<string | null>(null);
  const lastUidRef = useRef<string | null>(null);
  const saveQueueRef = useRef<Record<string, Promise<void>>>({});
  const activeSavesCountRef = useRef<number>(0);
  const pendingSaveRef = useRef<PendingAttemptPayload | null>(null);
  const langRef = useRef<Language>(lang);
  langRef.current = lang;

  const exerciseContextKey = `${selectedChild.id}:${selectedChild.subject}:${selectedChild.grade}:${JSON.stringify(selectedChild.settings)}:${JSON.stringify(selectedChild.moduleSettings)}`;
  const lastExerciseContextRef = useRef<string>(exerciseContextKey);

  useEffect(() => {
    document.documentElement.lang = t.htmlLang;
    document.title = `${t.appTitle} • ${activeModule.gradeLabel[lang]}`;
  }, [t.htmlLang, t.appTitle, activeModule, lang]);

  const startNewProblem = useCallback((child: ChildProfile, prevQuestion?: string) => {
    setProblem(generateProblemForChild(child, prevQuestion));
    setUserInput('');
    setSecondaryInput('');
    setActiveSlot('primary');
    setShowHint(false);
    setHintUsed(false);
    setAttemptsCount(0);
    setFeedback(null);
    setSubmitting(false);
    startTimeRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (lastExerciseContextRef.current !== exerciseContextKey) {
      lastExerciseContextRef.current = exerciseContextKey;
      startNewProblem(selectedChild);
    }
  }, [exerciseContextKey, selectedChild, startNewProblem]);

  // Auth listener + gated Firestore realtime listeners
  useEffect(() => {
    let unsubs: (() => void)[] = [];
    const cleanup = () => {
      for (const fn of unsubs) fn();
      unsubs = [];
    };

    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      cleanup();
      const nextUid = nextUser?.uid ?? null;
      const prevUid = lastUidRef.current;
      if (prevUid !== nextUid) {
        lastUidRef.current = nextUid;
        setChildrenList([]);
        setAttempts([]);
        setSelectedChildId('');
        setFailedSaves({});
        if (prevUid !== null || nextUid === null) pendingSaveRef.current = null;
        seededUidRef.current = null;
        saveQueueRef.current = {};
      }
      setUser(nextUser);
      setAuthReady(true);
      setFamilyLoaded(false);
      if (!nextUser) return;

      const uid = nextUser.uid;
      const onListenerError = (op: OperationType, path: string) => (err: Error) => {
        if (op === OperationType.GET) setFamilyLoaded(true);
        setErrorBanner(err.message);
        handleFirestoreError(err, op, path);
      };

      unsubs.push(
        onSnapshot(
          doc(db, 'families', uid),
          (snap) => {
            if (snap.exists()) {
              const data = snap.data();
              if (data.lang === 'de' || data.lang === 'en') setLang(data.lang);
              if (typeof data.selectedChildId === 'string' && data.selectedChildId) {
                setSelectedChildId(data.selectedChildId);
              }
            }
            setFamilyLoaded(true);
          },
          onListenerError(OperationType.GET, `families/${uid}`)
        ),
        onSnapshot(
          query(collection(db, 'children'), where('ownerId', '==', uid)),
          (snap) => {
            const loaded = snap.docs
              .map((d) => parseChildDoc(d.id, d.data(), uid))
              .sort((a, b) => toMillis(a.createdAt, 0) - toMillis(b.createdAt, 0));
            setChildrenList(loaded);

            // Seed initial child & family doc once on first-ever sign-in (after server confirmation)
            if (loaded.length === 0 && !snap.metadata.fromCache && seededUidRef.current !== uid) {
              seededUidRef.current = uid;
              void (async () => {
                try {
                  const defaultChildId = `default-${uid}`;
                  await runTransaction(db, async (tx) => {
                    const famRef = doc(db, 'families', uid);
                    const famSnap = await tx.get(famRef);
                    const childRef = doc(db, 'children', defaultChildId);
                    const childSnap = await tx.get(childRef);
                    if (!childSnap.exists()) {
                      tx.set(childRef, {
                        ...makeDefaultChildFields(uid, langRef.current === 'en' ? 'Child 1' : 'Kind 1'),
                        createdAt: serverTimestamp(),
                        updatedAt: serverTimestamp(),
                      });
                    }
                    if (!famSnap.exists()) {
                      tx.set(famRef, {
                        uid,
                        lang: langRef.current,
                        selectedChildId: defaultChildId,
                        createdAt: serverTimestamp(),
                        updatedAt: serverTimestamp(),
                      });
                    } else if (!famSnap.data().selectedChildId) {
                      tx.update(famRef, { selectedChildId: defaultChildId, updatedAt: serverTimestamp() });
                    }
                  });
                  setSelectedChildId(defaultChildId);
                } catch (err) {
                  setErrorBanner(err instanceof Error ? err.message : String(err));
                }
              })();
            }
          },
          onListenerError(OperationType.LIST, 'children')
        ),
        onSnapshot(
          query(collection(db, 'attempts'), where('ownerId', '==', uid)),
          (snap) => {
            const now = Date.now();
            setAttempts(
              snap.docs
                .map((d) => parseAttemptDoc(d.id, d.data(), uid))
                .sort((a, b) => toMillis(b.createdAt, now) - toMillis(a.createdAt, now))
            );
          },
          onListenerError(OperationType.LIST, 'attempts')
        )
      );
    });

    return () => {
      cleanup();
      unsubAuth();
    };
  }, []);

  const ensureSignedIn = useCallback(async (): Promise<User | null> => {
    if (auth.currentUser) return auth.currentUser;
    const res = await signInWithGoogle();
    if (res.needsExternalBrowser) setNeedsExternalBrowser(true);
    setErrorBanner(res.errorMessage);
    return res.user;
  }, []);

  const runSignedInWrite = async <T,>(
    op: OperationType,
    path: string,
    fn: (u: User) => Promise<T>,
    guard = true
  ): Promise<T | undefined> => {
    const currentUser = await ensureSignedIn();
    if (!currentUser || !guard) return undefined;
    setIsSyncing(true);
    try {
      return await fn(currentUser);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : String(err));
      handleFirestoreError(err, op, path);
    } finally {
      setIsSyncing(false);
    }
  };

  const upsertFamilyPrefs = useCallback(
    async (uid: string, patch: { lang?: Language; selectedChildId?: string }) => {
      await runTransaction(db, async (tx) => {
        const famRef = doc(db, 'families', uid);
        const famSnap = await tx.get(famRef);
        if (famSnap.exists()) {
          tx.update(famRef, { ...patch, updatedAt: serverTimestamp() });
        } else {
          tx.set(famRef, {
            uid,
            lang: patch.lang ?? langRef.current,
            selectedChildId:
              patch.selectedChildId ?? (selectedChildId && selectedChildId !== 'preview-child' ? selectedChildId : ''),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      });
    },
    [selectedChildId]
  );

  const handleToggleLang = async () => {
    const nextLang: Language = lang === 'de' ? 'en' : 'de';
    setLang(nextLang);
    if (!auth.currentUser) return;
    setIsSyncing(true);
    try {
      await upsertFamilyPrefs(auth.currentUser.uid, { lang: nextLang });
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : String(err));
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSelectChild = async (childId: string) => {
    setSelectedChildId(childId);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    if (!auth.currentUser) return;
    try {
      await upsertFamilyPrefs(auth.currentUser.uid, { selectedChildId: childId });
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : String(err));
    }
  };

  const handleAddChild = async (name: string, avatar: string, grade: GradeId = 1, subject: SubjectId = 'math') => {
    setErrorBanner(null);
    const created = await runSignedInWrite(OperationType.CREATE, 'children', async (u) => {
      const ref = await addDoc(collection(db, 'children'), {
        ...makeDefaultChildFields(u.uid, name.trim().slice(0, 40), avatar, grade, subject),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await upsertFamilyPrefs(u.uid, { selectedChildId: ref.id });
      setSelectedChildId(ref.id);
      return true;
    });
    return Boolean(created);
  };

  const handleRenameChild = async (childId: string, name: string, avatar: string) => {
    await runSignedInWrite(
      OperationType.UPDATE,
      `children/${childId}`,
      () => updateDoc(doc(db, 'children', childId), { name: name.trim().slice(0, 40), avatar, updatedAt: serverTimestamp() }),
      childId !== 'preview-child'
    );
  };

  const handleDeleteChild = async (childId: string) => {
    await runSignedInWrite(
      OperationType.DELETE,
      `children/${childId}`,
      async () => {
        const refs = [
          ...attempts.filter((a) => a.childId === childId).map((a) => doc(db, 'attempts', a.id)),
          doc(db, 'children', childId),
        ];
        await deleteDocsInBatches(refs);
        if (selectedChildId === childId) {
          const remaining = childrenList.find((c) => c.id !== childId);
          if (remaining) setSelectedChildId(remaining.id);
        }
      },
      childId !== 'preview-child' && childrenList.length > 1
    );
  };

  const handleUpdateChildCurriculum = async (childId: string, patch: ChildCurriculumPatch) => {
    await runSignedInWrite(
      OperationType.UPDATE,
      `children/${childId}`,
      () => updateDoc(doc(db, 'children', childId), { ...patch, updatedAt: serverTimestamp() }),
      childId !== 'preview-child'
    );
  };

  const handleClearHistory = async (targetChildId: string | 'all') => {
    await runSignedInWrite(OperationType.DELETE, 'attempts', async () => {
      const matchingAttempts = targetChildId === 'all' ? attempts : attempts.filter((a) => a.childId === targetChildId);
      await deleteDocsInBatches(matchingAttempts.map((a) => doc(db, 'attempts', a.id)));
      const targetChildren = targetChildId === 'all' ? childrenList : childrenList.filter((c) => c.id === targetChildId);
      for (const c of targetChildren) {
        await updateDoc(doc(db, 'children', c.id), { stars: 0, streak: 0, bestStreak: 0, updatedAt: serverTimestamp() });
      }
    });
  };

  const maxDigits = problem.maxDigits ?? 4;

  const handleDigit = useCallback(
    (digit: string) => {
      if (feedback?.type === 'success') return;
      const setter = problem.inputType === 'quotientRemainder' && activeSlot === 'secondary' ? setSecondaryInput : setUserInput;
      setter((prev) => (prev.length < maxDigits ? prev + digit : prev));
    },
    [activeSlot, feedback?.type, maxDigits, problem.inputType]
  );

  const handleBackspace = useCallback(() => {
    if (feedback?.type === 'success') return;
    if (problem.inputType === 'quotientRemainder' && activeSlot === 'secondary') {
      if (secondaryInput.length > 0) setSecondaryInput((prev) => prev.slice(0, -1));
      else {
        setActiveSlot('primary');
        setUserInput((prev) => prev.slice(0, -1));
      }
      return;
    }
    setUserInput((prev) => prev.slice(0, -1));
  }, [activeSlot, feedback?.type, problem.inputType, secondaryInput.length]);

  const commitSolvedAttempt = useCallback(
    async (
      uid: string,
      targetChildId: string,
      payload: PendingAttemptPayload,
      options?: { preserveStreak?: boolean }
    ) => {
      activeSavesCountRef.current += 1;
      setSubmitting(true);
      setIsSyncing(true);

      const previous = saveQueueRef.current[targetChildId] ?? Promise.resolve();
      const task = previous
        .catch(() => undefined)
        .then(async () => {
          if (lastUidRef.current !== uid) return;
          try {
            await runTransaction(db, async (tx) => {
              const attemptRef = doc(db, 'attempts', payload.attemptId);
              if ((await tx.get(attemptRef)).exists()) return;
              const childRef = doc(db, 'children', targetChildId);
              const childSnap = await tx.get(childRef);
              if (!childSnap.exists()) throw new Error('Child profile no longer exists.');
              const data = childSnap.data();
              const currentStreak = Number(data.streak ?? 0);
              const nextStreak = options?.preserveStreak ? currentStreak : payload.firstTry ? currentStreak + 1 : 0;

              tx.update(childRef, {
                stars: Number(data.stars ?? 0) + 1,
                streak: nextStreak,
                bestStreak: Math.max(Number(data.bestStreak ?? 0), nextStreak),
                updatedAt: serverTimestamp(),
              });
              tx.set(attemptRef, {
                ownerId: uid,
                childId: targetChildId,
                childName: String(data.name ?? 'Kind 1'),
                subject: payload.problem.subject,
                grade: payload.problem.grade,
                category: payload.problem.category,
                difficulty: payload.problem.difficulty,
                question: payload.problem.questionText.slice(0, 240),
                expectedAnswer: payload.expectedAnswerText.slice(0, 40),
                firstTry: payload.firstTry,
                attemptsCount: Math.min(100, payload.attemptsCount),
                durationSec: payload.durationSec,
                hintUsed: payload.hintUsed,
                createdAt: serverTimestamp(),
              });
            });

            if (lastUidRef.current === uid) {
              setFailedSaves((prev) => {
                if (!(payload.attemptId in prev)) return prev;
                const next = { ...prev };
                delete next[payload.attemptId];
                return next;
              });
            }
          } catch (err) {
            if (lastUidRef.current === uid) {
              setFailedSaves((prev) => ({ ...prev, [payload.attemptId]: { uid, targetChildId, payload } }));
              setErrorBanner(err instanceof Error ? err.message : String(err));
            }
          } finally {
            activeSavesCountRef.current = Math.max(0, activeSavesCountRef.current - 1);
            if (activeSavesCountRef.current === 0) setIsSyncing(false);
            setSubmitting(false);
          }
        });

      saveQueueRef.current[targetChildId] = task;
      await task;
    },
    []
  );

  // Resume saving a guest's completed problem once auth, family prefs, and child profile resolve
  useEffect(() => {
    if (!user || !familyLoaded || childrenList.length === 0 || !pendingSaveRef.current) return;
    const pending = pendingSaveRef.current;
    pendingSaveRef.current = null;
    const targetChild = childrenList.find((c) => c.id === selectedChildId) ?? childrenList[0];
    if (targetChild) void commitSolvedAttempt(user.uid, targetChild.id, pending);
  }, [user, familyLoaded, childrenList, selectedChildId, commitSolvedAttempt]);

  const handleSubmitAnswer = useCallback(
    async (overrideValue?: string) => {
      if (submitting || feedback?.type === 'success') return;
      const primary = (overrideValue ?? userInput).trim();
      if (!primary || (problem.inputType === 'quotientRemainder' && !secondaryInput.trim())) return;
      if (overrideValue) setUserInput(overrideValue);

      const nextAttempts = attemptsCount + 1;
      setAttemptsCount(nextAttempts);

      if (!checkProblemAnswer(problem, primary, secondaryInput)) {
        setFeedback({ type: 'retry', message: activeModule.retryHintMessage[lang] });
        if (problem.inputType !== 'choice') {
          setUserInput('');
          setSecondaryInput('');
          setActiveSlot('primary');
        }
        setShowHint(true);
        setHintUsed(true);
        if (auth.currentUser && selectedChild.id !== 'preview-child') {
          void updateDoc(doc(db, 'children', selectedChild.id), { streak: 0, updatedAt: serverTimestamp() });
        }
        return;
      }

      const firstTry = nextAttempts === 1;
      const avatarLine = t.avatarPraise[selectedChild.avatar];
      const praisePool = avatarLine ? [avatarLine, ...t.greatJob] : t.greatJob;
      setFeedback({
        type: 'success',
        message: praisePool[Math.floor(Math.random() * praisePool.length)],
        bonus: firstTry ? t.firstTryBonus : t.secondTryStar,
      });

      const payload: PendingAttemptPayload = {
        attemptId: doc(collection(db, 'attempts')).id,
        problem,
        expectedAnswerText: problem.expectedAnswerDisplay?.[lang] ?? problem.correctAnswer,
        firstTry,
        attemptsCount: nextAttempts,
        durationSec: Math.max(0.1, Math.min(3600, Math.round(((Date.now() - startTimeRef.current) / 1000) * 10) / 10)),
        hintUsed,
      };

      if (!auth.currentUser) {
        pendingSaveRef.current = payload;
        if (!(await ensureSignedIn())) pendingSaveRef.current = null;
        return;
      }
      const targetChild = childrenList.find((c) => c.id === selectedChildId) ?? childrenList[0];
      if (!targetChild) {
        pendingSaveRef.current = payload;
        return;
      }
      await commitSolvedAttempt(auth.currentUser.uid, targetChild.id, payload);
    },
    [activeModule.retryHintMessage, attemptsCount, childrenList, commitSolvedAttempt, ensureSignedIn, feedback?.type, hintUsed, lang, problem, secondaryInput, selectedChild.avatar, selectedChild.id, selectedChildId, submitting, t, userInput]
  );

  const handleToggleMode = async () => {
    if (mode === 'practice') {
      if (await ensureSignedIn()) setMode('parent');
    } else {
      setMode('practice');
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    }
  };

  const failedList = Object.values(failedSaves);

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <Header
        lang={lang}
        t={t}
        mode={mode}
        user={user}
        childrenList={activeChildren}
        selectedChild={selectedChild}
        isSyncing={isSyncing}
        onToggleLang={() => void handleToggleLang()}
        onToggleMode={() => void handleToggleMode()}
        onSelectChild={(id) => void handleSelectChild(id)}
        onAddChild={handleAddChild}
        onSignIn={() => void ensureSignedIn()}
        onSignOut={() => {
          setErrorBanner(null);
          void signOutUser().then(() => setMode('practice'));
        }}
      />

      {authReady && !user && (
        <div className="mx-auto mt-3 w-full max-w-3xl px-3 sm:px-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-200 bg-sky-50/95 px-3.5 py-2.5 text-xs text-sky-950 shadow-xs sm:text-sm">
            <span className="font-semibold">{t.guestPrompt}</span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void ensureSignedIn()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-extrabold text-white transition hover:bg-sky-700 active:scale-95"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>{t.signIn}</span>
              </button>
              {(needsExternalBrowser || isEmbeddedIframe()) && (
                <a
                  href={getStandaloneUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-sky-300 bg-white px-3 py-1.5 text-xs font-extrabold text-sky-900 hover:bg-sky-100"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>{t.openInBrowser}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {failedList.length > 0 && (
        <div className="mx-auto mt-3 w-full max-w-3xl px-3 sm:px-4">
          <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-950">
            <span>{t.unsavedResults(failedList.length)}</span>
            <button
              type="button"
              onClick={() =>
                failedList.forEach((item) =>
                  void commitSolvedAttempt(item.uid, item.targetChildId, item.payload, { preserveStreak: true })
                )
              }
              className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-700"
            >
              <RotateCw className="h-3 w-3" />
              <span>{t.retrySave}</span>
            </button>
          </div>
        </div>
      )}

      {errorBanner && (
        <div className="mx-auto mt-3 w-full max-w-3xl px-3 sm:px-4">
          <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-900">
            <span className="min-w-0 flex-1 break-words">{errorBanner}</span>
            <button type="button" onClick={() => setErrorBanner(null)} className="rounded-lg bg-rose-200 px-2 py-1 text-[11px] font-bold text-rose-900">
              OK
            </button>
          </div>
        </div>
      )}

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
            submitting={submitting}
            onDigit={handleDigit}
            onBackspace={handleBackspace}
            onSelectSlot={setActiveSlot}
            onSubmitAnswer={(v) => void handleSubmitAnswer(v)}
            onToggleHint={() =>
              setShowHint((prev) => {
                if (!prev) setHintUsed(true);
                return !prev;
              })
            }
            onNextProblem={() => startNewProblem(selectedChild, problem.questionText)}
          />
        ) : (
          <ParentPanel
            lang={lang}
            t={t}
            childrenList={activeChildren}
            selectedChild={selectedChild}
            attempts={attempts}
            onSelectChild={(id) => void handleSelectChild(id)}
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
