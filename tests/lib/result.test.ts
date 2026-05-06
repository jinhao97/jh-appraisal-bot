import { describe, expect, it } from 'vitest';
import { err, isErr, isOk, ok } from '@/lib/result';

describe('Result helpers', () => {
  it('narrows success and failure results', () => {
    const success = ok('saved');
    const failure = err(new Error('failed'));

    expect(isOk(success)).toBe(true);
    expect(isErr(success)).toBe(false);
    expect(isOk(failure)).toBe(false);
    expect(isErr(failure)).toBe(true);
  });
});
