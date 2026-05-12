import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  type UserCredential,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  balance: number;
  pgmCoin: number;
  createdAt: unknown;
}

export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<UserCredential> {
  // Step 1: Create Firebase Auth user (throws on failure)
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const uid = credential.user.uid;

  // Step 2: Write Firestore profile (non-fatal — log but don't block)
  try {
    await setDoc(doc(db, "users", uid), {
      uid,
      name,
      email,
      balance: 0,
      pgmCoin: 0,
      createdAt: serverTimestamp(),
    });
  } catch (firestoreErr) {
    console.error("[Register] Firestore write failed (auth still succeeded):", firestoreErr);
    // Auth succeeded — user can still log in; profile will be missing but won't block entry
  }

  return credential;
}

export async function loginUser(
  email: string,
  password: string
): Promise<UserCredential> {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function logoutUser(): Promise<void> {
  return signOut(auth);
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}
