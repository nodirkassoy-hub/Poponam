import { useApp } from '../app/AppContext'
import { CONTACT } from '../data/products'
import { IconPhone } from './icons'
import './CallFab.css'

/**
 * Doimiy suzuvchi qo'ng'iroq tugmasi.
 * • faqat CSS animatsiya (transform/opacity + box-shadow) — JS yo'q
 * • mobil xavfsiz hudud (safe-area) hisobga olinadi
 * • modal ochiq bo'lganda formani to'smaslik uchun pastga suriladi
 */
export default function CallFab() {
  const { t, orderOpen } = useApp()

  return (
    <a
      href={CONTACT.phoneHref}
      className={`cfab ${orderOpen ? 'is-hidden' : ''}`}
      aria-label={`${t('btn.call')} ${CONTACT.phone}`}
      title={CONTACT.phone}
    >
      <span className="cfab__pulse" aria-hidden="true" />
      <span className="cfab__ring" aria-hidden="true" />
      <IconPhone size={24} />
    </a>
  )
}
