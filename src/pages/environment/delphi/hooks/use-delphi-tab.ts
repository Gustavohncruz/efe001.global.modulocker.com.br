import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

export type DelphiTab = 'geral' | 'historico' | 'deploy' | 'migracoes'

export const DELPHI_TABS: { value: DelphiTab; label: string }[] = [
  { value: 'geral', label: 'Visão geral' },
  { value: 'historico', label: 'Histórico' },
  { value: 'deploy', label: 'Deploy' },
  { value: 'migracoes', label: 'Migrations' }
]

const isTab = (value: string | null): value is DelphiTab =>
  DELPHI_TABS.some((t) => t.value === value)

const HISTORY_KEYS = ['tipo', 'de', 'ate', 'servico', 'categoria', 'offset']

/**
 * @returns a aba ativa, guardada em `?aba=`; sair do histórico limpa os filtros dele
 */
export const useDelphiTab = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const param = searchParams.get('aba')
  const tab: DelphiTab = isTab(param) ? param : 'geral'

  const setTab = useCallback(
    (next: DelphiTab) =>
      setSearchParams(
        (params) => {
          if (next !== 'historico')
            HISTORY_KEYS.forEach((key) => params.delete(key))
          if (next === 'geral') params.delete('aba')
          else params.set('aba', next)
          return params
        },
        { replace: true }
      ),
    [setSearchParams]
  )

  return { tab, setTab }
}
