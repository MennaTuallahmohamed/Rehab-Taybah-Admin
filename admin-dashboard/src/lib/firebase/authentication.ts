import "server-only";
import { adminAuth, adminDb } from "@/lib/firebase/server";

const API_KEY = "AIzaSyCx3K7-V5YkwC_9dUxBYtTJxEla0RrM9NI";

export async function firebaseLogin(
  email: string,
  password: string
) {
  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        password,
        returnSecureToken: true
      }),
      cache: "no-store"
    }
  );

  const data = await response.json();

  if (!response.ok || !data.idToken) {
    throw new Error("INVALID_LOGIN");
  }

  const decoded = await adminAuth.verifyIdToken(data.idToken);

  const profile = await adminDb
    .collection("users")
    .doc(decoded.uid)
    .get();

  const sessionCookie = await adminAuth.createSessionCookie(
    data.idToken,
    { expiresIn: 5 * 24 * 60 * 60 * 1000 }
  );

  return {
    uid: decoded.uid,
    email: decoded.email,
    admin: decoded.admin === true,
    role: decoded.role || "customer",
    profile: profile.data(),
    sessionCookie
  };
}
