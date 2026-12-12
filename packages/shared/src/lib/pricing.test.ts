import { describe, expect, it } from 'vitest';
import { trips, offers } from '../data';
import {
  applyOffer,
  canBook,
  customTripEstimate,
  isOfferActive,
  remainingAmount,
  tripTotal,
} from './pricing';

const trip = trips[0];
const offer = offers.find((o) => o.tripId === trip.id);

describe('applyOffer', () => {
  it('applies a percentage discount', () => {
    expect(applyOffer(100, { ...offer!, kind: 'percentage', value: 30 })).toBe(70);
  });

  it('applies a fixed discount without going below zero', () => {
    expect(applyOffer(40, { ...offer!, kind: 'fixed', value: 50 })).toBe(0);
  });

  it('returns the original price without an offer', () => {
    expect(applyOffer(100)).toBe(100);
  });
});

describe('isOfferActive', () => {
  it('includes the first and last day', () => {
    const o = { ...offer!, startsAt: '2026-12-01', endsAt: '2026-12-25' };
    expect(isOfferActive(o, '2026-12-01')).toBe(true);
    expect(isOfferActive(o, '2026-12-25')).toBe(true);
    expect(isOfferActive(o, '2026-12-26')).toBe(false);
  });
});

describe('tripTotal', () => {
  it('prices adults and children separately', () => {
    const t = { ...trip, adultPrice: 100, childPrice: 50 };
    expect(tripTotal(t, { adults: 2, children: 1 })).toBe(250);
  });
});

describe('canBook', () => {
  const schedule = { id: 's', date: '2026-12-18', departureTime: '08:00', capacity: 25, booked: 22 };

  it('accepts a party that fits the remaining seats', () => {
    expect(canBook(schedule, { adults: 2, children: 1 })).toBe(true);
  });

  it('rejects a party larger than the remaining seats', () => {
    expect(canBook(schedule, { adults: 3, children: 1 })).toBe(false);
  });

  it('requires at least one adult', () => {
    expect(canBook(schedule, { adults: 0, children: 2 })).toBe(false);
  });
});

describe('customTripEstimate', () => {
  it('multiplies the places total by the party size', () => {
    expect(customTripEstimate([25, 30], 2)).toBe(110);
  });
});

describe('remainingAmount', () => {
  it('never returns a negative balance', () => {
    expect(remainingAmount(500, 200)).toBe(300);
    expect(remainingAmount(100, 150)).toBe(0);
  });
});
