/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'
import { themeStore } from '../store/theme.store'
import { palettes, theme, type Theme, type ThemeMode } from './theme'

type ThemeContextValue = {
  theme: Theme
  isMobile: boolean
  isTablet: boolean
  setMode: (mode: ThemeMode) => void
  toggleMode: () => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

/**
 * Contexto separado para o modo ativo.
 *
 * `theme` é constante (só referências a CSS custom properties), então o
 * contexto principal não é invalidado ao trocar de tema. Quem precisa saber
 * *qual* é o modo — e portanto aceita re-renderizar na troca — assina este
 * contexto via `useThemeMode`/`usePalette`.
 */
const ThemeModeContext = createContext<ThemeMode>('light')

export const useTheme = (): ThemeContextValue => {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeWrapper')
  }
  return context
}

/** Modo ativo. Re-renderiza na troca de tema — prefira `useTheme`. */
export const useThemeMode = (): ThemeMode => useContext(ThemeModeContext)

/**
 * Paleta com valores de cor reais do modo ativo, para APIs que não entendem
 * `var(--…)` (ApexCharts, canvas). Re-renderiza na troca de tema.
 */
export const usePalette = (): Theme => palettes[useThemeMode()]

const MOBILE_BREAKPOINT = 768
const TABLET_BREAKPOINT = 1024

const MOBILE_QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`
const TABLET_QUERY = `(min-width: ${MOBILE_BREAKPOINT}px) and (max-width: ${TABLET_BREAKPOINT - 1}px)`

const ThemeWrapper = ({ children }: PropsWithChildren) => {
  const active = themeStore((state) => state.activeTheme)
  const setActive = themeStore((state) => state.setActiveTheme)

  const [isMobile, setIsMobile] = useState(
    () => window.matchMedia(MOBILE_QUERY).matches,
  )
  const [isTablet, setIsTablet] = useState(
    () => window.matchMedia(TABLET_QUERY).matches,
  )

  // matchMedia dispara só ao cruzar o breakpoint; `resize` dispararia a cada
  // pixel, e cada leitura de `innerWidth` força reflow.
  useEffect(() => {
    const mobile = window.matchMedia(MOBILE_QUERY)
    const tablet = window.matchMedia(TABLET_QUERY)

    const onMobile = (event: MediaQueryListEvent) => setIsMobile(event.matches)
    const onTablet = (event: MediaQueryListEvent) => setIsTablet(event.matches)

    mobile.addEventListener('change', onMobile)
    tablet.addEventListener('change', onTablet)
    return () => {
      mobile.removeEventListener('change', onMobile)
      tablet.removeEventListener('change', onTablet)
    }
  }, [])

  useLayoutEffect(() => {
    const root = document.documentElement
    if (root.getAttribute('data-theme') === active) return

    // Suprime as transições de cor durante a troca (ver `index.css`), para que
    // a repintura aconteça de uma vez e não escalonada ao longo de 300ms.
    root.setAttribute('data-theme-switching', '')
    root.setAttribute('data-theme', active)

    const frame = requestAnimationFrame(() =>
      root.removeAttribute('data-theme-switching'),
    )
    return () => cancelAnimationFrame(frame)
  }, [active])

  // Lê o modo do store em vez de fechar sobre `active`, para que a identidade
  // do callback — e portanto a do value do contexto — sobreviva à troca.
  const toggleMode = useCallback(() => {
    const { activeTheme, setActiveTheme } = themeStore.getState()
    setActiveTheme(activeTheme === 'light' ? 'dark' : 'light')
  }, [])

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      isMobile,
      isTablet,
      setMode: setActive,
      toggleMode,
    }),
    [setActive, toggleMode, isMobile, isTablet],
  )

  return (
    <ThemeContext.Provider value={value}>
      <ThemeModeContext.Provider value={active}>
        {children}
      </ThemeModeContext.Provider>
    </ThemeContext.Provider>
  )
}

const appThemeWrapper = (page: React.ReactElement) => (
  <ThemeWrapper>{page}</ThemeWrapper>
)

export { appThemeWrapper }
