import { describe, expect, it } from 'vitest';
import { holdExpiresAt, isHoldingSeat, peopleOnTrip, type SeatClaim } from './holds';

const now = new Date('2026-12-12T12:00:00Z');
const claim = (over: Partial<SeatClaim> = {}): SeatClaim => ({
  id: 'a', kind: 'trip', slug: 'madinah', date: '2026-12-18', time: '08:00',
  adults: 2, children: 1, status: 'pending', createdAt: '2026-12-12T10:00:00Z', ...over,
});
const departure = { slug: 'madinah', date: '2026-12-18', time: '08:00' };

describe('seat holds', () => {
  it('holds a pending seat for 24 hours, then releases it', () => {
    expect(isHoldingSeat(claim(), now)).toBe(true);
    expect(isHoldingSeat(claim({ createdAt: '2026-12-11T12:00:01Z' }), now)).toBe(true);
    expect(isHoldingSeat(claim({ createdAt: '2026-12-11T12:00:00Z' }), now)).toBe(false);
    expect(holdExpiresAt(claim())).toBe('2026-12-13T10:00:00.000Z');
  });

  it('keeps a confirmed seat however old it is, and frees rejected or cancelled ones', () => {
    expect(isHoldingSeat(claim({ status: 'confirmed', createdAt: '2026-11-01T00:00:00Z' }), now)).toBe(true);
    expect(isHoldingSeat(claim({ status: 'rejected' }), now)).toBe(false);
    expect(isHoldingSeat(claim({ status: 'cancelled' }), now)).toBe(false);
  });

  it('never takes a seat for someone who is only on the waiting list', () => {
    expect(isHoldingSeat(claim({ waitlist: true }), now)).toBe(false);
    expect(isHoldingSeat(claim({ waitlist: true, status: 'confirmed' }), now)).toBe(true);
  });

  it('counts adults and children for that departure only', () => {
    const claims = [
      claim(),
      claim({ id: 'b', status: 'confirmed', adults: 1, children: 0 }),
      claim({ id: 'c', date: '2026-12-25' }),
      claim({ id: 'd', slug: 'uhud' }),
      claim({ id: 'e', kind: 'place' }),
    ];
    expect(peopleOnTrip(claims, departure, now)).toBe(4);
    expect(peopleOnTrip(claims, departure, now, 'a')).toBe(1);
  });
});
