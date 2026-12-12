import 'server-only';
import { cookies } from 'next/headers';
import { adminAuth } from '@/lib/firebase/server';

export interface AdminSession {
  uid: string;
  email: string;
}

export async function currentAdmin(): Promise<AdminSession | null> {
  try {
    const token = (await cookies()).get('tyb_owner')?.value;
    if (!token) return null;
    const decoded = await adminAuth.verifySessionCookie(token, true);
    if (decoded.admin !== true) return null;
    return { uid: decoded.uid, email: decoded.email ?? '' };
  } catch {
    return null;
  }
}

export async function authorized(): Promise<boolean> {
  return (await currentAdmin()) !== null;
}
