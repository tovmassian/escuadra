import { describe, expect, it } from 'vitest';
import { clockParts, clockText } from '@/lib/duration';

describe('clockText', () => {
  it('reads m:ss under an hour', () => {
    expect(clockText(0)).toBe('0:00');
    expect(clockText(7_000)).toBe('0:07');
    expect(clockText(102_000)).toBe('1:42');
    expect(clockText(3_599_000)).toBe('59:59');
  });

  it('reads h:mm:ss from an hour', () => {
    expect(clockText(3_600_000)).toBe('1:00:00');
    expect(clockText(3_727_000)).toBe('1:02:07');
  });

  it('rounds to the nearest second and never goes below zero', () => {
    expect(clockText(1_499)).toBe('0:01');
    expect(clockText(1_500)).toBe('0:02');
    expect(clockText(-40)).toBe('0:00');
  });

  it('carries a rounded-up second into the minute and the hour', () => {
    expect(clockText(59_500)).toBe('1:00');
    expect(clockText(3_599_500)).toBe('1:00:00');
  });
});

describe('clockParts', () => {
  it('splits a time for the spoken form', () => {
    expect(clockParts(3_727_000)).toEqual({ hours: 1, minutes: 2, seconds: 7 });
    expect(clockParts(42_000)).toEqual({ hours: 0, minutes: 0, seconds: 42 });
  });
});
