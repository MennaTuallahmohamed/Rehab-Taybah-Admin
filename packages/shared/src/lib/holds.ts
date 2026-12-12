/** A booking request keeps its seats for this long while Marwa reviews it. */
export const HOLD_HOURS = 24;

export interface Departure {
  slug: string;
  date: string;
  time: string;
}

export interface SeatClaim extends Departure {
  id: string;
  kind: 'place' | 'trip';
  adults: number;
  children: number;
  status: 'pending' | 'confirmed' | 'rejected' | 'cancelled';
  createdAt: string;
  /** Asked to join a full trip: takes a seat only once confirmed. */
  waitlist?: boolean;
}

export function holdExpiresAt(claim: Pick<SeatClaim, 'createdAt'>): string {
  return new Date(new Date(claim.createdAt).getTime() + HOLD_HOURS * 3_600_000).toISOString();
}

export function isHoldingSeat(claim: SeatClaim, now: Date): boolean {
  if (claim.status === 'confirmed') return true;
  if (claim.status !== 'pending' || claim.waitlist) return false;
  return now.getTime() < new Date(holdExpiresAt(claim)).getTime();
}

/** People currently holding seats on one departure. `exceptId` leaves out the request being decided. */
export function peopleOnTrip(claims: SeatClaim[], departure: Departure, now: Date, exceptId?: string): number {
  return claims
    .filter(
      (c) =>
        c.kind === 'trip' &&
        c.id !== exceptId &&
        c.slug === departure.slug &&
        c.date === departure.date &&
        c.time === departure.time &&
        isHoldingSeat(c, now),
    )
    .reduce((sum, c) => sum + c.adults + c.children, 0);
}
