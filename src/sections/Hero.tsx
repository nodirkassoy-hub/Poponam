import { useApp } from '../app/AppContext'
import { IconArrowDown, IconArrowRight, IconPhone } from '../components/icons'
import { CONTACT, DENSITY_OPTIONS, MAX_THICKNESS_CM, PRODUCTS } from '../data/products'
import './Hero.css'

/** Hero: zavodning haqiqiy ishlab chiqarish surati orqa fonda. */
export default function Hero() {
  const { t } = useApp()

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section id="home" className="hero">
      {/* Orqa fon — zavod surati (oldindan o'lchamlar berilgan, CLS yo'q) */}
      <div className="hero__bg" aria-hidden="true">
        <picture>
          <source
            type="image/avif"
            srcSet="/images/hero-factory-800.avif 800w, /images/hero-factory-1600.avif 1600w"
            sizes="100vw"
          />
          <source
            type="image/webp"
            srcSet="/images/hero-factory-800.webp 800w, /images/hero-factory-1600.webp 1600w"
            sizes="100vw"
          />
          <img
            src="/images/hero-factory-1600.webp"
            alt="PENAPLAST zavodi ishlab chiqarish sexi"
            width={1600}
            height={900}
            fetchPriority="high"
            decoding="async"
          />
        </picture>
      </div>
      <div className="hero__overlay" aria-hidden="true" />
      <div className="hero__beam" aria-hidden="true" />

      <div className="hero__inner container">
        <div className="hero__content">
          <span className="hero__badge">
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
            <a href={CONTACT.phoneHref} className="btn btn--glass btn--lg">
              <IconPhone size={16} />
              {CONTACT.phone}
            </a>
          </div>

          {/* Mobil: kontakt tugmalari pastdagi panelda; desktopda raqam ko'rinadi */}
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

        {/* Suzuvchi ma'lumot kartasi — kompozitsiyani to'ldiradi, rasm ustida o'qiladi */}
        <aside className="hero__card">
          <span className="hero__cardtag">EPS · {t('brand.sub')}</span>
          <p className="hero__cardtitle">{t('product.white.name')}</p>
          <p className="hero__cardmeta">
            <span>{DENSITY_OPTIONS[0]}–{DENSITY_OPTIONS[DENSITY_OPTIONS.length - 1]} kg/m³</span>
            <span>1000 × 2000 mm</span>
          </p>
          <button type="button" className="hero__cardbtn" onClick={() => scrollTo('products')}>
            {t('hero.cta1')}
            <IconArrowRight size={14} />
          </button>
        </aside>
      </div>

      <button type="button" className="hero__scroll" onClick={() => scrollTo('products')}>
        <span>{t('hero.scroll')}</span>
        <IconArrowDown size={15} />
      </button>
    </section>
  )
}
