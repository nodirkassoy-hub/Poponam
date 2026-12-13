import { useApp } from '../app/AppContext'
import { IconArrowDown, IconArrowRight, IconPhone } from '../components/icons'
import { CONTACT, DENSITY_OPTIONS, MAX_THICKNESS_CM, PRODUCTS } from '../data/products'
import './Hero.css'

export default function Hero() {
  const { t, openOrder } = useApp()

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section id="home" className="hero">
      {/* Fon: sof CSS gradient + nozik to'r — 300 KB rasm yuklanmaydi, CLS yo'q */}
      <div className="hero__bg" aria-hidden="true" />
      <div className="hero__beam" aria-hidden="true" />

      <div className="hero__inner container">
        <div className="hero__content">
          <span className="hero__badge glass">
            <span className="hero__dot" />
            {t('hero.badge')}
          </span>

          <h1 className="hero__brand">{t('hero.title')}</h1>

          <p className="hero__headline">
            <span>{t('hero.headline1')}</span>
            <span className="hero__headline-2">{t('hero.headline2')}</span>
          </p>

          <p className="hero__desc">{t('hero.desc')}</p>

          <div className="hero__cta">
            <button
              type="button"
              className="btn btn--primary btn--lg"
              onClick={() => scrollTo('products')}
            >
              {t('hero.cta1')}
              <IconArrowRight size={16} />
            </button>
            <button type="button" className="btn btn--glass btn--lg" onClick={() => openOrder()}>
              {t('hero.cta2')}
            </button>
          </div>

          <a href={CONTACT.phoneHref} className="hero__phone">
            <span className="hero__phoneicon">
              <IconPhone size={15} />
            </span>
            <span className="hero__phonetext">
              <span className="hero__phonelabel">{t('btn.call')}</span>
              <span className="hero__phonenum">{CONTACT.phone}</span>
            </span>
          </a>

          <dl className="hero__stats">
            <div>
              <dt>{DENSITY_OPTIONS.length}</dt>
              <dd>{t('hero.stat1')}</dd>
            </div>
            <div>
              <dt>{MAX_THICKNESS_CM}</dt>
              <dd>{t('hero.stat2')}</dd>
            </div>
            <div>
              <dt>{PRODUCTS.length}</dt>
              <dd>{t('hero.stat3')}</dd>
            </div>
          </dl>
        </div>

        {/* Statik mahsulot vizuali — 3D o'rniga yengil, oldindan o'lchamlangan rasm */}
        <div className="hero__product">
          <picture>
            <source type="image/avif" srcSet="/images/product-white-eps-480.avif 480w, /images/product-white-eps-960.avif 960w" sizes="(max-width: 900px) 90vw, 520px" />
            <source type="image/webp" srcSet="/images/product-white-eps-480.webp 480w, /images/product-white-eps-960.webp 960w" sizes="(max-width: 900px) 90vw, 520px" />
            <img
              src="/images/product-white-eps-960.webp"
              alt={t('product.white.name')}
              width={960}
              height={640}
              decoding="async"
              fetchPriority="high"
            />
          </picture>
          <div className="hero__chips">
            <span className="hero__chip">EPS</span>
            <span className="hero__chip">1000 × 2000 mm</span>
          </div>
        </div>
      </div>

      <button type="button" className="hero__scroll" onClick={() => scrollTo('products')}>
        <span>{t('hero.scroll')}</span>
        <IconArrowDown size={15} />
      </button>
    </section>
  )
}
