interface Props {
  /** belgi kengligi (px) — balandlik nisbatdan hisoblanadi */
  size?: number
  className?: string
  /** ekran o'quvchilar uchun nom */
  title?: string
}

/**
 * PLAST CITY — zavodning rasmiy belgisi (vektor).
 * Uy tomi konturi + ramka + "PLAST CITY" yozuvi (PLAST — to'q, CITY — yashil).
 *
 * Geometriya asl logotip nisbatlariga mos (viewBox 720 × 440):
 * tom cho'qqisi 353/52, karniz 14..705, ramka devorlari 16..702,
 * matn asosi 312, sig'im 96px.
 *
 * `textLength` bilan o'lchamlar qat'iy belgilangan — shrift almashsa ham
 * yozuv ramkadan chiqib ketmaydi.
 */
export default function BrandMark({ size = 40, className = '', title }: Props) {
  return (
    <svg
      viewBox="0 0 720 440"
      width={size}
      height={(size * 440) / 720}
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      fill="none"
    >
      {title && <title>{title}</title>}

      {/* Tom konturi */}
      <path
        d="M14 193 353 52 705 193"
        stroke="#4CB324"
        strokeWidth="25"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Tom ostidagi gorizontal chiziq (butun kenglikda) */}
      <path d="M12 205H708" stroke="#4CB324" strokeWidth="25" strokeLinecap="square" />
      {/* Ramka: chap va o'ng devor + past */}
      <path
        d="M27 219V324H693V219"
        stroke="#4CB324"
        strokeWidth="22"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />

      {/* PLAST — to'q rang (mavzu rangiga bo'ysunadi) */}
      <text
        x="74"
        y="312"
        textLength="316"
        lengthAdjust="spacingAndGlyphs"
        fontFamily="Inter, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
        fontSize="96"
        fontWeight="900"
        fill="currentColor"
      >
        PLAST
      </text>
      {/* CITY — yashil */}
      <text
        x="412"
        y="312"
        textLength="253"
        lengthAdjust="spacingAndGlyphs"
        fontFamily="Inter, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
        fontSize="96"
        fontWeight="900"
        fill="#4CB324"
      >
        CITY
      </text>
    </svg>
  )
}
