import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { DICTS, UNITS, type Lang } from '../i18n/translations'
import {
  DENSITY_OPTIONS,
  THICKNESS_OPTIONS,
  type ProductCategoryId,
} from '../data/products'

export type Theme = 'dark' | 'light'

export interface OrderPrefill {
  productId: ProductCategoryId
  density: number
  thickness: number
}

interface AppState {
  lang: Lang
  setLang: (l: Lang) => void
  t: (key: string) => string
  units: { density: string; thickness: string; piece: string; kg: string }
  densityLabel: (d: number) => string
  thicknessLabel: (t: number) => string

  theme: Theme
  toggleTheme: () => void

  orderOpen: boolean
  /** har ochilganda oshadi — forma holatini toza boshlash uchun */
  orderSeq: number
  orderPrefill: OrderPrefill
  openOrder: (prefill?: Partial<OrderPrefill>) => void
  closeOrder: () => void
}

const Ctx = createContext<AppState | null>(null)

const DEFAULT_PREFILL: OrderPrefill = {
  productId: 'white',
  density: 15,
  thickness: 20,
}

function readTheme(): Theme {
  if (typeof window === 'undefined') return 'dark'
  const saved = window.localStorage.getItem('penaplast-theme')
  if (saved === 'light' || saved === 'dark') return saved
  return 'dark'
}

function readLang(): Lang {
  if (typeof window === 'undefined') return 'uz'
  const saved = window.localStorage.getItem('penaplast-lang')
  if (saved === 'uz' || saved === 'ru' || saved === 'en') return saved
  return 'uz'
}

function normalizeDensity(d: number) {
  return DENSITY_OPTIONS.includes(d) ? d : 15
}
function normalizeThickness(t: number) {
  return THICKNESS_OPTIONS.includes(t) ? t : 20
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readLang)
  const [theme, setTheme] = useState<Theme>(readTheme)
  const [orderOpen, setOrderOpen] = useState(false)
  const [orderPrefill, setOrderPrefill] = useState<OrderPrefill>(DEFAULT_PREFILL)
  const [orderSeq, setOrderSeq] = useState(0)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    window.localStorage.setItem('penaplast-theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = lang
    window.localStorage.setItem('penaplast-lang', lang)
  }, [lang])

  // Modal ochiq bo'lganda sahifa scroll qulfi
  useEffect(() => {
    if (!orderOpen) return
    const prev = document.body.style.overflow
    const prevPad = document.body.style.paddingRight
    const sbw = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (sbw > 0) document.body.style.paddingRight = `${sbw}px`
    return () => {
      document.body.style.overflow = prev
      document.body.style.paddingRight = prevPad
    }
  }, [orderOpen])

  const t = useCallback(
    (key: string) => DICTS[lang][key] ?? DICTS.uz[key] ?? key,
    [lang],
  )

  const units = UNITS[lang]

  const densityLabel = useCallback((d: number) => `${d} ${units.density}`, [units.density])
  const thicknessLabel = useCallback(
    (th: number) => `${th} ${units.thickness}`,
    [units.thickness],
  )

  const toggleTheme = useCallback(
    () => setTheme((p) => (p === 'dark' ? 'light' : 'dark')),
    [],
  )

  const openOrder = useCallback((prefill?: Partial<OrderPrefill>) => {
    setOrderPrefill((prev) => ({
      productId: prefill?.productId ?? prev.productId,
      density: normalizeDensity(prefill?.density ?? prev.density),
      thickness: normalizeThickness(prefill?.thickness ?? prev.thickness),
    }))
    setOrderSeq((n) => n + 1)
    setOrderOpen(true)
  }, [])

  const closeOrder = useCallback(() => setOrderOpen(false), [])

  const value = useMemo<AppState>(
    () => ({
      lang,
      setLang: setLangState,
      t,
      units,
      densityLabel,
      thicknessLabel,
      theme,
      toggleTheme,
      orderOpen,
      orderSeq,
      orderPrefill,
      openOrder,
      closeOrder,
    }),
    [
      lang,
      t,
      units,
      densityLabel,
      thicknessLabel,
      theme,
      toggleTheme,
      orderOpen,
      orderSeq,
      orderPrefill,
      openOrder,
      closeOrder,
    ],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp(): AppState {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
