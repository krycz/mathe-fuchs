import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, onIdTokenChanged, type User } from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { ExternalLink, LogIn, RotateCw } from 'lucide-react';
import { Header, type SyncStatus } from './components/Header';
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
  isFirestoreAuthError,
  logFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
  verifyAuthSession,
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

function makeGuestChild(name: string): ChildProfile {
  return {
    id: 'preview-child',
    ownerId: '',
    name,
    avatar: '🦊',
    subject: 'math',
    grade: 1,
    stars: 0,
    streak: 0,
    bestStreak: 0,
    settings: {
      difficulty: DEFAULT_CHILD_SETTINGS.difficulty,
      allowBridging: DEFAULT_CHILD_SETTINGS.allowBridging,
      categories: { ...DEFAULT_CHILD_SETTINGS.categories },
    },
    moduleSettings: {
      'math-g1': {
        ...DEFAULT_G1_CONFIG,
        enabledTopics: [...DEFAULT_G1_CONFIG.enabledTopics],
      },
      'math-g3': {
        ...DEFAULT_G3_CONFIG,
        enabledTopics: [...DEFAULT_G3_CONFIG.enabledTopics],
        timesTables: [...DEFAULT_G3_CONFIG.timesTables],
      },
    },
    createdAt: null,
    updatedAt: null,
  };
}

function parseDifficulty(val: unknown): Difficulty {
  return val === 2 || val === 3 ? val : 1;
}

function parseModuleSettings(raw: unknown): ModuleSettingsMap {
  const result: ModuleSettingsMap = {};
  if (!raw || typeof raw !== 'object') return result;
  const obj = raw as Record<string, unknown>;

  if (obj['math-g1'] && typeof obj['math-g1'] === 'object') {
    const g1 = obj['math-g1'] as Record<string, unknown>;
    const rawTopics = Array.isArray(g1.enabledTopics) ? g1.enabledTopics : [];
    const enabledTopics = rawTopics.filter((t): t is G1CategoryKey =>
      (G1_CATEGORY_KEYS as readonly string[]).includes(String(t))
    );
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
    const rawTopics = Array.isArray(g3.enabledTopics) ? g3.enabledTopics : [];
    const enabledTopics = rawTopics.filter((t): t is G3CategoryKey =>
      (G3_CATEGORY_KEYS as readonly string[]).includes(String(t))
    );
    const rawTables = Array.isArray(g3.timesTables) ? g3.timesTables : [];
    const timesTables = rawTables.filter((n): n is TimesTableNumber =>
      (ALL_TIMES_TABLES as readonly number[]).includes(Number(n))
    );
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

interface CommittedAttemptResult {
  nextStars: number;
  nextStreak: number;
  nextBestStreak: number;
  attempt: AttemptLog;
}

type StreamKey = 'family' | 'children' | 'attempts';

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [familyLoaded, setFamilyLoaded] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [listenerDegraded, setListenerDegraded] = useState(false);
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

  // Guest preview profile (strictly read-only in UI until user signs in on save)
  const guestChild = useMemo(() => makeGuestChild(t.defaultChildName), [t.defaultChildName]);
  const activeChildren = user && childrenList.length > 0 ? childrenList : [guestChild];
  const selectedChild =
    activeChildren.find((c) => c.id === selectedChildId) ?? activeChildren[0];
  const activeModule = getChildModule(selectedChild);

  // Current exercise state
  const [problem, setProblem] = useState<Problem>(() =>
    generateProblemForChild(makeGuestChild('Kind 1'))
  );
  const [userInput, setUserInput] = useState('');
  const [secondaryInput, setSecondaryInput] = useState('');
  const [activeSlot, setActiveSlot] = useState<InputSlot>('primary');
  const [showHint, setShowHint] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [attemptsCount, setAttemptsCount] = useState(0);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const seededUidRef = useRef<string | null>(null);
  const lastUidRef = useRef<string | null>(null);
  const saveQueueRef = useRef<Record<string, Promise<void>>>({});
  const activeSavesCountRef = useRef<number>(0);
  const langRef = useRef<Language>(lang);
  langRef.current = lang;
  const sessionExpiredRef = useRef<boolean>(sessionExpired);
  sessionExpiredRef.current = sessionExpired;
  const prevSessionExpiredRef = useRef<boolean>(sessionExpired);
  const listenerDegradedRef = useRef<boolean>(listenerDegraded);
  listenerDegradedRef.current = listenerDegraded;
  const reconnectListenersRef = useRef<((forceAll?: boolean) => void) | null>(null);

  const pendingSaveRef = useRef<PendingAttemptPayload[]>([]);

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
    startTimeRef.current = Date.now();
  }, []);

  // Keep the active problem synced with the resolved child ID, grade & module settings
  useEffect(() => {
    if (lastExerciseContextRef.current !== exerciseContextKey) {
      lastExerciseContextRef.current = exerciseContextKey;
      startNewProblem(selectedChild);
    }
  }, [exerciseContextKey, selectedChild, startNewProblem]);

  // Auth listener + self-healing gated Firestore realtime listeners
  useEffect(() => {
    let disposed = false;
    let hiddenAt: number | null = null;
    let listenerErrorActive = false;

    const unsubs: Record<StreamKey, (() => void) | null> = {
      family: null,
      children: null,
      attempts: null,
    };
    const retryTimers: Record<StreamKey, number | null> = {
      family: null,
      children: null,
      attempts: null,
    };
    const retryCounts: Record<StreamKey, number> = {
      family: 0,
      children: 0,
      attempts: 0,
    };
    const degraded: Record<StreamKey, boolean> = {
      family: false,
      children: false,
      attempts: false,
    };

    const syncDegradedState = () => {
      if (!disposed) {
        setListenerDegraded(degraded.family || degraded.children || degraded.attempts);
      }
    };

    const clearStream = (key: StreamKey) => {
      unsubs[key]?.();
      unsubs[key] = null;
      if (retryTimers[key] !== null) {
        window.clearTimeout(retryTimers[key]);
        retryTimers[key] = null;
      }
    };

    const cleanupListeners = () => {
      clearStream('family');
      clearStream('children');
      clearStream('attempts');
      retryCounts.family = 0;
      retryCounts.children = 0;
      retryCounts.attempts = 0;
      degraded.family = false;
      degraded.children = false;
      degraded.attempts = false;
      listenerErrorActive = false;
      syncDegradedState();
    };

    const markStreamHealthy = (key: StreamKey) => {
      degraded[key] = false;
      retryCounts[key] = 0;
      if (retryTimers[key] !== null) {
        window.clearTimeout(retryTimers[key]);
        retryTimers[key] = null;
      }
      syncDegradedState();
      if (
        !degraded.family &&
        !degraded.children &&
        !degraded.attempts &&
        listenerErrorActive
      ) {
        listenerErrorActive = false;
        if (!disposed) setErrorBanner(null);
      }
    };

    const attachStreamByKey = (uid: string, key: StreamKey) => {
      if (disposed || lastUidRef.current !== uid) return;
      if (key === 'family') attachFamily(uid);
      else if (key === 'children') attachChildren(uid);
      else attachAttempts(uid);
    };

    const scheduleReconnectTimer = (uid: string, key: StreamKey, message: string) => {
      if (disposed || lastUidRef.current !== uid) return;
      const attempt = retryCounts[key];
      const delayMs = Math.min(30_000, 1000 * 2 ** attempt);
      retryCounts[key] = attempt + 1;
      if (retryCounts[key] === 2) {
        listenerErrorActive = true;
        setErrorBanner(message);
      }
      if (retryTimers[key] !== null) {
        window.clearTimeout(retryTimers[key]);
      }
      retryTimers[key] = window.setTimeout(() => {
        retryTimers[key] = null;
        attachStreamByKey(uid, key);
      }, delayMs);
    };

    const scheduleStreamReconnect = (
      uid: string,
      key: StreamKey,
      err: Error,
      opType: OperationType,
      path: string
    ) => {
      logFirestoreError(err, opType, path);
      clearStream(key);
      degraded[key] = true;
      syncDegradedState();

      if (isFirestoreAuthError(err)) {
        void verifyAuthSession(true).then((status) => {
          if (disposed || lastUidRef.current !== uid) return;
          if (status === 'expired') {
            setSessionExpired(true);
            return;
          }
          scheduleReconnectTimer(uid, key, err.message);
        });
        return;
      }

      scheduleReconnectTimer(uid, key, err.message);
    };

    const attachFamily = (uid: string) => {
      clearStream('family');
      unsubs.family = onSnapshot(
        doc(db, 'families', uid),
        (snap) => {
          markStreamHealthy('family');
          if (snap.exists()) {
            const data = snap.data();
            if (data.lang === 'de' || data.lang === 'en') {
              setLang(data.lang);
            }
            if (typeof data.selectedChildId === 'string' && data.selectedChildId) {
              setSelectedChildId(data.selectedChildId);
            }
          }
          setFamilyLoaded(true);
        },
        (err) => {
          scheduleStreamReconnect(uid, 'family', err, OperationType.GET, `families/${uid}`);
        }
      );
    };

    const attachChildren = (uid: string) => {
      clearStream('children');
      const childrenQuery = query(
        collection(db, 'children'),
        where('ownerId', '==', uid)
      );
      unsubs.children = onSnapshot(
        childrenQuery,
        (snap) => {
          markStreamHealthy('children');
          const loaded: ChildProfile[] = snap.docs
            .map((d) => {
              const data = d.data();
              const grade: GradeId = data.grade === 3 ? 3 : 1;
              const subject: SubjectId = 'math';
              return {
                id: d.id,
                ownerId: String(data.ownerId ?? uid),
                name: String(data.name ?? 'Kind 1'),
                avatar: String(data.avatar ?? '🦊'),
                subject,
                grade,
                stars: Number(data.stars ?? 0),
                streak: Number(data.streak ?? 0),
                bestStreak: Number(data.bestStreak ?? 0),
                settings: {
                  difficulty: parseDifficulty(data.settings?.difficulty),
                  allowBridging: Boolean(data.settings?.allowBridging),
                  categories: {
                    counting: Boolean(data.settings?.categories?.counting ?? true),
                    bonds: Boolean(data.settings?.categories?.bonds ?? true),
                    addsub: Boolean(data.settings?.categories?.addsub ?? true),
                    doublehalf: Boolean(data.settings?.categories?.doublehalf ?? true),
                    compare: Boolean(data.settings?.categories?.compare ?? true),
                    money: Boolean(data.settings?.categories?.money ?? true),
                  },
                },
                moduleSettings: parseModuleSettings(data.moduleSettings),
                createdAt: data.createdAt ?? null,
                updatedAt: data.updatedAt ?? null,
              };
            })
            .sort((a, b) => {
              const ta =
                a.createdAt && typeof a.createdAt.toMillis === 'function'
                  ? a.createdAt.toMillis()
                  : 0;
              const tb =
                b.createdAt && typeof b.createdAt.toMillis === 'function'
                  ? b.createdAt.toMillis()
                  : 0;
              return ta - tb;
            });

          setChildrenList(loaded);

          // Seed initial child & family doc once on first-ever sign-in (only after server confirmation)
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
                      ownerId: uid,
                      name: langRef.current === 'en' ? 'Child 1' : 'Kind 1',
                      avatar: '🦊',
                      subject: 'math',
                      grade: 1,
                      stars: 0,
                      streak: 0,
                      bestStreak: 0,
                      settings: {
                        difficulty: DEFAULT_CHILD_SETTINGS.difficulty,
                        allowBridging: DEFAULT_CHILD_SETTINGS.allowBridging,
                        categories: { ...DEFAULT_CHILD_SETTINGS.categories },
                      },
                      moduleSettings: {
                        'math-g1': {
                          ...DEFAULT_G1_CONFIG,
                          enabledTopics: [...DEFAULT_G1_CONFIG.enabledTopics],
                        },
                        'math-g3': {
                          ...DEFAULT_G3_CONFIG,
                          enabledTopics: [...DEFAULT_G3_CONFIG.enabledTopics],
                          timesTables: [...DEFAULT_G3_CONFIG.timesTables],
                        },
                      },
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
                    tx.update(famRef, {
                      selectedChildId: defaultChildId,
                      updatedAt: serverTimestamp(),
                    });
                  }
                });
                setSelectedChildId(defaultChildId);
              } catch (err) {
                setErrorBanner(err instanceof Error ? err.message : String(err));
              }
            })();
          }
        },
        (err) => {
          scheduleStreamReconnect(uid, 'children', err, OperationType.LIST, 'children');
        }
      );
    };

    const attachAttempts = (uid: string) => {
      clearStream('attempts');
      const attemptsQuery = query(
        collection(db, 'attempts'),
        where('ownerId', '==', uid)
      );
      unsubs.attempts = onSnapshot(
        attemptsQuery,
        (snap) => {
          markStreamHealthy('attempts');
          const loaded: AttemptLog[] = snap.docs
            .map((d): AttemptLog => {
              const data = d.data();
              const rawCat = String(data.category ?? 'addsub');
              const category: TopicKey = (ALL_TOPIC_KEYS as readonly string[]).includes(rawCat)
                ? (rawCat as TopicKey)
                : 'addsub';
              const inferredGrade: GradeId =
                data.grade === 3 ||
                (G3_CATEGORY_KEYS as readonly string[]).includes(category)
                  ? 3
                  : 1;
              return {
                id: d.id,
                ownerId: String(data.ownerId ?? uid),
                childId: String(data.childId ?? ''),
                childName: String(data.childName ?? ''),
                subject: 'math',
                grade: inferredGrade,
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
            })
            .sort((a, b) => {
              const ta =
                a.createdAt && typeof a.createdAt.toMillis === 'function'
                  ? a.createdAt.toMillis()
                  : Date.now();
              const tb =
                b.createdAt && typeof b.createdAt.toMillis === 'function'
                  ? b.createdAt.toMillis()
                  : Date.now();
              return tb - ta;
            });
          setAttempts(loaded);
        },
        (err) => {
          scheduleStreamReconnect(uid, 'attempts', err, OperationType.LIST, 'attempts');
        }
      );
    };

    const reconnectStreams = (uid: string, forceAll = false) => {
      if (disposed || lastUidRef.current !== uid) return;
      const keys: StreamKey[] = ['family', 'children', 'attempts'];
      for (const key of keys) {
        if (forceAll || degraded[key] || !unsubs[key]) {
          retryCounts[key] = 0;
          attachStreamByKey(uid, key);
        }
      }
    };

    reconnectListenersRef.current = (forceAll = false) => {
      const uid = lastUidRef.current;
      if (uid) {
        reconnectStreams(uid, forceAll);
      }
    };

    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      cleanupListeners();
      const nextUid = nextUser?.uid ?? null;
      const prevUid = lastUidRef.current;
      if (prevUid !== nextUid) {
        lastUidRef.current = nextUid;
        activeSavesCountRef.current = 0;
        setIsSyncing(false);
        setChildrenList([]);
        setAttempts([]);
        setSelectedChildId('');
        setFailedSaves({});
        setFamilyLoaded(false);
        setSessionExpired(false);
        if (prevUid !== null || nextUid === null) {
          pendingSaveRef.current = [];
        }
        seededUidRef.current = null;
        saveQueueRef.current = {};
      }
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setFamilyLoaded(false);
        setSessionExpired(false);
        return;
      }

      const uid = nextUser.uid;
      attachFamily(uid);
      attachChildren(uid);
      attachAttempts(uid);
    });

    const unsubToken = onIdTokenChanged(auth, (tokenUser) => {
      if (
        tokenUser &&
        tokenUser.uid === lastUidRef.current &&
        (sessionExpiredRef.current ||
          degraded.family ||
          degraded.children ||
          degraded.attempts)
      ) {
        setSessionExpired(false);
        reconnectStreams(tokenUser.uid, false);
      }
    });

    const handleResume = (isOnline: boolean, isPersistedPageShow: boolean) => {
      const currentUser = auth.currentUser;
      if (!currentUser || lastUidRef.current !== currentUser.uid) return;
      const uid = currentUser.uid;
      const hiddenMs = hiddenAt !== null ? Date.now() - hiddenAt : 0;
      hiddenAt = null;
      const hasDegraded = degraded.family || degraded.children || degraded.attempts;
      if (hasDegraded || isOnline || isPersistedPageShow || hiddenMs > 30_000) {
        void verifyAuthSession(hasDegraded).then((status) => {
          if (disposed || lastUidRef.current !== uid) return;
          if (status === 'expired') {
            setSessionExpired(true);
            return;
          }
          if (status === 'valid') {
            setSessionExpired(false);
            if (hasDegraded || isOnline || isPersistedPageShow) {
              reconnectStreams(uid, isPersistedPageShow);
            }
          }
        });
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAt = Date.now();
      } else if (document.visibilityState === 'visible') {
        handleResume(false, false);
      }
    };
    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        handleResume(false, true);
      }
    };
    const handleOnline = () => {
      handleResume(true, false);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('online', handleOnline);

    return () => {
      disposed = true;
      reconnectListenersRef.current = null;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('online', handleOnline);
      cleanupListeners();
      unsubToken();
      unsubAuth();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ensureSignedIn = useCallback(
    async (options?: { forceReauth?: boolean }): Promise<User | null> => {
      if (auth.currentUser && !options?.forceReauth && !sessionExpiredRef.current) {
        return auth.currentUser;
      }
      const res = await signInWithGoogle();
      if (res.needsExternalBrowser) {
        setNeedsExternalBrowser(true);
      }
      if (res.errorMessage) {
        setErrorBanner(res.errorMessage);
      } else {
        setErrorBanner(null);
      }
      if (res.user) {
        setSessionExpired(false);
        if (res.user.uid === lastUidRef.current) {
          reconnectListenersRef.current?.(true);
        }
      }
      return res.user;
    },
    []
  );

  const handleSignInClick = () => {
    void ensureSignedIn();
  };

  const handleSignOutClick = async () => {
    setErrorBanner(null);
    await signOutUser();
    setMode('practice');
  };

  const upsertFamilyPrefs = useCallback(
    async (uid: string, patch: { lang?: Language; selectedChildId?: string }) => {
      await runTransaction(db, async (tx) => {
        const famRef = doc(db, 'families', uid);
        const famSnap = await tx.get(famRef);
        if (famSnap.exists()) {
          tx.update(famRef, {
            ...patch,
            updatedAt: serverTimestamp(),
          });
        } else {
          tx.set(famRef, {
            uid,
            lang: patch.lang ?? langRef.current,
            selectedChildId:
              patch.selectedChildId ??
              (selectedChildId && selectedChildId !== 'preview-child'
                ? selectedChildId
                : ''),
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
    const uid = auth.currentUser.uid;
    setIsSyncing(true);
    try {
      await upsertFamilyPrefs(uid, { lang: nextLang });
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : String(err));
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSelectChild = async (childId: string) => {
    setSelectedChildId(childId);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    if (!auth.currentUser) return;
    const uid = auth.currentUser.uid;
    try {
      await upsertFamilyPrefs(uid, { selectedChildId: childId });
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : String(err));
    }
  };

  const handleAddChild = async (
    name: string,
    avatar: string,
    grade: GradeId = 1,
    subject: SubjectId = 'math'
  ): Promise<boolean> => {
    const currentUser = await ensureSignedIn();
    if (!currentUser) return false;
    setIsSyncing(true);
    setErrorBanner(null);
    try {
      const cleanName = name.trim().slice(0, 40);
      const g1Initial = {
        ...DEFAULT_G1_CONFIG,
        enabledTopics: [...DEFAULT_G1_CONFIG.enabledTopics],
      };
      const g3Initial = {
        ...DEFAULT_G3_CONFIG,
        enabledTopics: [...DEFAULT_G3_CONFIG.enabledTopics],
        timesTables: [...DEFAULT_G3_CONFIG.timesTables],
      };
      const ref = await addDoc(collection(db, 'children'), {
        ownerId: currentUser.uid,
        name: cleanName,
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
          'math-g1': g1Initial,
          'math-g3': g3Initial,
        },
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await upsertFamilyPrefs(currentUser.uid, { selectedChildId: ref.id });
      setSelectedChildId(ref.id);
      return true;
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : String(err));
      handleFirestoreError(err, OperationType.CREATE, 'children');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleRenameChild = async (childId: string, name: string, avatar: string) => {
    const currentUser = await ensureSignedIn();
    if (!currentUser || childId === 'preview-child') return;
    setIsSyncing(true);
    try {
      await updateDoc(doc(db, 'children', childId), {
        name: name.trim().slice(0, 40),
        avatar,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : String(err));
      handleFirestoreError(err, OperationType.UPDATE, `children/${childId}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDeleteChild = async (childId: string) => {
    const currentUser = await ensureSignedIn();
    if (!currentUser || childId === 'preview-child' || childrenList.length <= 1) return;
    setIsSyncing(true);
    try {
      const related = attempts.filter((a) => a.childId === childId);
      if (related.length === 0) {
        const batch = writeBatch(db);
        batch.delete(doc(db, 'children', childId));
        await batch.commit();
      } else {
        for (let i = 0; i < related.length; i += 400) {
          const batch = writeBatch(db);
          for (const a of related.slice(i, i + 400)) {
            batch.delete(doc(db, 'attempts', a.id));
          }
          if (i + 400 >= related.length) {
            batch.delete(doc(db, 'children', childId));
          }
          await batch.commit();
        }
      }
      setFailedSaves((prev) => {
        const entries = Object.entries(prev).filter(
          ([, item]) => item.targetChildId !== childId
        );
        return entries.length === Object.keys(prev).length
          ? prev
          : Object.fromEntries(entries);
      });
      if (selectedChildId === childId) {
        const remaining = childrenList.find((c) => c.id !== childId);
        if (remaining) {
          setSelectedChildId(remaining.id);
        }
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : String(err));
      handleFirestoreError(err, OperationType.DELETE, `children/${childId}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleUpdateChildCurriculum = async (
    childId: string,
    patch: ChildCurriculumPatch
  ) => {
    const currentUser = await ensureSignedIn();
    if (!currentUser || childId === 'preview-child') return;
    setIsSyncing(true);
    try {
      await updateDoc(doc(db, 'children', childId), {
        subject: patch.subject,
        grade: patch.grade,
        settings: patch.settings,
        moduleSettings: patch.moduleSettings,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : String(err));
      handleFirestoreError(err, OperationType.UPDATE, `children/${childId}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleClearHistory = async (targetChildId: string | 'all') => {
    const currentUser = await ensureSignedIn();
    if (!currentUser) return;
    setIsSyncing(true);
    try {
      const matchingAttempts =
        targetChildId === 'all'
          ? attempts
          : attempts.filter((a) => a.childId === targetChildId);

      for (let i = 0; i < matchingAttempts.length; i += 400) {
        const batch = writeBatch(db);
        for (const a of matchingAttempts.slice(i, i + 400)) {
          batch.delete(doc(db, 'attempts', a.id));
        }
        await batch.commit();
      }

      const targetChildren =
        targetChildId === 'all'
          ? childrenList
          : childrenList.filter((c) => c.id === targetChildId);
      for (const c of targetChildren) {
        await updateDoc(doc(db, 'children', c.id), {
          stars: 0,
          streak: 0,
          bestStreak: 0,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : String(err));
      handleFirestoreError(err, OperationType.DELETE, 'attempts');
    } finally {
      setIsSyncing(false);
    }
  };

  const maxDigits = problem.maxDigits ?? 4;

  const handleDigit = useCallback(
    (digit: string) => {
      if (feedback?.type === 'success') return;
      if (problem.inputType === 'quotientRemainder' && activeSlot === 'secondary') {
        setSecondaryInput((prev) => (prev.length < maxDigits ? prev + digit : prev));
        return;
      }
      setUserInput((prev) => (prev.length < maxDigits ? prev + digit : prev));
    },
    [activeSlot, feedback?.type, maxDigits, problem.inputType]
  );

  const handleBackspace = useCallback(() => {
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
  }, [activeSlot, feedback?.type, problem.inputType, secondaryInput.length]);

  const handleToggleHint = () => {
    setShowHint((prev) => {
      if (!prev) setHintUsed(true);
      return !prev;
    });
  };

  const commitSolvedAttempt = useCallback(
    async (
      uid: string,
      targetChildId: string,
      payload: PendingAttemptPayload,
      options?: { preserveStreak?: boolean }
    ) => {
      activeSavesCountRef.current += 1;
      setIsSyncing(true);

      const executeAttemptTransaction = async (): Promise<CommittedAttemptResult | null> => {
        return runTransaction(db, async (tx) => {
          const attemptRef = doc(db, 'attempts', payload.attemptId);
          const childRef = doc(db, 'children', targetChildId);
          const existingAttempt = await tx.get(attemptRef);
          if (existingAttempt.exists()) {
            const childSnap = await tx.get(childRef);
            if (!childSnap.exists()) {
              return null;
            }
            const childData = childSnap.data();
            const attemptData = existingAttempt.data();
            const rawCat = String(attemptData.category ?? payload.problem.category);
            const category: TopicKey = (ALL_TOPIC_KEYS as readonly string[]).includes(rawCat)
              ? (rawCat as TopicKey)
              : payload.problem.category;
            const inferredGrade: GradeId =
              attemptData.grade === 3 ||
              (G3_CATEGORY_KEYS as readonly string[]).includes(category)
                ? 3
                : 1;
            return {
              nextStars: Number(childData.stars ?? 0),
              nextStreak: Number(childData.streak ?? 0),
              nextBestStreak: Number(childData.bestStreak ?? 0),
              attempt: {
                id: payload.attemptId,
                ownerId: String(attemptData.ownerId ?? uid),
                childId: String(attemptData.childId ?? targetChildId),
                childName: String(attemptData.childName ?? childData.name ?? 'Kind 1'),
                subject: 'math',
                grade: inferredGrade,
                category,
                difficulty: parseDifficulty(
                  attemptData.difficulty ?? payload.problem.difficulty
                ),
                question: String(
                  attemptData.question ?? payload.problem.questionText.slice(0, 240)
                ),
                expectedAnswer: String(
                  attemptData.expectedAnswer ?? payload.expectedAnswerText.slice(0, 40)
                ),
                firstTry: Boolean(attemptData.firstTry ?? payload.firstTry),
                attemptsCount: Number(attemptData.attemptsCount ?? payload.attemptsCount),
                durationSec: Number(attemptData.durationSec ?? payload.durationSec),
                hintUsed: Boolean(attemptData.hintUsed ?? payload.hintUsed),
                createdAt: attemptData.createdAt ?? Timestamp.now(),
              },
            };
          }

          const childSnap = await tx.get(childRef);
          if (!childSnap.exists()) {
            throw new Error('Child profile no longer exists.');
          }
          const data = childSnap.data();
          const currentStars = Number(data.stars ?? 0);
          const currentStreak = Number(data.streak ?? 0);
          const currentBestStreak = Number(data.bestStreak ?? 0);
          const childName = String(data.name ?? 'Kind 1');

          const nextStars = currentStars + 1;
          const nextStreak = options?.preserveStreak
            ? currentStreak
            : payload.firstTry
              ? currentStreak + 1
              : 0;
          const nextBestStreak = Math.max(currentBestStreak, nextStreak);
          const questionText = payload.problem.questionText.slice(0, 240);
          const expectedAnswerText = payload.expectedAnswerText.slice(0, 40);
          const clampedAttemptsCount = Math.min(100, payload.attemptsCount);

          tx.update(childRef, {
            stars: nextStars,
            streak: nextStreak,
            bestStreak: nextBestStreak,
            updatedAt: serverTimestamp(),
          });

          tx.set(attemptRef, {
            ownerId: uid,
            childId: targetChildId,
            childName,
            subject: payload.problem.subject,
            grade: payload.problem.grade,
            category: payload.problem.category,
            difficulty: payload.problem.difficulty,
            question: questionText,
            expectedAnswer: expectedAnswerText,
            firstTry: payload.firstTry,
            attemptsCount: clampedAttemptsCount,
            durationSec: payload.durationSec,
            hintUsed: payload.hintUsed,
            createdAt: serverTimestamp(),
          });

          return {
            nextStars,
            nextStreak,
            nextBestStreak,
            attempt: {
              id: payload.attemptId,
              ownerId: uid,
              childId: targetChildId,
              childName,
              subject: payload.problem.subject,
              grade: payload.problem.grade,
              category: payload.problem.category,
              difficulty: payload.problem.difficulty,
              question: questionText,
              expectedAnswer: expectedAnswerText,
              firstTry: payload.firstTry,
              attemptsCount: clampedAttemptsCount,
              durationSec: payload.durationSec,
              hintUsed: payload.hintUsed,
              createdAt: Timestamp.now(),
            },
          };
        });
      };

      const previous = saveQueueRef.current[targetChildId] ?? Promise.resolve();
      const task = previous
        .catch(() => undefined)
        .then(async () => {
          try {
            if (lastUidRef.current !== uid) return;
            let committed: CommittedAttemptResult | null;
            try {
              committed = await executeAttemptTransaction();
            } catch (err) {
              if (!isFirestoreAuthError(err)) throw err;
              const status = await verifyAuthSession(true);
              if (status === 'expired') {
                if (lastUidRef.current === uid) {
                  setSessionExpired(true);
                }
                throw err;
              }
              if (status === 'valid' && lastUidRef.current === uid) {
                committed = await executeAttemptTransaction();
              } else {
                throw err;
              }
            }

            if (lastUidRef.current === uid) {
              if (committed) {
                setChildrenList((prev) =>
                  prev.map((c) =>
                    c.id === targetChildId
                      ? {
                          ...c,
                          stars: committed.nextStars,
                          streak: committed.nextStreak,
                          bestStreak: committed.nextBestStreak,
                        }
                      : c
                  )
                );
                setAttempts((prev) =>
                  prev.some((a) => a.id === committed.attempt.id)
                    ? prev
                    : [committed.attempt, ...prev]
                );
              }
              setFailedSaves((prev) => {
                if (!(payload.attemptId in prev)) return prev;
                const next = { ...prev };
                delete next[payload.attemptId];
                return next;
              });
              if (listenerDegradedRef.current) {
                reconnectListenersRef.current?.(false);
              }
            }
          } catch (err) {
            if (lastUidRef.current === uid) {
              setFailedSaves((prev) => ({
                ...prev,
                [payload.attemptId]: { uid, targetChildId, payload },
              }));
              setErrorBanner(err instanceof Error ? err.message : String(err));
            }
          } finally {
            activeSavesCountRef.current = Math.max(0, activeSavesCountRef.current - 1);
            if (activeSavesCountRef.current === 0) {
              setIsSyncing(false);
            }
          }
        });

      saveQueueRef.current[targetChildId] = task;
      await task;
    },
    []
  );

  // Resume saving queued completed problems once auth, family preferences, and child profiles resolve
  useEffect(() => {
    if (
      !user ||
      sessionExpired ||
      !familyLoaded ||
      childrenList.length === 0 ||
      pendingSaveRef.current.length === 0
    ) {
      return;
    }
    const targetChild =
      childrenList.find((c) => c.id === selectedChildId) ?? childrenList[0];
    if (!targetChild) return;
    const queued = pendingSaveRef.current;
    pendingSaveRef.current = [];
    for (const pending of queued) {
      void commitSolvedAttempt(user.uid, targetChild.id, pending);
    }
  }, [user, sessionExpired, familyLoaded, childrenList, selectedChildId, commitSolvedAttempt]);

  // Automatically retry unsaved results after recovering from an expired session
  useEffect(() => {
    const wasExpired = prevSessionExpiredRef.current;
    prevSessionExpiredRef.current = sessionExpired;
    if (!wasExpired || sessionExpired || !user) return;
    const toRetry = Object.values(failedSaves).filter((item) => item.uid === user.uid);
    for (const item of toRetry) {
      void commitSolvedAttempt(item.uid, item.targetChildId, item.payload, {
        preserveStreak: true,
      });
    }
  }, [sessionExpired, user, failedSaves, commitSolvedAttempt]);

  const handleSubmitAnswer = useCallback(
    async (overrideValue?: string) => {
      if (feedback?.type === 'success') return;
      const primary = (overrideValue ?? userInput).trim();
      if (!primary) return;
      if (
        problem.inputType === 'quotientRemainder' &&
        secondaryInput.trim().length === 0
      ) {
        return;
      }
      if (overrideValue) setUserInput(overrideValue);

      const nextAttempts = attemptsCount + 1;
      setAttemptsCount(nextAttempts);

      const isCorrect = checkProblemAnswer(problem, primary, secondaryInput);

      if (!isCorrect) {
        setFeedback({
          type: 'retry',
          message: activeModule.retryHintMessage[lang],
        });
        if (problem.inputType !== 'choice') {
          setUserInput('');
          setSecondaryInput('');
          setActiveSlot('primary');
        }
        setShowHint(true);
        setHintUsed(true);
        if (
          auth.currentUser &&
          !sessionExpiredRef.current &&
          selectedChild.id !== 'preview-child'
        ) {
          const resetChildId = selectedChild.id;
          setChildrenList((prev) =>
            prev.map((c) => (c.id === resetChildId ? { ...c, streak: 0 } : c))
          );
          void updateDoc(doc(db, 'children', resetChildId), {
            streak: 0,
            updatedAt: serverTimestamp(),
          }).catch((err) => {
            console.warn('Failed to reset streak:', err);
          });
        }
        return;
      }

      const firstTry = nextAttempts === 1;
      const avatarLine = t.avatarPraise[selectedChild.avatar];
      const praisePool = avatarLine ? [avatarLine, ...t.greatJob] : t.greatJob;
      const praise = praisePool[Math.floor(Math.random() * praisePool.length)];
      setFeedback({
        type: 'success',
        message: praise,
        bonus: firstTry ? t.firstTryBonus : t.secondTryStar,
      });

      const durationSec = Math.max(
        0.1,
        Math.min(3600, Math.round(((Date.now() - startTimeRef.current) / 1000) * 10) / 10)
      );
      const expectedAnswerText =
        problem.expectedAnswerDisplay?.[lang] ?? problem.correctAnswer;

      const payload: PendingAttemptPayload = {
        attemptId: doc(collection(db, 'attempts')).id,
        problem,
        expectedAnswerText,
        firstTry,
        attemptsCount: nextAttempts,
        durationSec,
        hintUsed,
      };

      // Prompt Google Sign-In on first save (guest preview mode)
      if (!auth.currentUser) {
        pendingSaveRef.current.push(payload);
        const signedInUser = await ensureSignedIn();
        if (!signedInUser && !auth.currentUser) {
          pendingSaveRef.current = pendingSaveRef.current.filter(
            (item) => item.attemptId !== payload.attemptId
          );
        }
        return;
      }

      const targetChild =
        childrenList.find((c) => c.id === selectedChildId) ?? childrenList[0];

      // Preserve targetChildId in failedSaves if the session expired so cancelled re-auth stays visible
      if (sessionExpiredRef.current) {
        if (targetChild) {
          const uid = auth.currentUser.uid;
          setFailedSaves((prev) => ({
            ...prev,
            [payload.attemptId]: { uid, targetChildId: targetChild.id, payload },
          }));
        } else {
          pendingSaveRef.current.push(payload);
        }
        void ensureSignedIn({ forceReauth: true });
        return;
      }

      if (!targetChild) {
        pendingSaveRef.current.push(payload);
        return;
      }

      await commitSolvedAttempt(auth.currentUser.uid, targetChild.id, payload);
    },
    [
      activeModule.retryHintMessage,
      attemptsCount,
      childrenList,
      commitSolvedAttempt,
      ensureSignedIn,
      feedback?.type,
      hintUsed,
      lang,
      problem,
      secondaryInput,
      selectedChild.avatar,
      selectedChild.id,
      selectedChildId,
      t,
      userInput,
    ]
  );

  const handleToggleMode = async () => {
    if (mode === 'practice') {
      const currentUser = await ensureSignedIn();
      if (!currentUser) return;
      setMode('parent');
    } else {
      setMode('practice');
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    }
  };

  const syncStatus: SyncStatus = !user
    ? 'guest'
    : sessionExpired
      ? 'auth_expired'
      : listenerDegraded
        ? 'reconnecting'
        : isSyncing
          ? 'syncing'
          : 'synced';

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <Header
        lang={lang}
        t={t}
        mode={mode}
        user={user}
        childrenList={activeChildren}
        selectedChild={selectedChild}
        syncStatus={syncStatus}
        onToggleLang={() => void handleToggleLang()}
        onToggleMode={() => void handleToggleMode()}
        onSelectChild={(id) => void handleSelectChild(id)}
        onAddChild={handleAddChild}
        onSignIn={() => void ensureSignedIn({ forceReauth: sessionExpired })}
        onSignOut={() => void handleSignOutClick()}
      />

      {/* Sign-in prompt banner for guest preview mode */}
      {authReady && !user && (
        <div className="mx-auto mt-1.5 w-full max-w-3xl px-2.5 sm:mt-2 sm:px-4">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 rounded-xl border border-sky-200 bg-sky-50/95 px-2.5 py-1.5 text-[11px] leading-tight text-sky-950 shadow-xs sm:flex-nowrap sm:px-3 sm:text-xs">
            <span className="min-w-[160px] flex-1 font-semibold">{t.guestPrompt}</span>
            <div className="flex shrink-0 flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleSignInClick}
                className="inline-flex min-h-[28px] shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-sky-600 px-2.5 py-1 text-[11px] font-extrabold text-white transition hover:bg-sky-700 active:scale-95 sm:rounded-xl sm:text-xs"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>{t.signIn}</span>
              </button>
              {(needsExternalBrowser || isEmbeddedIframe()) && (
                <a
                  href={getStandaloneUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[28px] shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-sky-300 bg-white px-2.5 py-1 text-[11px] font-extrabold text-sky-900 hover:bg-sky-100 sm:rounded-xl sm:text-xs"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>{t.openInBrowser}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Re-authentication banner when an active session expires */}
      {user && sessionExpired && (
        <div className="mx-auto mt-1.5 w-full max-w-3xl px-2.5 sm:mt-2 sm:px-4">
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 rounded-xl border-2 border-rose-300 bg-rose-50 px-2.5 py-1.5 text-[11px] leading-tight text-rose-950 shadow-xs sm:flex-nowrap sm:px-3 sm:text-xs"
          >
            <span className="min-w-[160px] flex-1 font-semibold">{t.sessionExpiredPrompt}</span>
            <div className="flex shrink-0 flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => void ensureSignedIn({ forceReauth: true })}
                className="inline-flex min-h-[28px] shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-extrabold text-white transition hover:bg-rose-700 active:scale-95 sm:rounded-xl sm:text-xs"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>{t.signInAgain}</span>
              </button>
              {(needsExternalBrowser || isEmbeddedIframe()) && (
                <a
                  href={getStandaloneUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[28px] shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-rose-300 bg-white px-2.5 py-1 text-[11px] font-extrabold text-rose-900 hover:bg-rose-100 sm:rounded-xl sm:text-xs"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>{t.openInBrowser}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Persistent retry banner for unsaved results */}
      {Object.keys(failedSaves).length > 0 && (
        <div className="mx-auto mt-3 w-full max-w-3xl px-3 sm:px-4">
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-950"
          >
            <span>{t.unsavedResults(Object.keys(failedSaves).length)}</span>
            <button
              type="button"
              onClick={() => {
                for (const item of Object.values(failedSaves)) {
                  void commitSolvedAttempt(item.uid, item.targetChildId, item.payload, {
                    preserveStreak: true,
                  });
                }
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-700"
            >
              <RotateCw className="h-3 w-3" />
              <span>{t.retrySave}</span>
            </button>
          </div>
        </div>
      )}

      {/* Dismissible error banner */}
      {errorBanner && (
        <div className="mx-auto mt-3 w-full max-w-3xl px-3 sm:px-4">
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-900"
          >
            <span className="min-w-0 flex-1 break-words">{errorBanner}</span>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              className="rounded-lg bg-rose-200 px-2 py-1 text-[11px] font-bold text-rose-900"
            >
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
            submitting={false}
            onDigit={handleDigit}
            onBackspace={handleBackspace}
            onSelectSlot={setActiveSlot}
            onSubmitAnswer={(v) => void handleSubmitAnswer(v)}
            onToggleHint={handleToggleHint}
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
