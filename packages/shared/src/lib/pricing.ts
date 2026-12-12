import type { Offer, SAR, Trip, TripSchedule } from '../types';

export interface PartySize {
  adults: number;
  children: number;
}

/** Applies an offer to a single price, never going below zero. */
export function applyOffer(price: SAR, offer?: Offer): SAR {
  if (!offer) return price;
  const discounted =
    offer.kind === 'percentage' ? price * (1 - offer.value / 100) : price - offer.value;
  return Math.max(0, Math.round(discounted));
}

/** Whether an offer is running on the given day (inclusive on both ends). */
export function isOfferActive(offer: Offer, today: string): boolean {
  return offer.startsAt <= today && today <= offer.endsAt;
}

export function tripTotal(trip: Trip, party: PartySize, offer?: Offer): SAR {
  const adult = applyOffer(trip.adultPrice, offer);
  const child = applyOffer(trip.childPrice, offer);
  return adult * party.adults + child * party.children;
}

export function seatsLeft(schedule: TripSchedule): number {
  return Math.max(0, schedule.capacity - schedule.booked);
}

/**
 * The server is the source of truth for capacity; this mirrors its rule so the
 * form can explain the problem before the request is sent.
 */
export function canBook(schedule: TripSchedule, party: PartySize): boolean {
  const people = party.adults + party.children;
  return party.adults >= 1 && people <= seatsLeft(schedule);
}

/** Estimated price for a custom trip: sum of the chosen places, per person. */
export function customTripEstimate(pricesPerPerson: SAR[], people: number): SAR {
  if (people < 1) return 0;
  return pricesPerPerson.reduce((sum, p) => sum + p, 0) * people;
}

export function remainingAmount(total: SAR, paid: SAR): SAR {
  return Math.max(0, total - paid);
}
