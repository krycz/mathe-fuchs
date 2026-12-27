import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = initializeFirestore(
  app,
  { experimentalAutoDetectLongPolling: true },
  firebaseConfig.firestoreDatabaseId
);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: { providerId?: string | null; email?: string | null }[];
  };
}

export function getFirebaseErrorCode(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    return String((error as { code: unknown }).code);
  }
  return '';
}

export function isFirestoreAuthError(error: unknown): boolean {
  const code = getFirebaseErrorCode(error);
  return code === 'unauthenticated' || code === 'permission-denied';
}

export function isInvalidAuthSessionError(error: unknown): boolean {
  const code = getFirebaseErrorCode(error);
  if (
    code === 'auth/user-token-expired' ||
    code === 'auth/invalid-user-token' ||
    code === 'auth/user-disabled' ||
    code === 'auth/user-not-found' ||
    code === 'auth/token-expired' ||
    code === 'auth/invalid-credential'
  ) {
    return true;
  }
  const message = error instanceof Error ? error.message : String(error);
  return (
    message.includes('INVALID_REFRESH_TOKEN') || message.includes('TOKEN_EXPIRED')
  );
}

export async function verifyAuthSession(
  forceRefresh = false
): Promise<'valid' | 'expired' | 'offline'> {
  if (!auth.currentUser) return 'expired';
  try {
    await auth.currentUser.getIdToken(forceRefresh);
    return 'valid';
  } catch (err: unknown) {
    if (getFirebaseErrorCode(err) === 'auth/network-request-failed') {
      return 'offline';
    }
    if (isInvalidAuthSessionError(err)) {
      return 'expired';
    }
    return 'offline';
  }
}

export function logFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  const u = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u?.uid ?? null,
      email: u?.email ?? null,
      emailVerified: u?.emailVerified ?? null,
      isAnonymous: u?.isAnonymous ?? null,
      tenantId: u?.tenantId ?? null,
      providerInfo:
        u?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) ?? [],
    },
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  return errInfo;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo = logFirestoreError(error, operationType, path);
  throw new Error(JSON.stringify(errInfo));
}

export function getStandaloneUrl(): string {
  const url = new URL(window.location.href);
  if (url.hostname === '127.0.0.1') {
    url.hostname = 'localhost';
  }
  return url.toString();
}

export function isEmbeddedIframe(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export interface SignInResult {
  user: User | null;
  needsExternalBrowser: boolean;
  errorMessage: string | null;
}

export async function signInWithGoogle(): Promise<SignInResult> {
  // Normalize 127.0.0.1 to localhost because Firebase Auth authorizes localhost, not numeric IPv4
  const standaloneUrl = new URL(window.location.href);
  if (standaloneUrl.hostname === '127.0.0.1') {
    standaloneUrl.hostname = 'localhost';
    window.location.replace(standaloneUrl.toString());
    return { user: null, needsExternalBrowser: false, errorMessage: null };
  }

  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(auth, provider);
    return { user: cred.user, needsExternalBrowser: false, errorMessage: null };
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code: unknown }).code)
        : '';
    const message = err instanceof Error ? err.message : String(err);

    const popupBlocked =
      code === 'auth/popup-blocked' ||
      code === 'auth/popup-closed-by-user' ||
      code === 'auth/cancelled-popup-request' ||
      code === 'auth/unauthorized-domain';

    return {
      user: null,
      needsExternalBrowser: popupBlocked || isEmbeddedIframe(),
      errorMessage:
        code === 'auth/popup-closed-by-user'
          ? 'Sign-in popup was closed before completing.'
          : code === 'auth/unauthorized-domain'
            ? 'This domain is not yet authorized for Google Sign-In. Please reload in a minute or open directly.'
            : message,
    };
  }
}

export async function signOutUser(): Promise<void> {
  await firebaseSignOut(auth);
}
