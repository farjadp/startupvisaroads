// Server only. Reads the free places left (lib/idea/offer.ts); null when the database does not answer (also during the build).
import prisma from '@/lib/prisma';
import { leftFrom, OFFER_KEY, type OfferLeft } from './offer';

export async function offerLeft(): Promise<OfferLeft | null> {
  try {
    return leftFrom((await prisma.setting.findUnique({ where: { key: OFFER_KEY } }))?.value);
  } catch {
    console.error('[idea] free places: the database did not answer');
    return null;
  }
}
