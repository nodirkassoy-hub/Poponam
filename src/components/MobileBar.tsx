import { useApp } from '../app/AppContext'
import { CONTACT } from '../data/products'
import { IconPhone } from './icons'
import './MobileBar.css'

/**
 * Mobil uchun doimiy pastki panel.
 * Suzuvchi qo'ng'iroq tugmasi (CallFab) bilan ustma-ust tushmasligi uchun
 * bu panel telefon raqamini takrorlamaydi.
 */
export default function MobileBar() {
  const { t, openOrder, orderOpen } = useApp()

  return (
    <div className={`mbar ${orderOpen ? 'is-hidden' : ''}`}>
      <button type="button" className="mbar__order" onClick={() => openOrder()}>
        {t('btn.order')}
      </button>
      <a href={CONTACT.telegramHref} target="_blank" rel="noopener noreferrer" className="mbar__call">
        <span>Telegram</span>
        <span className="mbar__handle">{CONTACT.telegram}</span>
      </a>
      <a href={CONTACT.phoneHref} className="mbar__icon" aria-label={`${t('btn.call')} ${CONTACT.phone}`}>
        <IconPhone size={18} />
      </a>
    </div>
  )
}
