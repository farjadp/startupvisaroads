// Server only. Discount codes in the database (rules: ./codes.ts).
import prisma from '@/lib/prisma';
import type { CodeRow } from './codes';

export async function findCode(code: string): Promise<CodeRow | null> {
  return (await prisma.discountCode.findUnique({ where: { code } })) as CodeRow | null;
}
