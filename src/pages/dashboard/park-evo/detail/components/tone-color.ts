import type { Theme } from '@/theme'
import type { BoxStatus, DeviceTone } from '../../helpers'

/**
 * @param theme tema com CSS vars (`useTheme().theme`)
 * @returns a cor de texto do tom; `neutro` usa o texto principal
 */
export const toneColor = (theme: Theme, tone: DeviceTone): string =>
  ({
    ok: theme.text.success,
    atencao: theme.text.warning,
    critico: theme.text.error,
    neutro: theme.text.primary
  })[tone] ?? theme.text.primary

/**
 * @param theme tema com CSS vars
 * @returns a cor de cada estado de box
 */
export const boxStatusColor = (theme: Theme): Record<BoxStatus, string> => {
  const neutra = theme.text.opacity ?? theme.text.primary
  return {
    livre: theme.text.success ?? theme.decoration.main,
    ocupado: theme.decoration.main,
    aberto: theme.text.warning ?? theme.decoration.main,
    violado: theme.text.error ?? theme.decoration.main,
    offline: neutra,
    indisponivel: theme.border.secondary
  }
}
