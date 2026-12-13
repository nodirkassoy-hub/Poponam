/** Kichik, side-effectsiz yordamchi funksiyalar — validatsiya uchun. */

/**
 * "12", "12,5", " 12.5 " -> 12 / 12.5
 * Noto'g'ri yoki bo'sh qiymat -> null (0 emas!).
 */
export function parseDecimal(raw: string): number | null {
  const s = raw.trim().replace(',', '.')
  if (!s) return null
  // faqat raqam, bitta nuqta, ixtiyoriy minus (minus keyin rad etiladi)
  if (!/^-?\d*(?:\.\d+)?$/.test(s)) return null
  if (s === '.' || s === '-' || s === '-.') return null
  const n = Number(s)
  return Number.isFinite(n) ? n : null
}

/** Musbat son (0 dan katta). */
export function isPositive(n: number | null): n is number {
  return n !== null && Number.isFinite(n) && n > 0
}

/** Miqdor maydoniga faqat raqam/vergul/nuqtani kiritish. */
export function sanitizeNumericInput(raw: string): string {
  return raw.replace(/[^\d.,]/g, '').slice(0, 9)
}

/** Ko'rinadigan son: 20 -> "20", 12.5 -> "12,5" (uz/ru uchun vergul). */
export function formatQty(n: number): string {
  return Number.isInteger(n) ? String(n) : String(n).replace('.', ',')
}
