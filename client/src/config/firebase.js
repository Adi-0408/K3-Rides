import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';
import { getStorage } from 'firebase/storage';
import { getAnalytics, isSupported } from 'firebase/analytics';

// Firebase configuration provided for k3-transport
export const firebaseConfig = {
  apiKey: import.meta.env?.VITE_FIREBASE_API_KEY || "AIzaSyA8u7GJFvqn3ett0qwkpF9R17JB3ftF1iA",
  authDomain: import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN || "k3-transport.firebaseapp.com",
  projectId: import.meta.env?.VITE_FIREBASE_PROJECT_ID || "k3-transport",
  storageBucket: import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET || "k3-transport.firebasestorage.app",
  messagingSenderId: import.meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID || "761101960387",
  appId: import.meta.env?.VITE_FIREBASE_APP_ID || "1:761101960387:web:1f7b737726d178f04bce76",
  measurementId: import.meta.env?.VITE_FIREBASE_MEASUREMENT_ID || "G-6LKGGCMLJN"
};

// Initialize Firebase App instance
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize and export primary Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app);
export const storage = getStorage(app);

// Safe Analytics initialization for browser environments
let analytics = null;
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  }).catch(() => {
    // Analytics not supported in this environment
  });
}

export { analytics };
export default app;
