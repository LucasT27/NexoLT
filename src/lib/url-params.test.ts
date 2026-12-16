import { describe, it, expect } from 'vitest';
import { readEntryParams } from './url-params';

describe('readEntryParams', () => {
  it('reads a valid problem, case and space insensitive', () => {
    expect(readEntryParams('?problema=stock').problemId).toBe('stock');
    expect(readEntryParams('?problema=%20Stock%20').problemId).toBe('stock');
    expect(readEntryParams('?problema=stock%20').problemId).toBe('stock');
  });
  it('ignores unknown or empty problems', () => {
    expect(readEntryParams('?problema=otra-cosa').problemId).toBeNull();
    expect(readEntryParams('?problema=').problemId).toBeNull();
    expect(readEntryParams('').problemId).toBeNull();
  });
  it('origin prefers ?origen, then utm_source:utm_campaign, trimmed to 80 chars', () => {
    expect(readEntryParams('?origen=mail-talleres&utm_source=x').origin).toBe('mail-talleres');
    expect(readEntryParams('?utm_source=mail&utm_campaign=consorcios').origin).toBe('mail:consorcios');
    expect(readEntryParams('?utm_source=mail').origin).toBe('mail');
    expect(readEntryParams(`?origen=${'a'.repeat(200)}`).origin).toHaveLength(80);
    expect(readEntryParams('?x=1').origin).toBeNull();
  });
});
