// Server only. The free places left (lib/idea/offer.ts); null when the database does not answer (also during the build).
import prisma from '@/lib/prisma';
import { leftFrom, OFFER_KEY, parseAbsent, type OfferLeft } from './offer';

/** A team whose code already makes the package free does not take one of the 13 places. */
export async function offerState(): Promise<{ booked: number; absent: number; left: OfferLeft } | null> {
  try {
    const [booked, row] = await Promise.all([
      prisma.booking.count({ where: { meetingType: 'idea', status: 'CONFIRMED', OR: [{ discountCode: null }, { priceAfter: { gt: 0 } }] } }),
      prisma.setting.findUnique({ where: { key: OFFER_KEY } }),
    ]);
    const absent = parseAbsent(row?.value);
    return absent === null ? null : { booked, absent, left: leftFrom(booked, absent) };
  } catch {
    console.error('[idea] free places: the database did not answer');
    return null;
  }
}
