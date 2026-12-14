import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { useApp } from '../app/AppContext'
import {
  CONTACT,
  MAX_THICKNESS_CM,
  PRODUCTS,
  THICKNESS_OPTIONS,
  computePrice,
  formatPrice,
  getProduct,
  priceForDensity,
  type OrderPayload,
  type ProductCategoryId,
} from '../data/products'
import { formatQty, isPositive, parseDecimal, sanitizeNumericInput } from '../lib/forms'
import { buildOrderMessage, copyText, openTelegramOrder } from '../lib/telegram'
import Modal from './Modal'
import { IconCheck, IconCopy, IconPhone, IconTelegram } from './icons'
import './OrderModal.css'

const DRAFT_KEY = 'penaplast-order-draft-v1'

interface Errors {
  quantity?: string
  thickness?: string
}

interface Draft {
  productId: ProductCategoryId
  density: number
  thicknessPreset: number
  thicknessCustom: string
  thicknessMode: 'preset' | 'custom'
  quantity: string
  comment: string
}

function readDraft(): Partial<Draft> {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return {}
    const d = JSON.parse(raw) as Partial<Draft>
    return d && typeof d === 'object' ? d : {}
  } catch {
    return {}
  }
}

/**
 * Modal wrapper. Ichki forma faqat ochiq bo'lganda mount bo'ladi, shuning
 * uchun holat har ochilishda toza boshlanadi — setState-in-effect kerak emas.
 */
export default function OrderModal() {
  const { orderOpen, closeOrder, orderSeq, orderPrefill, t } = useApp()

  return (
    <Modal
      open={orderOpen}
      onClose={closeOrder}
      label={t('order.title')}
      size="md"
      closeLabel={t('btn.close')}
    >
      <OrderForm key={orderSeq} prefill={orderPrefill} />
    </Modal>
  )
}

function OrderForm({ prefill }: { prefill: { productId: ProductCategoryId; density: number; thickness: number } }) {
  const { t, lang, densityLabel, thicknessLabel, units } = useApp()

  // Qoralama faqat BIR MARTA o'qiladi (har render da localStorage o'qilmaydi)
  const [draft] = useState<Partial<Draft>>(readDraft)

  const [productId, setProductId] = useState<ProductCategoryId>(prefill.productId)
  const [density, setDensity] = useState(prefill.density)
  const [thicknessMode, setThicknessMode] = useState<'preset' | 'custom'>(
    draft.thicknessMode === 'custom' ? 'custom' : 'preset',
  )
  const [thicknessPreset, setThicknessPreset] = useState(prefill.thickness)
  const [thicknessCustom, setThicknessCustom] = useState(draft.thicknessCustom ?? '')
  const [quantity, setQuantity] = useState(draft.quantity ?? '')
  const [comment, setComment] = useState(draft.comment ?? '')
  const [errors, setErrors] = useState<Errors>({})
  const [phase, setPhase] = useState<'idle' | 'preparing' | 'ready'>('idle')
  const [sentOrder, setSentOrder] = useState<OrderPayload | null>(null)
  const [copied, setCopied] = useState<'ok' | 'fail' | null>(null)
  const textRef = useRef<HTMLTextAreaElement>(null)
  const timerRef = useRef<number | undefined>(undefined)
  const draftTimer = useRef<number | undefined>(undefined)

  const product = getProduct(productId)
  const hasThickness = product.hasThickness
  const qtyUnit = product.priceUnit === 'kg' ? units.kg : units.piece

  // Qoralamani saqlash — debounce qilingan, har tugma bosishida yozmaydi
  useEffect(() => {
    window.clearTimeout(draftTimer.current)
    draftTimer.current = window.setTimeout(() => {
      try {
        const d: Draft = {
          productId,
          density,
          thicknessPreset,
          thicknessCustom,
          thicknessMode,
          quantity,
          comment,
        }
        localStorage.setItem(DRAFT_KEY, JSON.stringify(d))
      } catch {
        /* localStorage yopiq — muhim emas */
      }
    }, 450)
    return () => window.clearTimeout(draftTimer.current)
  }, [productId, density, thicknessPreset, thicknessCustom, thicknessMode, quantity, comment])

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  // Mahsulot almashganda — faqat tegishli maydonlar qoladi
  const pickProduct = useCallback((id: ProductCategoryId) => {
    const next = getProduct(id)
    setProductId(id)
    setErrors({})
    if (!next.hasThickness) {
      setThicknessMode('preset')
      setThicknessCustom('')
    }
    setDensity((prev) => (next.hasDensity && next.densities.includes(prev) ? prev : 15))
  }, [])

  const parsedQty = parseDecimal(quantity)
  const validQty = isPositive(parsedQty) ? parsedQty : null

  const customThickness = parseDecimal(thicknessCustom)
  const effectiveThickness = hasThickness
    ? thicknessMode === 'custom'
      ? customThickness !== null && customThickness > 0 && customThickness <= MAX_THICKNESS_CM
        ? customThickness
        : null
      : thicknessPreset
    : null

  const price = useMemo(
    () => computePrice(product, density, validQty),
    [product, density, validQty],
  )

  const unitLabel = price.unitLabelKey === 'unit.kg' ? units.kg : units.piece

  const validate = (): Errors => {
    const e: Errors = {}
    if (!quantity.trim()) e.quantity = t('order.errQty')
    else if (!validQty) e.quantity = t('order.errQtyInvalid')

    if (hasThickness) {
      if (thicknessMode === 'custom') {
        if (customThickness === null || customThickness <= 0 || customThickness > MAX_THICKNESS_CM) {
          e.thickness = t('order.errThickness')
        }
      } else if (!THICKNESS_OPTIONS.includes(thicknessPreset)) {
        e.thickness = t('order.errThickness')
      }
    }
    return e
  }

  const onSubmit = (ev: FormEvent) => {
    ev.preventDefault()
    if (phase !== 'idle' || sentOrder) return // ikki marta yuborishni to'sish
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) {
      const target = e.quantity ? 'order-qty' : 'order-thickness'
      document.getElementById(target)?.focus()
      return
    }
    if (!validQty) return

    const payload: OrderPayload = {
      productId: product.id,
      productName: t(product.nameKey),
      density: product.hasDensity ? density : null,
      thickness: effectiveThickness,
      quantity: validQty,
      unitKey: price.unitLabelKey,
      unitPrice: price.unit,
      total: price.total,
      comment: comment.trim(),
    }

    // Telegram AYNAN shu click gesture ichida ochiladi (iOS popup bloklamasin)
    openTelegramOrder(payload, lang)
    setSentOrder(payload)
    setPhase('preparing')
    timerRef.current = window.setTimeout(() => setPhase('ready'), 420)
  }

  // ---------- Tayyor holat ----------
  if (sentOrder) {
    const ready = phase === 'ready'
    const sentUrl = CONTACT.telegramHref
    const shownUnit = sentOrder.unitKey === 'unit.kg' ? units.kg : units.piece
    const message = buildOrderMessage(sentOrder, lang)

    const selectMessage = () => {
      // nusxalab bo'lmadi — matnni belgilaymiz, foydalanuvchi qo'lda ko'chiradi
      if (textRef.current) {
        textRef.current.focus()
        textRef.current.select()
      }
      setCopied('fail')
    }

    const doCopy = () => {
      copyText(message, selectMessage)
      setCopied((prev) => (prev === 'fail' ? 'fail' : 'ok'))
      window.setTimeout(() => setCopied((prev) => (prev === 'ok' ? null : prev)), 2200)
    }

    return (
      <div className="ordr ordr--done">
        <div className={`ordr__tick ${ready ? 'is-ready' : 'is-loading'}`} aria-hidden="true">
          {ready ? <IconCheck size={28} /> : <span className="ordr__spinner" />}
        </div>
        <h3 className="ordr__donetitle">{ready ? t('order.ready') : t('order.sending')}</h3>
        <p className="ordr__donenote">{ready ? t('order.readyNote') : t('order.telegramNote')}</p>

        <div className="ordr__summary">
          <div>
            <span>{t('order.product')}</span>
            <b>{sentOrder.productName}</b>
          </div>
          {sentOrder.density !== null && (
            <div>
              <span>{t('order.density')}</span>
              <b>{densityLabel(sentOrder.density)}</b>
            </div>
          )}
          {sentOrder.thickness !== null && (
            <div>
              <span>{t('order.thickness')}</span>
              <b>{thicknessLabel(sentOrder.thickness)}</b>
            </div>
          )}
          <div>
            <span>{t('order.qty')}</span>
            <b>
              {formatQty(sentOrder.quantity)} {shownUnit}
            </b>
          </div>
          <div className="ordr__summary-main">
            <span>{t('order.total')}</span>
            <b>
              {sentOrder.total === null ? t('order.priceRequest') : formatPrice(sentOrder.total)}
            </b>
          </div>
        </div>

        {/* Botga yuboriladigan tayyor matn */}
        <div className="ordr__msg">
          <div className="ordr__msghead">
            <span>{t('order.copyTitle')}</span>
            <button
              type="button"
              className={`ordr__copy ${copied === 'fail' ? 'is-fail' : ''}`}
              onClick={doCopy}
            >
              {copied === 'ok' ? <IconCheck size={13} /> : <IconCopy size={13} />}
              {copied === 'ok'
                ? t('order.copied')
                : copied === 'fail'
                  ? t('order.copyManual')
                  : t('order.copy')}
            </button>
          </div>
          <textarea
            ref={textRef}
            className="ordr__msgtext"
            value={message}
            readOnly
            rows={7}
            aria-label={t('order.copyTitle')}
          />
        </div>

        <ol className="ordr__steps3">
          <li>{t('order.step1')}</li>
          <li>{t('order.step2')}</li>
          <li>{t('order.step3')}</li>
        </ol>

        <a
          href={sentUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn--primary btn--block btn--lg"
          onClick={() => copyText(message, selectMessage)}
        >
          <IconTelegram size={17} />
          {t('order.openBot')}
        </a>

        <div className="ordr__doneacts">
          <div className="ordr__doneacts-row">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                setSentOrder(null)
                setPhase('idle')
              }}
            >
              {t('order.again')}
            </button>
            <a
              href={CONTACT.telegramManagerHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--glass"
            >
              <IconTelegram size={15} />
              {CONTACT.telegramManager}
            </a>
          </div>
          <a href={CONTACT.phoneHref} className="btn btn--ghost btn--block">
            <IconPhone size={15} />
            {CONTACT.phone}
          </a>
        </div>
      </div>
    )
  }

  // ---------- Forma ----------
  return (
    <form className="ordr" onSubmit={onSubmit} noValidate>
      <header className="ordr__head">
        <span className="badge">{t('brand.sub')}</span>
        <h3 className="ordr__title">{t('order.title')}</h3>
        <p className="ordr__desc">{t('order.desc')}</p>
      </header>

      {/* 1. Mahsulot turi — faqat 3 ta */}
      <fieldset className="ordr__group">
        <legend className="field-label">{t('order.product')}</legend>
        <div className="ordr__products" role="radiogroup" aria-label={t('order.product')}>
          {PRODUCTS.map((p) => {
            const active = p.id === productId
            return (
              <label key={p.id} className={`ordr__prod ${active ? 'is-active' : ''}`}>
                <input
                  type="radio"
                  name="order-product"
                  value={p.id}
                  checked={active}
                  onChange={() => pickProduct(p.id)}
                  className="ordr__prodradio"
                />
                <span className="ordr__prodpic" aria-hidden="true">
                  <picture>
                    <source type="image/webp" srcSet={`${p.image}-480.webp`} />
                    <img
                      src={`${p.image}-480.webp`}
                      alt=""
                      width={44}
                      height={44}
                      loading="lazy"
                      decoding="async"
                    />
                  </picture>
                </span>
                <span className="ordr__prodtext">
                  <span className="ordr__prodname">{t(p.nameKey)}</span>
                  <span className="ordr__prodsub">{t(p.shortKey)}</span>
                </span>
                <span className="ordr__prodtick" aria-hidden="true">
                  <IconCheck size={13} />
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <div className="ordr__grid">
        {/* 2. Zichlik — faqat oq/qora */}
        {product.hasDensity && (
          <div className="field">
            <label className="field-label" htmlFor="order-density">
              {t('order.density')}
            </label>
            <div className="select-wrap">
              <select
                id="order-density"
                className="select"
                value={density}
                onChange={(e) => setDensity(Number(e.target.value))}
              >
                {product.densities.map((d) => {
                  const p = priceForDensity(d)
                  return (
                    <option key={d} value={d}>
                      {densityLabel(d)} —{' '}
                      {p === null ? t('order.priceRequest') : `${formatPrice(p)} / ${units.piece}`}
                    </option>
                  )
                })}
              </select>
            </div>
          </div>
        )}

        {/* 3. Qalinlik — faqat oq/qora, erkin qiymat bilan */}
        {hasThickness && (
          <div className="field">
            <label
              className="field-label"
              htmlFor={thicknessMode === 'custom' ? 'order-thickness-custom' : 'order-thickness'}
            >
              {t('order.thickness')}
            </label>
            <div className="select-wrap">
              <select
                id="order-thickness"
                className="select"
                value={thicknessMode === 'custom' ? 'custom' : String(thicknessPreset)}
                onChange={(e) => {
                  const v = e.target.value
                  if (v === 'custom') {
                    setThicknessMode('custom')
                    setThicknessCustom('')
                  } else {
                    setThicknessMode('preset')
                    setThicknessPreset(Number(v))
                  }
                  setErrors((prev) => ({ ...prev, thickness: undefined }))
                }}
                aria-invalid={!!errors.thickness}
              >
                {THICKNESS_OPTIONS.map((th) => (
                  <option key={th} value={th}>
                    {thicknessLabel(th)}
                  </option>
                ))}
                <option value="custom">{t('order.custom')}…</option>
              </select>
            </div>

            {thicknessMode === 'custom' && (
              <div className="ordr__custom">
                <input
                  id="order-thickness-custom"
                  className="input"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={thicknessCustom}
                  onChange={(e) => {
                    setThicknessCustom(sanitizeNumericInput(e.target.value))
                    setErrors((prev) => ({ ...prev, thickness: undefined }))
                  }}
                  placeholder={t('order.customPh')}
                  aria-invalid={!!errors.thickness}
                  aria-describedby="order-thickness-hint"
                />
                <span className="ordr__suffix">{t('order.customUnit')}</span>
              </div>
            )}
            <span id="order-thickness-hint" className="ordr__hintline">
              {t('order.maxHint')}
            </span>
            {errors.thickness && (
              <span className="err" role="alert">
                {errors.thickness}
              </span>
            )}
          </div>
        )}

        {/* 4. Miqdori */}
        <div className={`field ${product.hasDensity ? '' : 'ordr__full'}`}>
          <label className="field-label" htmlFor="order-qty">
            {t('order.qty')} · {qtyUnit}
          </label>
          <div className="ordr__custom">
            <input
              id="order-qty"
              className="input"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={quantity}
              onChange={(e) => {
                setQuantity(sanitizeNumericInput(e.target.value))
                setErrors((prev) => ({ ...prev, quantity: undefined }))
              }}
              placeholder={t('order.qtyPh')}
              aria-invalid={!!errors.quantity}
            />
            <span className="ordr__suffix">{qtyUnit}</span>
          </div>
          {errors.quantity && (
            <span className="err" role="alert">
              {errors.quantity}
            </span>
          )}
        </div>

        {/* 5. Izoh */}
        <div className="field ordr__full">
          <label className="field-label" htmlFor="order-note">
            {t('order.note')} <span className="ordr__optional">({t('order.optional')})</span>
          </label>
          <textarea
            id="order-note"
            className="textarea"
            value={comment}
            onChange={(e) => setComment(e.target.value.slice(0, 500))}
            placeholder={t('order.notePh')}
            rows={2}
            maxLength={500}
          />
        </div>
      </div>

      {/* Live narx */}
      <section className="ordr__price" aria-live="polite">
        <div className="ordr__pricehead">
          <span className="ordr__pricelabel">{t('order.summary')}</span>
          <span className="ordr__pricechips">
            <span>{t(product.nameKey)}</span>
            {product.hasDensity && <span>{densityLabel(density)}</span>}
            {effectiveThickness !== null && <span>{thicknessLabel(effectiveThickness)}</span>}
            {validQty && (
              <span>
                {formatQty(validQty)} {qtyUnit}
              </span>
            )}
          </span>
        </div>

        <div className="ordr__row">
          <span>{t('order.unitPrice')}</span>
          <b>
            {price.unit === null
              ? t('order.priceRequest')
              : `${formatPrice(price.unit)} / ${unitLabel}`}
          </b>
        </div>
        <div className="ordr__row ordr__row--total">
          <span>{t('order.total')}</span>
          <b>
            {price.unit === null
              ? '—'
              : price.total === null
                ? '—'
                : formatPrice(price.total)}
          </b>
        </div>

        {price.unit === null && <p className="ordr__pricenote">{t('order.priceUnavailable')}</p>}
      </section>

      <p className="ordr__tg-note">
        <IconTelegram size={14} />
        <span>{t('order.telegramNote')}</span>
      </p>

      <div className="ordr__actions">
        <button type="submit" className="btn btn--primary btn--lg btn--block">
          <IconTelegram size={16} />
          {t('order.submit')}
        </button>
      </div>
    </form>
  )
}
