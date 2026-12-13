import { useApp } from '../app/AppContext'
import ProductCard from '../components/ProductCard'
import { PRODUCTS } from '../data/products'
import './Products.css'

/** Mahsulotlar — faqat 3 ta kategoriya, filtr/qidiruvsiz (tez, sodda). */
export default function Products() {
  const { t } = useApp()

  return (
    <section id="products" className="section prods">
      {/* Zavod ombori surati — bo'lim fonida, sust qatlam bilan */}
      <div className="prods__bg" aria-hidden="true">
        <picture>
          <source
            type="image/avif"
            srcSet="/images/products-bg-800.avif 800w, /images/products-bg-1600.avif 1600w"
            sizes="100vw"
          />
          <source
            type="image/webp"
            srcSet="/images/products-bg-800.webp 800w, /images/products-bg-1600.webp 1600w"
            sizes="100vw"
          />
          <img
            src="/images/products-bg-1600.webp"
            alt=""
            width={1600}
            height={900}
            loading="lazy"
            decoding="async"
          />
        </picture>
      </div>
      <div className="prods__veil" aria-hidden="true" />

      <div className="container prods__inner">
        <div className="section-head section-head--center" data-reveal>
          <span className="eyebrow">{t('brand.sub')}</span>
          <h2 className="h-section">{t('products.title')}</h2>
          <p className="lead">{t('products.desc')}</p>
        </div>

        <div className="prods__grid">
          {PRODUCTS.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
