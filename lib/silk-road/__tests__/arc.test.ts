import { describe, it, expect } from 'vitest';
import { ARC, arcD, arcPoint, toPercent, travelEase } from '../arc';
import { checkVerdict } from '@/lib/fa/check-verdict';

describe('arrival arc', () => {
  it('draws the Stitch path', () => {
    expect(arcD(ARC)).toBe('M 1180 84 Q 760 14, 240 46');
  });
  it('starts at the origin and ends on the destination', () => {
    expect(arcPoint(ARC, 0)).toEqual({ x: 1180, y: 84 });
    expect(arcPoint(ARC, 1)).toEqual({ x: 240, y: 46 });
    const mid = arcPoint(ARC, 0.5);
    expect(mid.x).toBeLessThan(1180);
    expect(mid.y).toBeLessThan(84);
  });
  it('places dots by percentage so they stay round at any width', () => {
    expect(toPercent({ x: 720, y: 54 })).toEqual({ left: 50, top: 50 });
  });
  it('eases in and out, from 0 to 1', () => {
    expect(travelEase(0)).toBe(0);
    expect(travelEase(1)).toBe(1);
    expect(travelEase(0.5)).toBeCloseTo(0.5, 3);
    expect(travelEase(0.1)).toBeLessThan(0.1);
    expect(travelEase(0.9)).toBeGreaterThan(0.9);
  });
});

describe('self-check verdict', () => {
  it('counts answers until all are given', () => {
    expect(checkVerdict({ 0: true }, 4)).toMatchObject({ state: 'partial', title: '۱ از ۴ پاسخ داده شد', answered: 1, yes: 1 });
  });
  it('is ready when every answer is yes', () => {
    expect(checkVerdict({ 0: true, 1: true }, 2).title).toBe('روی کاغذ آماده‌اید');
  });
  it('lists the gaps when half or more are yes', () => {
    const v = checkVerdict({ 0: true, 1: false, 2: true, 3: false }, 4);
    expect(v.state).toBe('close');
    expect(v.body).toContain('شرط‌های ۲ و ۴');
  });
  it('is not ready below half', () => {
    expect(checkVerdict({ 0: false, 1: false, 2: true }, 3).state).toBe('notYet');
  });
});
