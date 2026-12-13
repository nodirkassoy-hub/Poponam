import { useState } from 'react'
import { useApp } from '../app/AppContext'
import {
  SHEET_SIZE_LABEL,
  formatPrice,
  unitPrice,
  type ProductCategory,
} from '../data/products'
import { IconArrowRight } from './icons'
import './ProductCard.css'

interface Props {
  product: ProductCategory
  index: number
}

export default function ProductCard({ product, index }: Props) {
  const { t, openOrder, densityLabel, thicknessLabel, units } = useApp()
  const [density, setDensity] = useState(15)
  const [thickness, setThickness] = useState(20)

  const unit = unitPrice(product, density)

  return (
    <article
      className="pcard card card--hover"
      data-reveal="scale"
      style={{ '--reveal-delay': `${index * 70}ms` } as React.CSSProperties}
      onClick={() => openOrder({ productId: product.id, density, thickness })}
      role="group"
      aria-label={t(product.nameKey)}
    >
      <div className="pcard__media">
        <picture>
          <source
            type="image/avif"
            srcSet={`${product.image}-480.avif 480w, ${product.image}-960.avif 960w`}
            sizes="(max-width: 620px) 92vw, (max-width: 1150px) 46vw, 31vw"
          />
          <source
            type="image/webp"
            srcSet={`${product.image}-480.webp 480w, ${product.image}-960.webp 960w`}
            sizes="(max-width: 620px) 92vw, (max-width: 1150px) 46vw, 31vw"
          />
          <img
            src={`${product.image}-960.webp`}
            alt={t(product.nameKey)}
            loading="lazy"
            decoding="async"
            width={960}
            height={640}
          />
        </picture>
        <span className="pcard__tag">{t(product.shortKey)}</span>
      </div>

      <div className="pcard__body">
        <h3 className="pcard__name">{t(product.nameKey)}</h3>
        <p className="pcard__desc">{t(product.descKey)}</p>

        {/* Faqat mavjud parametrlar ko'rsatiladi */}
        {(product.hasDensity || product.hasThickness) && (
          <div className="pcard__selectors">
            {product.hasDensity && (
              <div className="field">
                <label className="field-label" htmlFor={`d-${product.id}`}>
                  {t('order.density')}
                </label>
                <div className="select-wrap">
                  <select
                    id={`d-${product.id}`}
                    className="select"
                    value={density}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => setDensity(Number(e.target.value))}
                  >
                    {product.densities.map((d) => (
                      <option key={d} value={d}>
                        {densityLabel(d)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {product.hasThickness && (
              <div className="field">
                <label className="field-label" htmlFor={`th-${product.id}`}>
                  {t('order.thickness')}
                </label>
                <div className="select-wrap">
                  <select
                    id={`th-${product.id}`}
                    className="select"
                    value={thickness}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => setThickness(Number(e.target.value))}
                  >
                    {product.thicknesses.map((th) => (
                      <option key={th} value={th}>
                        {thicknessLabel(th)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="pcard__specs">
          <div>
            <span>{product.priceUnit === 'kg' ? t('order.qty') : t('label.size')}</span>
            <b>
              {product.priceUnit === 'kg'
                ? `1 ${units.kg}`
                : SHEET_SIZE_LABEL}
            </b>
          </div>
          <div className="pcard__pricebox">
            <span>{t('label.price')}</span>
            <b className="pcard__price">
              {unit === null ? t('order.priceRequest') : formatPrice(unit)}
              {product.priceUnit === 'kg' && unit !== null && (
                <small className="pcard__per">/{units.kg}</small>
              )}
            </b>
          </div>
        </div>

        <div className="pcard__actions">
          <button
            type="button"
            className="btn btn--primary pcard__btn"
            aria-label={`${t('btn.order')} — ${t(product.nameKey)}`}
            title={t('btn.order')}
            onClick={(e) => {
              e.stopPropagation()
              openOrder({ productId: product.id, density, thickness })
            }}
          >
            <IconArrowRight size={16} />
          </button>
        </div>
      </div>
    </article>
  )
}
