import { useApp } from '../app/AppContext'
import ProductCard from '../components/ProductCard'
import { PRODUCTS } from '../data/products'
import './Products.css'

/** Mahsulotlar — faqat 3 ta kategoriya, filtr/qidiruvsiz (tez, sodda). */
export default function Products() {
  const { t } = useApp()

  return (
    <section id="products" className="section prods">
      <div className="container">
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
