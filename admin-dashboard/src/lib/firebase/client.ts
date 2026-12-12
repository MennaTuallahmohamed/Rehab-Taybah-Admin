import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCx3K7-V5YkwC_9dUxBYtTJxEla0RrM9NI",
  authDomain: "rehab-taybah.firebaseapp.com",
  databaseURL: "https://rehab-taybah-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "rehab-taybah",
  messagingSenderId: "398250272560",
  appId: "1:398250272560:web:42a80e6407105ada7c0af5"
};

export const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const realtimeDb = getDatabase(app);
