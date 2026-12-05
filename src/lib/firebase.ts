import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyCY5pBzwJL0zt7qWMrg3BGgaRf0iCY9fH8",
  authDomain: "harsh-edits.firebaseapp.com",
  projectId: "harsh-edits",
  storageBucket: "harsh-edits.firebasestorage.app",
  messagingSenderId: "1034950361237",
  appId: "1:1034950361237:web:bb80028a597aed78ba5b9c",
  measurementId: "G-8EY8R9CGFT",
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export async function initAnalytics() {
  if (typeof window === "undefined") return null;
  if (await isSupported()) {
    return getAnalytics(app);
  }
  return null;
}
