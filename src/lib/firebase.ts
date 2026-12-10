import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  ActivityActionType,
  ActivityLogItem,
  ProspectStateOverlay,
  UserProfile,
} from '../types/itad';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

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
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const userPath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: String(data.uid || user.uid),
        displayName: String(data.displayName || user.displayName || 'Alternant ITAD'),
        xp: Number(data.xp || 0),
        gamesPlayed: Number(data.gamesPlayed || 0),
        bestQuizScore: Number(data.bestQuizScore || 0),
        bestRoutingScore: Number(data.bestRoutingScore || 0),
        claimedMissions: Array.isArray(data.claimedMissions) ? data.claimedMissions : [],
      };
    }

    const safeName = (user.displayName || 'Alternant ITAD').slice(0, 100);
    const initialProfile = {
      uid: user.uid,
      displayName: safeName,
      xp: 0,
      gamesPlayed: 0,
      bestQuizScore: 0,
      bestRoutingScore: 0,
      claimedMissions: [] as string[],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, initialProfile);
    return {
      uid: user.uid,
      displayName: safeName,
      xp: 0,
      gamesPlayed: 0,
      bestQuizScore: 0,
      bestRoutingScore: 0,
      claimedMissions: [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function loadProspectStates(
  uid: string
): Promise<Record<string, ProspectStateOverlay>> {
  const path = `users/${uid}/prospectStates`;
  try {
    const q = query(
      collection(db, 'users', uid, 'prospectStates'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    const map: Record<string, ProspectStateOverlay> = {};
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      map[docSnap.id] = {
        ownerId: String(d.ownerId),
        accountId: String(d.accountId),
        status: d.status,
        estimatedDevices: Number(d.estimatedDevices || 0),
        notes: String(d.notes || ''),
        checkedTargets: Array.isArray(d.checkedTargets) ? d.checkedTargets : [],
        multiThreadBonusAwarded: Boolean(d.multiThreadBonusAwarded),
        pitchCopiedCount: Number(d.pitchCopiedCount || 0),
        nextFollowUp: String(d.nextFollowUp || ''),
      };
    });
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function loadActivityLogs(uid: string): Promise<ActivityLogItem[]> {
  const path = `users/${uid}/activityLogs`;
  try {
    const q = query(
      collection(db, 'users', uid, 'activityLogs'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(25)
    );
    const snap = await getDocs(q);
    const items: ActivityLogItem[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      const ts = d.createdAt as Timestamp | undefined;
      items.push({
        id: docSnap.id,
        ownerId: String(d.ownerId),
        actionType: d.actionType as ActivityActionType,
        accountId: String(d.accountId || ''),
        label: String(d.label || ''),
        pointsDelta: Number(d.pointsDelta || 0),
        createdAtMs: ts && typeof ts.toMillis === 'function' ? ts.toMillis() : Date.now(),
      });
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveProspectOverlay(
  uid: string,
  state: ProspectStateOverlay,
  existsInDb: boolean,
  profileUpdate?: { nextXp: number },
  activity?: {
    actionType: ActivityActionType;
    accountId: string;
    label: string;
    pointsDelta: number;
  }
): Promise<void> {
  const prospectRef = doc(db, 'users', uid, 'prospectStates', state.accountId);
  const path = `users/${uid}/prospectStates/${state.accountId}`;

  const sanitizedTargets = state.checkedTargets
    .slice(0, 10)
    .map((t) => t.slice(0, 80));

  const payloadBase = {
    ownerId: uid,
    accountId: state.accountId.slice(0, 32),
    status: state.status,
    estimatedDevices: Math.max(0, Math.min(100000, Math.round(state.estimatedDevices))),
    notes: state.notes.slice(0, 2000),
    checkedTargets: sanitizedTargets,
    multiThreadBonusAwarded: Boolean(state.multiThreadBonusAwarded),
    pitchCopiedCount: Math.max(0, Math.min(10000, Math.round(state.pitchCopiedCount))),
    nextFollowUp: state.nextFollowUp.slice(0, 20),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    if (existsInDb) {
      batch.update(prospectRef, payloadBase);
    } else {
      batch.set(prospectRef, {
        ...payloadBase,
        createdAt: serverTimestamp(),
      });
    }

    if (profileUpdate) {
      const userRef = doc(db, 'users', uid);
      batch.update(userRef, {
        xp: Math.max(0, Math.min(1000000, Math.round(profileUpdate.nextXp))),
        updatedAt: serverTimestamp(),
      });
    }

    if (activity) {
      const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const logRef = doc(db, 'users', uid, 'activityLogs', logId);
      batch.set(logRef, {
        ownerId: uid,
        actionType: activity.actionType,
        accountId: activity.accountId.slice(0, 32),
        label: activity.label.slice(0, 200),
        pointsDelta: Math.max(0, Math.min(2000, Math.round(activity.pointsDelta))),
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateProfileAndLog(
  uid: string,
  updates: Partial<Pick<UserProfile, 'xp' | 'gamesPlayed' | 'bestQuizScore' | 'bestRoutingScore' | 'claimedMissions'>>,
  activity?: {
    actionType: ActivityActionType;
    accountId: string;
    label: string;
    pointsDelta: number;
  }
): Promise<void> {
  const userPath = `users/${uid}`;
  try {
    const batch = writeBatch(db);
    const userRef = doc(db, 'users', uid);
    const cleanUpdates: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (typeof updates.xp === 'number') {
      cleanUpdates.xp = Math.max(0, Math.min(1000000, Math.round(updates.xp)));
    }
    if (typeof updates.gamesPlayed === 'number') {
      cleanUpdates.gamesPlayed = Math.max(0, Math.min(100000, Math.round(updates.gamesPlayed)));
    }
    if (typeof updates.bestQuizScore === 'number') {
      cleanUpdates.bestQuizScore = Math.max(0, Math.min(50000, Math.round(updates.bestQuizScore)));
    }
    if (typeof updates.bestRoutingScore === 'number') {
      cleanUpdates.bestRoutingScore = Math.max(0, Math.min(50000, Math.round(updates.bestRoutingScore)));
    }
    if (Array.isArray(updates.claimedMissions)) {
      cleanUpdates.claimedMissions = updates.claimedMissions.slice(0, 30).map((m) => m.slice(0, 64));
    }

    batch.update(userRef, cleanUpdates);

    if (activity) {
      const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const logRef = doc(db, 'users', uid, 'activityLogs', logId);
      batch.set(logRef, {
        ownerId: uid,
        actionType: activity.actionType,
        accountId: activity.accountId.slice(0, 32),
        label: activity.label.slice(0, 200),
        pointsDelta: Math.max(0, Math.min(2000, Math.round(activity.pointsDelta))),
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function updateDisplayName(uid: string, displayName: string): Promise<void> {
  const userPath = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: displayName.trim().slice(0, 100) || 'Alternant ITAD',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}
