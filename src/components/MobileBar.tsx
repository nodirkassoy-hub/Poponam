import { useApp } from '../app/AppContext'
import { CONTACT } from '../data/products'
import { IconPhone } from './icons'
import './MobileBar.css'

/**
 * Mobil uchun doimiy pastki panel.
 * Buyurtma tugmasi bu yerda YO'Q — u faqat mahsulot bo'limida.
 * Shu sababli panel qo'ng'iroq (chapda, katta) va Telegram (o'ngda) dan iborat.
 */
export default function MobileBar() {
  const { t, orderOpen } = useApp()

  return (
    <div className={`mbar ${orderOpen ? 'is-hidden' : ''}`}>
      <a href={CONTACT.phoneHref} className="mbar__call" aria-label={`${t('btn.call')} ${CONTACT.phone}`}>
        <span className="mbar__callicon" aria-hidden="true">
          <IconPhone size={17} />
        </span>
        <span className="mbar__calltext">
          <span className="mbar__label">{t('btn.call')}</span>
          <span className="mbar__num">{CONTACT.phone}</span>
        </span>
      </a>

      <a
        href={CONTACT.telegramHref}
        target="_blank"
        rel="noopener noreferrer"
        className="mbar__tg"
        aria-label={`Telegram ${CONTACT.telegram}`}
      >
        <span className="mbar__tgname">{t('order.orderBot')}</span>
        <span className="mbar__handle">{CONTACT.telegram}</span>
      </a>
    </div>
  )
}
