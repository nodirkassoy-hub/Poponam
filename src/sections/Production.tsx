import { useApp } from '../app/AppContext'
import './Production.css'

/**
 * Ishlab chiqarish ketma-ketligi — 6 qadam, har birida o'z surati.
 * Tartib EPS texnologiyasiga mos: xomashyo → ko'pirtirish → qoliplash →
 * kesish → sifat nazorati → tayyor mahsulot.
 */
const STEPS = [
  { n: '01', k: 'prod.s1', d: 'prod.s1d', img: '/images/step-raw' },
  { n: '02', k: 'prod.s2', d: 'prod.s2d', img: '/images/step-expand' },
  { n: '03', k: 'prod.s3', d: 'prod.s3d', img: '/images/factory-hall' },
  { n: '04', k: 'prod.s4', d: 'prod.s4d', img: '/images/production-line' },
  { n: '05', k: 'prod.s5', d: 'prod.s5d', img: '/images/step-qc' },
  { n: '06', k: 'prod.s6', d: 'prod.s6d', img: '/images/factory-hall' },
]

export default function Production() {
  const { t } = useApp()

  return (
    <section id="production" className="section prd">
      <div className="prd__bg" aria-hidden="true" />

      <div className="container prd__inner">
        <div className="section-head section-head--center" data-reveal>
          <span className="eyebrow">{t('brand.sub')}</span>
          <h2 className="h-section">{t('prod.title')}</h2>
          <p className="lead">{t('prod.desc')}</p>
        </div>

        <ol className="prd__steps">
          {STEPS.map((s, i) => (
            <li
              key={s.n}
              className="prd__step"
              data-reveal="scale"
              style={{ '--reveal-delay': `${i * 60}ms` } as React.CSSProperties}
            >
              <figure className="prd__shot">
                <picture>
                  <source
                    type="image/avif"
                    srcSet={`${s.img}-480.avif 480w, ${s.img}-960.avif 960w`}
                    sizes="(max-width: 620px) 92vw, (max-width: 1000px) 46vw, 31vw"
                  />
                  <source
                    type="image/webp"
                    srcSet={`${s.img}-480.webp 480w, ${s.img}-960.webp 960w`}
                    sizes="(max-width: 620px) 92vw, (max-width: 1000px) 46vw, 31vw"
                  />
                  <img
                    src={`${s.img}-960.webp`}
                    alt={t(s.k)}
                    width={960}
                    height={640}
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
                <figcaption className="prd__num">{s.n}</figcaption>
              </figure>

              <div className="prd__text">
                <h3 className="prd__steptitle">{t(s.k)}</h3>
                <p className="prd__stepdesc">{t(s.d)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
