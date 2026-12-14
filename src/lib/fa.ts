const faDigits = "۰۱۲۳۴۵۶۷۸۹";

/** Convert ASCII digits to Persian digits. */
export function fa(n: number | string) {
  return String(n).replace(/\d/g, (d) => faDigits[+d]);
}
