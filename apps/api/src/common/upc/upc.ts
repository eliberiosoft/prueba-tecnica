export const UPC_PATTERN = /^\d{12}$/;
const CHECK_DIGIT_MODULUS = 10;
const ODD_POSITION_WEIGHT = 3;

export function hasUpcFormat(code: string): boolean {
  return UPC_PATTERN.test(code);
}

export function hasValidCheckDigit(code: string): boolean {
  const digits = [...code].map(Number);
  const checkDigit = digits.pop();
  const weightedSum = digits.reduce(
    (sum, digit, index) => sum + digit * (index % 2 === 0 ? ODD_POSITION_WEIGHT : 1),
    0,
  );
  const expected =
    (CHECK_DIGIT_MODULUS - (weightedSum % CHECK_DIGIT_MODULUS)) % CHECK_DIGIT_MODULUS;
  return checkDigit === expected;
}
