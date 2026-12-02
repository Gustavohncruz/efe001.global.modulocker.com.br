import { useMemo } from 'react'
import { useAppDataStore } from '@/store'

const CONTROL_PANEL_PAGE = 'guarda-volumes/control-panel'

export type ControlPanelTool =
  | 'terminal'
  | 'telaremota'
  | 'logapp'
  | 'eventos'
  | 'rebootrede'

const TOOLS: ControlPanelTool[] = [
  'terminal',
  'telaremota',
  'logapp',
  'eventos',
  'rebootrede'
]

/**
 * @returns as ferramentas liberadas pelos parâmetros da página
 * `guarda-volumes/control-panel` no perfil, na ordem da Central de Comandos;
 * `operacoes` libera os comandos de Android e de adaptadores de rede
 */
export const useControlPanelTools = () => {
  const { pages } = useAppDataStore()

  const allowedIds = useMemo(
    () =>
      pages
        ?.find(({ path }) => path.split('#')[0] === CONTROL_PANEL_PAGE)
        ?.path.split('#')[1]
        ?.split('&') ?? [],
    [pages]
  )

  const tools = useMemo(
    () => TOOLS.filter((tool) => allowedIds.includes(tool)),
    [allowedIds]
  )

  return {
    tools,
    canOperations: allowedIds.includes('operacoes'),
    canCrashAnalysis: allowedIds.includes('crashanalysis')
  }
}
