/**
 * Telegram buyurtma qabul qilish qatlami.
 * ------------------------------------------------------------------
 * Sayt Telegram Bot API orqali to'g'ridan-to'g'ri xabar yubora olmaydi
 * (username'ga yozish uchun bot tokeni / server kerak). Shuning uchun
 * biz rasmiy akkaunt bilan suhbatni ochamiz va xabarni oldindan
 * to'ldiramiz — foydalanuvchi faqat "Send" tugmasini bosadi.
 *
 * Muhim:
 *  • Yuborilgani haqida yolg'on "muvaffaqiyatli" xabari YO'Q.
 *  • Barcha URL kodlash encodeURIComponent orqali (kirill/lotin OK).
 *  • iOS/Android/desktop deep link + web fallback.
 */

import { CONTACT, type OrderPayload } from '../data/products'

export type Lang = 'uz' | 'ru' | 'en'

const L10N = {
  uz: {
    header: 'YANGI PENAPLAST BUYURTMASI',
    product: 'Mahsulot',
    density: 'Zichligi',
    thickness: 'Qalinligi',
    qty: 'Miqdori',
    unitPrice: 'Birlik narxi',
    total: 'Taxminiy jami',
    comment: 'Qo‘shimcha izoh',
    source: 'Buyurtma manbasi',
    request: 'kelishiladi (narx so‘rov bo‘yicha)',
    piece: 'dona',
    kg: 'kg',
  },
  ru: {
    header: 'НОВЫЙ ЗАКАЗ PENAPLAST',
    product: 'Товар',
    density: 'Плотность',
    thickness: 'Толщина',
    qty: 'Количество',
    unitPrice: 'Цена за единицу',
    total: 'Ориентировочная сумма',
    comment: 'Комментарий',
    source: 'Источник заказа',
    request: 'по запросу',
    piece: 'шт',
    kg: 'кг',
  },
  en: {
    header: 'NEW PENAPLAST ORDER',
    product: 'Product',
    density: 'Density',
    thickness: 'Thickness',
    qty: 'Quantity',
    unitPrice: 'Unit price',
    total: 'Estimated total',
    comment: 'Comment',
    source: 'Order source',
    request: 'on request',
    piece: 'pcs',
    kg: 'kg',
  },
} as const

/**
 * Buyurtma matnini tayyorlaydi. Sof funksiya — test qilish oson.
 * Maydonlar faqat mavjud bo'lsa qo'shiladi (maydalanganda qalinlik yo'q).
 */
export function buildOrderMessage(order: OrderPayload, lang: Lang = 'uz'): string {
  const s = L10N[lang] ?? L10N.uz
  const unit = order.unitKey === 'unit.kg' ? s.kg : s.piece
  const densityUnit = lang === 'ru' ? 'кг/м³' : 'kg/m³'
  const thicknessUnit = lang === 'ru' ? 'см' : 'cm'

  const lines: string[] = [s.header, '']
  lines.push(`${s.product}: ${order.productName}`)

  if (order.density !== null) {
    lines.push(`${s.density}: ${order.density} ${densityUnit}`)
  }
  if (order.thickness !== null) {
    lines.push(`${s.thickness}: ${order.thickness} ${thicknessUnit}`)
  }
  lines.push(`${s.qty}: ${formatNumber(order.quantity)} ${unit}`)

  lines.push(
    `${s.unitPrice}: ${
      order.unitPrice === null ? s.request : `${formatMoney(order.unitPrice)} / ${unit}`
    }`,
  )
  lines.push(
    `${s.total}: ${order.total === null ? s.request : formatMoney(order.total)}`,
  )

  if (order.comment.trim()) {
    lines.push('')
    lines.push(`${s.comment}: ${order.comment.trim()}`)
  }

  lines.push('')
  lines.push(`${s.source}: PENAPLAST website`)
  return lines.join('\n')
}

function formatMoney(v: number): string {
  return Number.isInteger(v) ? `$${v}` : `$${v.toFixed(2)}`
}

function formatNumber(v: number): string {
  return Number.isInteger(v) ? String(v) : String(v)
}

/**
 * Buyurtma qabul qiluvchi bot bilan suhbat havolasi.
 *
 * MUHIM: bot havolasida `?text=` ISHLAMAYDI — Telegram bot uchun kiritish
 * maydoni o'rniga "Start" tugmasini ko'rsatadi va matn yo'qoladi. Shuning
 * uchun buyurtma matni nusxalanadi (clipboard) va foydalanuvchi uni botga
 * qo'yib yuboradi. Bu yerda faqat toza bot havolasi qaytadi.
 */
export function telegramOrderUrl(_order?: OrderPayload, _lang: Lang = 'uz'): string {
  return CONTACT.telegramHref
}

/** Akkauntning oddiy havolasi (fallback). */
export const TELEGRAM_PROFILE_URL = CONTACT.telegramHref

/**
 * Telegramni ochadi va xabar formaga to'ldirilganini bildiradi.
 * Qaytaradi: `true` — oyna ochildi deb hisoblaymiz (bloklanmadi),
 * `false` — popup bloklandi, foydalanuvchiga qo'lda havola berilishi kerak.
 *
 * Sinxron chaqirilishi kerak (click handler ichida), aks holda iOS
 * popup bloklaydi. Shuning uchun bu funksiya async emas.
 */
export function openTelegramOrder(order: OrderPayload, lang: Lang = 'uz'): boolean {
  // Bot suhbatini ochishdan oldin matnni almashish buferiga nusxalaymiz
  copyText(buildOrderMessage(order, lang))
  const url = telegramOrderUrl(order, lang)
  try {
    const win = window.open(url, '_blank', 'noopener,noreferrer')
    if (win) return true
  } catch {
    /* pastga tushamiz */
  }
  // Popup bloklandi — aynan shu oynada ochamiz
  try {
    window.location.href = url
    return true
  } catch {
    return false
  }
}

/**
 * Matnni almashish buferiga nusxalash.
 * 1) Zamonaviy Clipboard API (https) — rad etsa, 2) eski textarea usuli.
 * `onFail` — ikkalasi ham ishlamasa chaqiriladi (matnni belgilash uchun).
 * Qaytaradi: true — nusxalash boshlandi deb hisoblaymiz.
 */
export function copyText(text: string, onFail?: () => void): boolean {
  const legacy = () => {
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.top = '-1000px'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      ta.setSelectionRange(0, text.length)
      const ok = document.execCommand('copy')
      document.body.removeChild(ta)
      if (!ok) onFail?.()
    } catch {
      onFail?.()
    }
  }

  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(undefined, legacy)
      return true
    }
  } catch {
    /* pastdagi usulga o'tamiz */
  }
  legacy()
  return true
}
