import BrandMark from './BrandMark'
import './Logo.css'

interface Props {
  sub: string
  onClick?: () => void
  compact?: boolean
}

/**
 * Header / footer logotipi: zavod belgisi (PLAST CITY) + brend nomi.
 * Rasmiy belgi — vektor SVG, har qanday ekranda aniq ko'rinadi.
 */
export default function Logo({ sub, onClick, compact = false }: Props) {
  return (
    <a
      href="#home"
      className={`logo ${compact ? 'logo--compact' : ''}`}
      onClick={(e) => {
        if (onClick) {
          e.preventDefault()
          onClick()
        }
      }}
      aria-label={`PLAST CITY — PENAPLAST`}
    >
      <span className="logo__mark">
        <BrandMark size={compact ? 38 : 44} className="logo__svg" title="PLAST CITY" />
      </span>
      <span className="logo__text">
        <span className="logo__name">PENAPLAST</span>
        <span className="logo__sub">{sub}</span>
      </span>
    </a>
  )
}
