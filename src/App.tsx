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
  type DocumentReference,
} from 'firebase/firestore';
import { ExternalLink, LogIn, RotateCw } from 'lucide-react';
import { Header, type SyncStatus } from './components/Header';
import { ParentPanel } from './components/ParentPanel';
import { PracticeView, type InputSlot } from './components/PracticeView';
import { checkProblemAnswer, generateProblemForChild, getChildModule } from './curricula/registry';
import type { ChildCurriculumPatch } from './curricula/types';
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
  DEFAULT_CHILD_SETTINGS,
  DEFAULT_G1_CONFIG,
  DEFAULT_G3_CONFIG,
  parseAttemptDoc,
  parseChildDoc,
  type AttemptLog,
  type ChildProfile,
  type FeedbackState,
  type GradeId,
  type Language,
  type Problem,
  type SubjectId,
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

const toMillis = (ts: Timestamp | null | undefined, fallback: number): number =>
  ts && typeof ts.toMillis === 'function' ? ts.toMillis() : fallback;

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

interface CommittedAttemptResult {
  nextStars: number;
  nextStreak: number;
  nextBestStreak: number;
  attempt: AttemptLog;
}

const STREAM_KEYS = ['family', 'children', 'attempts'] as const;
type StreamKey = (typeof STREAM_KEYS)[number];
type StreamEntry = { unsub: (() => void) | null; timer: number | null; retries: number; degraded: boolean };

function AuthBanner({
  tone,
  role,
  message,
  buttonLabel,
  externalLabel,
  showExternalLink,
  onAction,
}: {
  tone: 'sky' | 'rose';
  role?: 'alert';
  message: string;
  buttonLabel: string;
  externalLabel: string;
  showExternalLink: boolean;
  onAction: () => void;
}) {
  const s =
    tone === 'rose'
      ? {
          box: 'border-2 border-rose-300 bg-rose-50 text-rose-950',
          btn: 'bg-rose-600 text-white hover:bg-rose-700',
          link: 'border-rose-300 bg-white text-rose-900 hover:bg-rose-100',
        }
      : {
          box: 'border border-sky-200 bg-sky-50/95 text-sky-950',
          btn: 'bg-sky-600 text-white hover:bg-sky-700',
          link: 'border-sky-300 bg-white text-sky-900 hover:bg-sky-100',
        };
  return (
    <div className="mx-auto mt-1.5 w-full max-w-3xl px-2.5 sm:mt-2 sm:px-4">
      <div
        role={role}
        className={`flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 rounded-xl px-2.5 py-1.5 text-[11px] leading-tight shadow-xs sm:flex-nowrap sm:px-3 sm:text-xs ${s.box}`}
      >
        <span className="min-w-[160px] flex-1 font-semibold">{message}</span>
        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onAction}
            className={`inline-flex min-h-[28px] shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition active:scale-95 sm:rounded-xl sm:text-xs ${s.btn}`}
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>{buttonLabel}</span>
          </button>
          {showExternalLink && (
            <a
              href={getStandaloneUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-[28px] shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-extrabold sm:rounded-xl sm:text-xs ${s.link}`}
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>{externalLabel}</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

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

  const startTimeRef = useRef<number>(Date.now());
  const seededUidRef = useRef<string | null>(null);
  const lastUidRef = useRef<string | null>(null);
  const saveQueueRef = useRef<Record<string, Promise<void>>>({});
  const activeSavesCountRef = useRef<number>(0);
  const pendingSaveRef = useRef<PendingAttemptPayload[]>([]);
  const langRef = useRef<Language>(lang);
  langRef.current = lang;
  const sessionExpiredRef = useRef<boolean>(sessionExpired);
  sessionExpiredRef.current = sessionExpired;
  const prevSessionExpiredRef = useRef<boolean>(sessionExpired);
  const listenerDegradedRef = useRef<boolean>(listenerDegraded);
  listenerDegradedRef.current = listenerDegraded;
  const reconnectListenersRef = useRef<((forceAll?: boolean) => void) | null>(null);

  const exerciseContextKey = `${selectedChild.id}:${activeModule.id}:${JSON.stringify(activeModule.resolveConfig(selectedChild))}`;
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

    const makeEntry = (): StreamEntry => ({ unsub: null, timer: null, retries: 0, degraded: false });
    const streams: Record<StreamKey, StreamEntry> = {
      family: makeEntry(),
      children: makeEntry(),
      attempts: makeEntry(),
    };

    const anyDegraded = () => STREAM_KEYS.some((k) => streams[k].degraded);
    const syncDegraded = () => {
      if (!disposed) setListenerDegraded(anyDegraded());
    };

    const clearStream = (key: StreamKey) => {
      const s = streams[key];
      s.unsub?.();
      s.unsub = null;
      if (s.timer !== null) {
        window.clearTimeout(s.timer);
        s.timer = null;
      }
    };

    const cleanupListeners = () => {
      for (const k of STREAM_KEYS) {
        clearStream(k);
        streams[k].retries = 0;
        streams[k].degraded = false;
      }
      listenerErrorActive = false;
      syncDegraded();
    };

    const markStreamHealthy = (key: StreamKey) => {
      const s = streams[key];
      s.degraded = false;
      s.retries = 0;
      if (s.timer !== null) {
        window.clearTimeout(s.timer);
        s.timer = null;
      }
      syncDegraded();
      if (!anyDegraded() && listenerErrorActive) {
        listenerErrorActive = false;
        if (!disposed) setErrorBanner(null);
      }
    };

    const scheduleReconnect = (uid: string, key: StreamKey, err: Error, op: OperationType, path: string) => {
      logFirestoreError(err, op, path);
      clearStream(key);
      streams[key].degraded = true;
      syncDegraded();

      const startTimer = () => {
        if (disposed || lastUidRef.current !== uid) return;
        const s = streams[key];
        const delayMs = Math.min(30_000, 1000 * 2 ** s.retries);
        s.retries += 1;
        if (s.retries === 2) {
          listenerErrorActive = true;
          setErrorBanner(err.message);
        }
        if (s.timer !== null) window.clearTimeout(s.timer);
        s.timer = window.setTimeout(() => {
          s.timer = null;
          attachStream(uid, key);
        }, delayMs);
      };

      if (isFirestoreAuthError(err)) {
        void verifyAuthSession(true).then((status) => {
          if (disposed || lastUidRef.current !== uid) return;
          if (status === 'expired') setSessionExpired(true);
          else startTimer();
        });
        return;
      }
      startTimer();
    };

    const attachStream = (uid: string, key: StreamKey) => {
      if (disposed || lastUidRef.current !== uid) return;
      clearStream(key);
      if (key === 'family') {
        streams.family.unsub = onSnapshot(
          doc(db, 'families', uid),
          (snap) => {
            markStreamHealthy('family');
            if (snap.exists()) {
              const data = snap.data();
              if (data.lang === 'de' || data.lang === 'en') setLang(data.lang);
              if (typeof data.selectedChildId === 'string' && data.selectedChildId) {
                setSelectedChildId(data.selectedChildId);
              }
            }
            setFamilyLoaded(true);
          },
          (err) => scheduleReconnect(uid, 'family', err, OperationType.GET, `families/${uid}`)
        );
      } else if (key === 'children') {
        streams.children.unsub = onSnapshot(
          query(collection(db, 'children'), where('ownerId', '==', uid)),
          (snap) => {
            markStreamHealthy('children');
            const loaded = snap.docs
              .map((d) => parseChildDoc(d.id, d.data(), uid))
              .sort((a, b) => toMillis(a.createdAt, 0) - toMillis(b.createdAt, 0));
            setChildrenList(loaded);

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
          (err) => scheduleReconnect(uid, 'children', err, OperationType.LIST, 'children')
        );
      } else {
        streams.attempts.unsub = onSnapshot(
          query(collection(db, 'attempts'), where('ownerId', '==', uid)),
          (snap) => {
            markStreamHealthy('attempts');
            const now = Date.now();
            setAttempts(
              snap.docs
                .map((d) => parseAttemptDoc(d.id, d.data(), uid))
                .sort((a, b) => toMillis(b.createdAt, now) - toMillis(a.createdAt, now))
            );
          },
          (err) => scheduleReconnect(uid, 'attempts', err, OperationType.LIST, 'attempts')
        );
      }
    };

    const reconnectStreams = (uid: string, forceAll = false) => {
      if (disposed || lastUidRef.current !== uid) return;
      for (const k of STREAM_KEYS) {
        if (forceAll || streams[k].degraded || !streams[k].unsub) {
          streams[k].retries = 0;
          attachStream(uid, k);
        }
      }
    };

    reconnectListenersRef.current = (forceAll = false) => {
      if (lastUidRef.current) reconnectStreams(lastUidRef.current, forceAll);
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
        if (prevUid !== null || nextUid === null) pendingSaveRef.current = [];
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
      for (const k of STREAM_KEYS) attachStream(nextUser.uid, k);
    });

    const unsubToken = onIdTokenChanged(auth, (tokenUser) => {
      if (tokenUser && tokenUser.uid === lastUidRef.current && (sessionExpiredRef.current || anyDegraded())) {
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
      const hasDegraded = anyDegraded();
      if (hasDegraded || isOnline || isPersistedPageShow || hiddenMs > 30_000) {
        void verifyAuthSession(hasDegraded).then((status) => {
          if (disposed || lastUidRef.current !== uid) return;
          if (status === 'expired') {
            setSessionExpired(true);
          } else if (status === 'valid') {
            setSessionExpired(false);
            if (hasDegraded || isOnline || isPersistedPageShow) {
              reconnectStreams(uid, isPersistedPageShow);
            }
          }
        });
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') hiddenAt = Date.now();
      else if (document.visibilityState === 'visible') handleResume(false, false);
    };
    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted) handleResume(false, true);
    };
    const handleOnline = () => handleResume(true, false);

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
  }, []);

  const ensureSignedIn = useCallback(async (options?: { forceReauth?: boolean }): Promise<User | null> => {
    if (auth.currentUser && !options?.forceReauth && !sessionExpiredRef.current) return auth.currentUser;
    const res = await signInWithGoogle();
    if (res.needsExternalBrowser) setNeedsExternalBrowser(true);
    setErrorBanner(res.errorMessage);
    if (res.user) {
      setSessionExpired(false);
      if (res.user.uid === lastUidRef.current) reconnectListenersRef.current?.(true);
    }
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
        setFailedSaves((prev) => {
          const entries = Object.entries(prev).filter(([, item]) => item.targetChildId !== childId);
          return entries.length === Object.keys(prev).length ? prev : Object.fromEntries(entries);
        });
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
      if (targetChildren.length > 0) {
        const batch = writeBatch(db);
        for (const c of targetChildren) {
          batch.update(doc(db, 'children', c.id), { stars: 0, streak: 0, bestStreak: 0, updatedAt: serverTimestamp() });
        }
        await batch.commit();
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
      setIsSyncing(true);

      const executeAttemptTransaction = (): Promise<CommittedAttemptResult | null> =>
        runTransaction(db, async (tx) => {
          const attemptRef = doc(db, 'attempts', payload.attemptId);
          const childRef = doc(db, 'children', targetChildId);
          const existingAttempt = await tx.get(attemptRef);
          if (existingAttempt.exists()) {
            const childSnap = await tx.get(childRef);
            if (!childSnap.exists()) return null;
            const childData = childSnap.data();
            const d = existingAttempt.data();
            return {
              nextStars: Number(childData.stars ?? 0),
              nextStreak: Number(childData.streak ?? 0),
              nextBestStreak: Number(childData.bestStreak ?? 0),
              attempt: parseAttemptDoc(
                payload.attemptId,
                {
                  ...d,
                  childId: d.childId ?? targetChildId,
                  childName: d.childName ?? childData.name ?? 'Kind 1',
                  category: d.category ?? payload.problem.category,
                  difficulty: d.difficulty ?? payload.problem.difficulty,
                  question: d.question ?? payload.problem.questionText.slice(0, 240),
                  expectedAnswer: d.expectedAnswer ?? payload.expectedAnswerText.slice(0, 40),
                  firstTry: d.firstTry ?? payload.firstTry,
                  attemptsCount: d.attemptsCount ?? payload.attemptsCount,
                  durationSec: d.durationSec ?? payload.durationSec,
                  hintUsed: d.hintUsed ?? payload.hintUsed,
                  createdAt: d.createdAt ?? Timestamp.now(),
                },
                uid
              ),
            };
          }

          const childSnap = await tx.get(childRef);
          if (!childSnap.exists()) throw new Error('Child profile no longer exists.');
          const data = childSnap.data();
          const currentStreak = Number(data.streak ?? 0);
          const childName = String(data.name ?? 'Kind 1');
          const nextStars = Number(data.stars ?? 0) + 1;
          const nextStreak = options?.preserveStreak ? currentStreak : payload.firstTry ? currentStreak + 1 : 0;
          const nextBestStreak = Math.max(Number(data.bestStreak ?? 0), nextStreak);
          const baseAttempt = {
            ownerId: uid,
            childId: targetChildId,
            childName,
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
          };

          tx.update(childRef, {
            stars: nextStars,
            streak: nextStreak,
            bestStreak: nextBestStreak,
            updatedAt: serverTimestamp(),
          });
          tx.set(attemptRef, { ...baseAttempt, createdAt: serverTimestamp() });

          return {
            nextStars,
            nextStreak,
            nextBestStreak,
            attempt: { id: payload.attemptId, ...baseAttempt, createdAt: Timestamp.now() },
          };
        });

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
                if (lastUidRef.current === uid) setSessionExpired(true);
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
                      ? { ...c, stars: committed.nextStars, streak: committed.nextStreak, bestStreak: committed.nextBestStreak }
                      : c
                  )
                );
                setAttempts((prev) =>
                  prev.some((a) => a.id === committed.attempt.id) ? prev : [committed.attempt, ...prev]
                );
              }
              setFailedSaves((prev) => {
                if (!(payload.attemptId in prev)) return prev;
                const next = { ...prev };
                delete next[payload.attemptId];
                return next;
              });
              if (listenerDegradedRef.current) reconnectListenersRef.current?.(false);
            }
          } catch (err) {
            if (lastUidRef.current === uid) {
              setFailedSaves((prev) => ({ ...prev, [payload.attemptId]: { uid, targetChildId, payload } }));
              setErrorBanner(err instanceof Error ? err.message : String(err));
            }
          } finally {
            activeSavesCountRef.current = Math.max(0, activeSavesCountRef.current - 1);
            if (activeSavesCountRef.current === 0) setIsSyncing(false);
          }
        });

      saveQueueRef.current[targetChildId] = task;
      await task;
    },
    []
  );

  // Resume saving queued completed problems once auth, family prefs, and child profiles resolve
  useEffect(() => {
    if (!user || sessionExpired || !familyLoaded || childrenList.length === 0 || pendingSaveRef.current.length === 0) {
      return;
    }
    const targetChild = childrenList.find((c) => c.id === selectedChildId) ?? childrenList[0];
    if (!targetChild) return;
    const queued = pendingSaveRef.current;
    pendingSaveRef.current = [];
    for (const pending of queued) void commitSolvedAttempt(user.uid, targetChild.id, pending);
  }, [user, sessionExpired, familyLoaded, childrenList, selectedChildId, commitSolvedAttempt]);

  // Automatically retry unsaved results after recovering from an expired session
  useEffect(() => {
    const wasExpired = prevSessionExpiredRef.current;
    prevSessionExpiredRef.current = sessionExpired;
    if (!wasExpired || sessionExpired || !user) return;
    for (const item of Object.values(failedSaves).filter((i) => i.uid === user.uid)) {
      void commitSolvedAttempt(item.uid, item.targetChildId, item.payload, { preserveStreak: true });
    }
  }, [sessionExpired, user, failedSaves, commitSolvedAttempt]);

  const handleSubmitAnswer = useCallback(
    async (overrideValue?: string) => {
      if (feedback?.type === 'success') return;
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
        if (auth.currentUser && !sessionExpiredRef.current && selectedChild.id !== 'preview-child') {
          const resetChildId = selectedChild.id;
          setChildrenList((prev) => prev.map((c) => (c.id === resetChildId ? { ...c, streak: 0 } : c)));
          void updateDoc(doc(db, 'children', resetChildId), { streak: 0, updatedAt: serverTimestamp() }).catch((err) => {
            console.warn('Failed to reset streak:', err);
          });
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
        pendingSaveRef.current.push(payload);
        if (!(await ensureSignedIn()) && !auth.currentUser) {
          pendingSaveRef.current = pendingSaveRef.current.filter((item) => item.attemptId !== payload.attemptId);
        }
        return;
      }

      const targetChild = childrenList.find((c) => c.id === selectedChildId) ?? childrenList[0];
      if (sessionExpiredRef.current) {
        if (targetChild) {
          const uid = auth.currentUser.uid;
          setFailedSaves((prev) => ({ ...prev, [payload.attemptId]: { uid, targetChildId: targetChild.id, payload } }));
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
    [activeModule.retryHintMessage, attemptsCount, childrenList, commitSolvedAttempt, ensureSignedIn, feedback?.type, hintUsed, lang, problem, secondaryInput, selectedChild.avatar, selectedChild.id, selectedChildId, t, userInput]
  );

  const handleToggleMode = async () => {
    if (mode === 'practice') {
      if (await ensureSignedIn()) setMode('parent');
    } else {
      setMode('practice');
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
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
  const failedList = Object.values(failedSaves);
  const showExternalLink = needsExternalBrowser || isEmbeddedIframe();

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
        onSignOut={() => {
          setErrorBanner(null);
          void signOutUser().then(() => setMode('practice'));
        }}
      />

      {authReady && !user && (
        <AuthBanner
          tone="sky"
          message={t.guestPrompt}
          buttonLabel={t.signIn}
          externalLabel={t.openInBrowser}
          showExternalLink={showExternalLink}
          onAction={() => void ensureSignedIn()}
        />
      )}

      {user && sessionExpired && (
        <AuthBanner
          tone="rose"
          role="alert"
          message={t.sessionExpiredPrompt}
          buttonLabel={t.signInAgain}
          externalLabel={t.openInBrowser}
          showExternalLink={showExternalLink}
          onAction={() => void ensureSignedIn({ forceReauth: true })}
        />
      )}

      {failedList.length > 0 && (
        <div className="mx-auto mt-1.5 w-full max-w-3xl px-2.5 sm:mt-2 sm:px-4">
          <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-950">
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
        <div className="mx-auto mt-1.5 w-full max-w-3xl px-2.5 sm:mt-2 sm:px-4">
          <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-rose-300 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-900">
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
            submitting={false}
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
