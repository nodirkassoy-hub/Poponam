import { useApp } from '../app/AppContext'
import './Applications.css'

const APPS = [
  { k: 'app.1', img: '/images/app-residential', wide: true },
  { k: 'app.2', img: '/images/app-buildings' },
  { k: 'app.3', img: '/images/app-wall' },
  { k: 'app.4', img: '/images/app-roof' },
  { k: 'app.5', img: '/images/app-floor' },
  { k: 'app.6', img: '/images/app-cold' },
  { k: 'app.7', img: '/images/app-packaging' },
]

export default function Applications() {
  const { t } = useApp()

  return (
    <section className="section apps">
      <div className="container">
        <div className="section-head section-head--center" data-reveal>
          <span className="eyebrow">EPS</span>
          <h2 className="h-section">{t('app.title')}</h2>
          <p className="lead">{t('app.desc')}</p>
        </div>

        <div className="apps__grid">
          {APPS.map((a, i) => (
            <article
              key={a.k}
              className={`apps__card ${a.wide ? 'apps__card--wide' : ''}`}
              data-reveal="scale"
              style={{ '--reveal-delay': `${i * 60}ms` } as React.CSSProperties}
            >
              <picture>
                <source
                  type="image/avif"
                  srcSet={`${a.img}-480.avif 480w, ${a.img}-960.avif 960w`}
                  sizes={a.wide ? '(max-width: 760px) 92vw, 46vw' : '(max-width: 760px) 46vw, 23vw'}
                />
                <source
                  type="image/webp"
                  srcSet={`${a.img}-480.webp 480w, ${a.img}-960.webp 960w`}
                  sizes={a.wide ? '(max-width: 760px) 92vw, 46vw' : '(max-width: 760px) 46vw, 23vw'}
                />
                <img
                  src={`${a.img}-960.webp`}
                  alt={t(a.k)}
                  loading="lazy"
                  decoding="async"
                  width={960}
                  height={640}
                />
              </picture>
              <span className="apps__veil" aria-hidden="true" />
              <h3 className="apps__name">{t(a.k)}</h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
