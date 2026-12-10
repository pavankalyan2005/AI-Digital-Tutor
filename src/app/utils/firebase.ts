import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as fbSignOut,
  setPersistence,
  browserLocalPersistence,
  onAuthStateChanged,
  User,
  UserCredential,
} from "firebase/auth";

// Read Firebase Config from Environment Variables with verified project fallback
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBbyliB3CvAlYfzTHqDlQiZh0BLlZDSZuo",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "ai-digital-tutor.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "ai-digital-tutor",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "ai-digital-tutor.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1039364053982",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1039364053982:web:70236c2499540a48545b4f",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-GL2TGVJ8M6",
};

// Initialize Firebase App singleton
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);

// Ensure Firebase session persistence survives page reloads, rotation, and app restarts
setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.warn("[Firebase] setPersistence notice:", err?.message || err);
});

export function subscribeToFirebaseAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

/**
 * Creates a configured GoogleAuthProvider with prompt: "select_account"
 * to explicitly display Google's account chooser modal on every sign-in attempt.
 */
export function createGoogleProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({
    prompt: "select_account",
  });
  return provider;
}

export const googleProvider = createGoogleProvider();

/**
 * Signs out from Firebase auth session to guarantee that the next Google login
 * presents a clean account selection state.
 */
export async function signOutFromFirebase(): Promise<void> {
  try {
    await fbSignOut(auth);
  } catch (err) {
    console.warn("[Firebase] signOut warning:", err);
  }
}

/**
 * Executes Firebase Google Sign-In with Popup and explicit account selection.
 * Opens Google's account chooser modal every time.
 */
export async function signInWithGoogle(): Promise<{
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  idToken: string;
}> {
  // Always create a fresh provider with prompt: select_account
  const provider = createGoogleProvider();

  // If already signed in to Firebase from a previous session, sign out first
  // to ensure Google's account selection modal always appears
  if (auth.currentUser) {
    try {
      await fbSignOut(auth);
    } catch (_) {}
  }

  const result: UserCredential = await signInWithPopup(auth, provider);
  const firebaseUser = result.user;
  const idToken = await firebaseUser.getIdToken(true); // force refresh

  if (!idToken) {
    throw new Error("Unable to obtain Google verification token. Please choose your Google account again.");
  }

  if (!firebaseUser.email) {
    throw new Error("No verified email address found on the selected Google account.");
  }

  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    displayName: firebaseUser.displayName || firebaseUser.email.split("@")[0] || "Learner",
    photoURL: firebaseUser.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${firebaseUser.uid}`,
    idToken,
  };
}
