export type Theme = {
  background: {
    primary: string
    secondary: string
    warning?: string
    success?: string
    error?: string
    tooggle: string
  }
  border: { primary: string; secondary: string }
  decoration: { main: string; opacity?: string; event?: string }
  text: {
    primary: string
    secondary?: string
    warning?: string
    success?: string
    error?: string
    opacity?: string
  }
  black: string
  white: string
}

export type ThemeMode = 'light' | 'dark'

/**
 * Paleta crua de cada modo. Espelhada em `src/index.css` como custom
 * properties (`--app-*`) sob `[data-theme]` — ao alterar um valor aqui, altere
 * o correspondente lá.
 *
 * Use apenas onde é obrigatório ter um valor de cor real em JavaScript (ex.:
 * ApexCharts, que calcula gradientes em runtime, e canvas). Na UI use `theme`,
 * que resolve via CSS e não re-renderiza na troca de modo.
 */
export const palettes: Record<ThemeMode, Theme> = {
  light: {
    background: {
      primary: '#f3f4f9',
      secondary: '#ffffff',
      tooggle: '#FFC675',
      success: '#FF650080',
      warning: '#6F7A8070'
    },
    border: { primary: '#e0e0e0', secondary: '#C1D0DB' },
    decoration: { main: '#FF6500', opacity: '#FF650030', event: '#FF650070' },
    text: {
      primary: '#011E3D',
      secondary: '#FF6500',
      success: '#27CE88',
      error: '#FB2C36',
      opacity: '#011E3D70',
      warning: '#FFC107'
    },
    black: '#000000',
    white: '#FFFFFF'
  },
  dark: {
    background: {
      primary: '#011E3D',
      secondary: '#222b36',
      tooggle: '#FFC675',
      success: '#A7BEDA80',
      warning: '#6F7A80'
    },
    border: { primary: '#011E3D', secondary: '#6F7A80' },
    decoration: { main: '#FF6500', opacity: '#FF650030', event: '#FF650070' },
    text: {
      primary: '#FFFFFF',
      secondary: '#FF6500',
      success: '#27CE88',
      error: '#FB2C36',
      opacity: '#FFFFFF80',
      warning: '#FFC107'
    },
    black: '#000000',
    white: '#FFFFFF'
  }
}

/**
 * Tema da aplicação. Cada campo é uma *referência* a uma CSS custom property,
 * não um valor de cor — e por isso o objeto é idêntico em light e em dark.
 *
 * Consequência: trocar o modo não altera nenhuma prop de nenhum componente. Só
 * o `data-theme` do `<html>` muda; o browser repinta sozinho e a árvore React
 * inteira (300+ consumidores de `useTheme`) fica intocada.
 */
export const theme: Theme = {
  background: {
    primary: 'var(--app-bg-primary)',
    secondary: 'var(--app-bg-secondary)',
    tooggle: 'var(--app-bg-toggle)',
    success: 'var(--app-bg-success)',
    warning: 'var(--app-bg-warning)'
  },
  border: {
    primary: 'var(--app-border-primary)',
    secondary: 'var(--app-border-secondary)'
  },
  decoration: {
    main: 'var(--app-decoration-main)',
    opacity: 'var(--app-decoration-opacity)',
    event: 'var(--app-decoration-event)'
  },
  text: {
    primary: 'var(--app-text-primary)',
    secondary: 'var(--app-text-secondary)',
    success: 'var(--app-text-success)',
    error: 'var(--app-text-error)',
    opacity: 'var(--app-text-opacity)',
    warning: 'var(--app-text-warning)'
  },
  black: '#000000',
  white: '#FFFFFF'
}

const TOKEN_REF = /^var\((--app-[a-z-]+)\)$/

const roundAlpha = (alpha: number) => Math.round(alpha * 1000) / 1000

/**
 * @param color cor em `#rrggbb` ou `#rrggbbaa`
 * @returns canais separados por espaço e alpha de 0 a 1; `undefined` se não for hex
 */
export const hexChannels = (color: string) => {
  const match = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(color)
  if (!match) return undefined
  const rgb = parseInt(match[1], 16)
  return {
    rgb: `${rgb >> 16} ${(rgb >> 8) & 255} ${rgb & 255}`,
    alpha: match[2] ? roundAlpha(parseInt(match[2], 16) / 255) : 1
  }
}

const collectAlphaTokens = (
  refs: object,
  raws: object[],
  found: Set<string>
): Set<string> => {
  Object.entries(refs).forEach(([key, ref]) => {
    const values = raws
      .map((raw) => (raw as Record<string, unknown>)[key])
      .filter((value) => value !== undefined)
    if (typeof ref === 'object' && ref !== null) {
      collectAlphaTokens(ref, values as object[], found)
      return
    }
    const token = typeof ref === 'string' ? TOKEN_REF.exec(ref)?.[1] : undefined
    const hasAlpha = values.some(
      (value) => typeof value === 'string' && (hexChannels(value)?.alpha ?? 1) < 1
    )
    if (token && hasAlpha) found.add(token)
  })
  return found
}

const alphaTokens = collectAlphaTokens(theme, Object.values(palettes), new Set())

/**
 * @param color cor do tema (`var(--app-…)`) ou hex; `undefined` vira `transparent`
 * @param alpha fração de 0 a 1 (ex.: `0.12` para o antigo sufixo `1F`)
 * @returns cor em `rgb(… / α)` sobre os canais `--app-…-rgb` do `index.css`,
 *   sem `color-mix()`, que o Safari do iOS descarta quando recebe `var()`
 */
export const withAlpha = (color: string | undefined, alpha: number) => {
  if (!color) return 'transparent'

  const token = TOKEN_REF.exec(color)?.[1]
  if (token) {
    return alphaTokens.has(token)
      ? `rgb(var(${token}-rgb) / calc(var(${token}-a) * ${alpha}))`
      : `rgb(var(${token}-rgb) / ${alpha})`
  }

  const hex = hexChannels(color)
  if (hex) return `rgb(${hex.rgb} / ${roundAlpha(hex.alpha * alpha)})`

  return `color-mix(in srgb, ${color} ${Math.round(alpha * 100)}%, transparent)`
}

/**
 * @param palette paleta crua do modo atual (`usePalette()`)
 * @returns cores de série para gráficos categóricos, na ordem de uso
 */
export const chartSeriesColors = (palette: Theme): string[] => [
  palette.decoration.main,
  '#3B82F6',
  palette.text.success ?? palette.decoration.main,
  palette.text.warning ?? palette.decoration.main,
  '#A855F7',
  palette.text.error ?? palette.decoration.main,
  '#14B8A6',
  '#94A3B8'
]
