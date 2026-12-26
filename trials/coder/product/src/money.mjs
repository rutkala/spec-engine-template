/** Amounts are whole cents. */
export const format = (cents) => `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, '0')}`;
