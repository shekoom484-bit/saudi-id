import { describe, expect, it } from 'vitest';
import { checkDigit, completeId, formatSaudiId, isValidSaudiId, normalizeId, parseSaudiId } from '../src/index.js';

describe('check digit', () => {
  it('is the Luhn mod 10 digit for the first nine', () => {
    for (const base of ['100000000', '200000000', '123456789', '109876543']) {
      const full = completeId(base);
      expect(full).toHaveLength(10);
      expect(Number(full[9])).toBe(checkDigit(base));
      expect(isValidSaudiId(full)).toBe(true);
    }
  });

  it('rejects a number with one digit changed', () => {
    const valid = completeId('105432198');
    for (let index = 0; index < 10; index += 1) {
      const changed = `${valid.slice(0, index)}${(Number(valid[index]) + 1) % 10}${valid.slice(index + 1)}`;
      expect(isValidSaudiId(changed)).toBe(false);
    }
  });
});

describe('parseSaudiId', () => {
  it('recognises a citizen and a resident', () => {
    expect(parseSaudiId(completeId('105432198')).type).toBe('citizen');
    expect(parseSaudiId(completeId('205432198')).type).toBe('resident');
  });

  it('explains why a number is refused', () => {
    expect(parseSaudiId('12345').reason).toMatch(/١٠ أرقام/);
    expect(parseSaudiId('3054321980').reason).toMatch(/يبدأ/);
    expect(parseSaudiId('1054321980').reason).toMatch(/التحقق/);
  });

  it('reads the Hijri birth date, and the century by inference', () => {
    expect(parseSaudiId(completeId('105120834')).birthDate).toEqual({ year: 1405, month: 12, day: 8 });
    expect(parseSaudiId(completeId('188051234')).birthDate).toEqual({ year: 1388, month: 5, day: 12 });
    expect(parseSaudiId(completeId('199990134')).birthDate).toBeNull();
  });
});

describe('normalisation', () => {
  it('accepts Arabic-Indic digits, spaces and dashes', () => {
    const valid = completeId('105432198');
    const arabic = valid.replace(/[0-9]/g, (d) => String.fromCodePoint(0x0660 + Number(d)));
    expect(normalizeId(arabic)).toBe(valid);
    expect(isValidSaudiId(`${valid.slice(0, 1)} ${valid.slice(1, 4)} ${valid.slice(4)}`)).toBe(true);
    expect(isValidSaudiId(`${valid.slice(0, 5)}-${valid.slice(5)}`)).toBe(true);
  });

  it('formats in groups', () => {
    expect(formatSaudiId('1054321987')).toBe('1 054 321 987');
    expect(formatSaudiId('123')).toBe('123');
  });
});
