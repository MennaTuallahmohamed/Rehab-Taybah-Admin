import "server-only";
import {
  initializeApp,
  getApps,
  applicationDefault
} from "firebase-admin/app";

import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getDatabase } from "firebase-admin/database";

const app = getApps()[0] ?? initializeApp({
  credential: applicationDefault(),
  projectId: "rehab-taybah",
  databaseURL: "https://rehab-taybah-default-rtdb.europe-west1.firebasedatabase.app"
});

export const adminAuth = getAuth(app);
export const adminDb = getFirestore(app);
export const adminRealtimeDb = getDatabase(app);

