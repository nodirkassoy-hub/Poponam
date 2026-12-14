/**
 * PENAPLAST — mahsulot va narx ma'lumotlari.
 * ==================================================================
 * YAGONA MANBA (single source of truth). Narxlar biznes tomonidan
 * tasdiqlangan (2026-12):
 *
 *  • OQ PENAPLAST   — zichlikka qarab 1 DONA (1000×2000 mm blok) narxi.
 *  • QORA PENAPLAST — grafit EPS, narxi oq bilan bir xil.
 *  • MAYDALANGAN    — granula, 1 kg = $1.
 *
 * MUHIM: bu narxlar DONA / KG uchun. Ular hech qachon m³ ga
 * ko'paytirilmaydi — m³ va dona o'rtasidagi konversiya tasdiqlanmagan.
 * ==================================================================
 */

export type ProductCategoryId = 'white' | 'black' | 'crushed'

/** Narx birligi — migdor qanday birlikda kiritiladi. */
export type PriceUnit = 'piece' | 'kg'

/** Zichlik (kg/m³). 24 uchun biznes narxi hali tasdiqlanmagan. */
export const DENSITY_OPTIONS: readonly number[] = [7, 10, 12, 15, 18, 24]

/**
 * Zichlik -> 1 dona blok narxi (USD).
 * Faqat tasdiqlangan qiymatlar. Ro'yxatda yo'q zichlik uchun narx
 * KO'RSATILMAYDI (priceForDensity null qaytaradi) — soxta narx yo'q.
 */
export const DENSITY_PRICES: Readonly<Record<number, number>> = {
  7: 32,
  10: 40,
  12: 50,
  15: 67,
  18: 79,
}

/** Maydalangan penaplast: 1 kg narxi (USD). */
export const CRUSHED_PRICE_PER_KG = 1

/** Maksimal qalinlik — 60 cm dan oshmaydi. */
export const MAX_THICKNESS_CM = 60

/** Mavjud qalinliklar (cm). */
export const THICKNESS_OPTIONS: readonly number[] = [1, 2, 3, 5, 10, 15, 20, 30, 40, 50, 60]

/** Standart blok o'lchami (mm). */
export const SHEET_SIZE = { width: 1000, length: 2000 }
export const SHEET_SIZE_LABEL = `${SHEET_SIZE.width} × ${SHEET_SIZE.length} mm`

/**
 * Zichlik uchun dona narxi. Tasdiqlanmagan zichlik uchun `null`.
 * Hech qachon "eng past zichlik narxi"ga fallback qilmaydi.
 */
export function priceForDensity(density: number): number | null {
  return DENSITY_PRICES[density] ?? null
}

export function formatPrice(value: number): string {
  return `$${value}`
}

export function formatPriceOrRequest(value: number | null): string {
  return value === null ? '—' : formatPrice(value)
}

export interface ProductCategory {
  id: ProductCategoryId
  /** WebP/AVIF bazaviy yo'l (480 / 960 variantlari mavjud) */
  image: string
  /** i18n kalitlari */
  nameKey: string
  shortKey: string
  descKey: string
  useKeys: string[]
  /** narx birligi: dona yoki kg */
  priceUnit: PriceUnit
  /** zichlik tanlash mavjudmi */
  hasDensity: boolean
  /** qalinlik tanlash mavjudmi */
  hasThickness: boolean
  densities: readonly number[]
  thicknesses: readonly number[]
}

export const PRODUCTS: readonly ProductCategory[] = [
  {
    id: 'white',
    image: '/images/product-white-eps',
    nameKey: 'product.white.name',
    shortKey: 'product.white.short',
    descKey: 'product.white.desc',
    useKeys: ['use.roofFloor', 'use.buildings', 'use.thermal'],
    priceUnit: 'piece',
    hasDensity: true,
    hasThickness: true,
    densities: DENSITY_OPTIONS,
    thicknesses: THICKNESS_OPTIONS,
  },
  {
    id: 'black',
    image: '/images/product-black-eps',
    nameKey: 'product.black.name',
    shortKey: 'product.black.short',
    descKey: 'product.black.desc',
    useKeys: ['use.facade', 'use.thermal', 'use.buildings'],
    priceUnit: 'piece',
    hasDensity: true,
    hasThickness: true,
    densities: DENSITY_OPTIONS,
    thicknesses: THICKNESS_OPTIONS,
  },
  {
    id: 'crushed',
    image: '/images/product-crushed-eps',
    nameKey: 'product.crushed.name',
    shortKey: 'product.crushed.short',
    descKey: 'product.crushed.desc',
    useKeys: ['use.lightConcrete', 'use.packaging', 'use.filling'],
    priceUnit: 'kg',
    hasDensity: false,
    hasThickness: false,
    densities: [],
    thicknesses: [],
  },
]

export function getProduct(id: ProductCategoryId): ProductCategory {
  return PRODUCTS.find((p) => p.id === id) ?? PRODUCTS[0]
}

/**
 * Mahsulot uchun birlik narxi.
 * `null` — narx tasdiqlanmagan (soxta raqam ko'rsatilmaydi).
 */
export function unitPrice(product: ProductCategory, density: number): number | null {
  if (product.priceUnit === 'kg') return CRUSHED_PRICE_PER_KG
  return priceForDensity(density)
}

export interface PriceBreakdown {
  /** 1 birlik narxi, null = noma'lum */
  unit: number | null
  /** jami, null = hisoblab bo'lmaydi */
  total: number | null
  unitLabelKey: 'unit.piece' | 'unit.kg'
}

/**
 * Narx hisobi. FAQAT bir xil birlikda ko'paytiradi:
 * dona × dona narxi, kg × kg narxi. m³ hech qachon dona narxiga
 * ko'paytirilmaydi.
 */
export function computePrice(
  product: ProductCategory,
  density: number,
  quantity: number | null,
): PriceBreakdown {
  const unitLabelKey = product.priceUnit === 'kg' ? 'unit.kg' : 'unit.piece'
  const unit = unitPrice(product, density)
  if (unit === null) return { unit: null, total: null, unitLabelKey }
  if (quantity === null || !Number.isFinite(quantity) || quantity <= 0) {
    return { unit, total: null, unitLabelKey }
  }
  const total = Math.round(unit * quantity * 100) / 100
  return { unit, total, unitLabelKey }
}

/** Tayyorlangan buyurtma ma'lumotlari (Telegram xabari uchun). */
export interface OrderPayload {
  productId: ProductCategoryId
  productName: string
  density: number | null
  thickness: number | null
  quantity: number
  unitKey: 'unit.piece' | 'unit.kg'
  unitPrice: number | null
  total: number | null
  comment: string
}

/** Zavod aloqa ma'lumotlari. */
export const CONTACT = {
  phone: '+998 99 513 22 22',
  phoneHref: 'tel:+998995132222',
  /**
   * Buyurtmalar BOT orqali qabul qilinadi.
   * Bot bilan suhbatda xabar oldindan to'ldirib bo'lmaydi (Telegram bot
   * havolasida ?text= ishlamaydi) — shuning uchun buyurtma matni nusxalanadi,
   * foydalanuvchi botga o'tib "Start" bosib, matnni qo'yib yuboradi.
   */
  telegram: '@plastcity_bot',
  telegramHref: 'https://t.me/plastcity_bot',
  telegramUsername: 'plastcity_bot',
  telegramIsBot: true,
  /** Zaxira: menejer bilan jonli aloqa (bot ishlamasa) */
  telegramManager: '@plastcityuz',
  telegramManagerHref: 'https://t.me/plastcityuz',
  email: 'info@penaplast.uz',
  emailHref: 'mailto:info@penaplast.uz',
  mapEmbedUrl: '',
}
