export type SaudiIdType = 'citizen' | 'resident';

export type SaudiIdInfo = {
  valid: boolean;
  /** 1 = citizen (هوية وطنية), 2 = resident (إقامة). */
  type: SaudiIdType | null;
  /** Birth date read from digits 2–7, interpreted as Hijri. */
  birthDate: { year: number; month: number; day: number } | null;
  reason: string | null;
};

/** Normalises Arabic-Indic digits and strips spaces and dashes. */
export function normalizeId(input: string): string {
  return input
    .replace(/[\u0660-\u0669]/g, (digit) => String(digit.codePointAt(0)! - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (digit) => String(digit.codePointAt(0)! - 0x06f0))
    .replace(/[\s\u200f\u200e-]/g, '');
}

/** Luhn mod 10 over the first nine digits, with the check digit as the tenth. */
export function checkDigit(firstNine: string): number {
  let sum = 0;
  for (let index = 0; index < 9; index += 1) {
    const digit = Number(firstNine[index]);
    if (Number.isNaN(digit)) throw new RangeError(`not a digit at ${index}: ${firstNine}`);
    if (index % 2 === 0) {
      const doubled = digit * 2;
      sum += doubled > 9 ? doubled - 9 : doubled;
    } else {
      sum += digit;
    }
  }
  return (10 - (sum % 10)) % 10;
}

export function isValidSaudiId(input: string): boolean {
  return parseSaudiId(input).valid;
}

/**
 * Reads a Saudi ID or Iqama number.
 * The birth date is a best-effort read of digits 2–7 as YYMMDD in Hijri: the
 * century is inferred (13xx for 50–99, 14xx for 00–49) because the number does
 * not carry it.
 */
export function parseSaudiId(input: string): SaudiIdInfo {
  const id = normalizeId(input);

  if (id.length !== 10 || !/^\d{10}$/.test(id)) {
    return { valid: false, type: null, birthDate: null, reason: 'الرقم لازم يكون ١٠ أرقام' };
  }
  const first = Number(id[0]);
  if (first !== 1 && first !== 2) {
    return { valid: false, type: null, birthDate: null, reason: 'الرقم لازم يبدأ بـ1 (مواطن) أو 2 (مقيم)' };
  }
  if (checkDigit(id.slice(0, 9)) !== Number(id[9])) {
    return { valid: false, type: null, birthDate: null, reason: 'خانة التحقق غير صحيحة' };
  }

  const type: SaudiIdType = first === 1 ? 'citizen' : 'resident';
  return { valid: true, type, birthDate: readBirthDate(id), reason: null };
}

function readBirthDate(id: string): SaudiIdInfo['birthDate'] {
  const shortYear = Number(id.slice(1, 3));
  const month = Number(id.slice(3, 5));
  const day = Number(id.slice(5, 7));
  const year = shortYear >= 50 ? 1300 + shortYear : 1400 + shortYear;
  if (month < 1 || month > 12 || day < 1 || day > 30) return null;
  return { year, month, day };
}

/** Groups as 1 234 567 890, which is how the number is usually read out. */
export function formatSaudiId(input: string): string {
  const id = normalizeId(input);
  if (id.length !== 10) return id;
  return `${id.slice(0, 1)} ${id.slice(1, 4)} ${id.slice(4, 7)} ${id.slice(7)}`;
}

/** Builds a complete, valid number from the first nine digits. */
export function completeId(firstNine: string): string {
  const base = normalizeId(firstNine);
  if (base.length !== 9 || !/^\d{9}$/.test(base)) throw new RangeError('need exactly nine digits');
  return `${base}${checkDigit(base)}`;
}
