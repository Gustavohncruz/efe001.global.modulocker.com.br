import type { ModulockerKind } from '../../types'

/**
 * Para onde clicar num Modulocker leva.
 *
 * Cada tipo tem painel próprio, e eles não seguem o mesmo formato: o do MLSW
 * recebe a série por **query string** (`params.get('serial')`), e não como
 * parâmetro de rota como os outros dois.
 *
 * O self storage não tem painel individual — só a listagem. Levar para lá é o
 * mais perto de honesto que dá: melhor abrir a lista do que um link que não
 * mostra o equipamento.
 *
 * @param kind tipo do Modulocker
 * @param serial série do equipamento
 * @returns o caminho, ou `undefined` quando não há série para navegar
 */
export const modulockerPanelPath = (
  kind?: ModulockerKind | null,
  serial?: string | null
): string | undefined => {
  if (!kind) return undefined

  if (kind === 'self-storage') return '/gvoffline/modulocker-gvoff'

  if (!serial) return undefined

  switch (kind) {
    case 'condo':
      return `/legacy/controlpanel/${serial}`
    case 'condo-evo':
      return `/condominiums/controlpanel/${serial}`
    case 'mlsw':
      return `/mlsw/painel/${encodeURIComponent(serial)}`
    default:
      return undefined
  }
}

export const modulockerKindLabel: Record<ModulockerKind, string> = {
  condo: 'Condomínio',
  'condo-evo': 'Condomínio EVO',
  mlsw: 'Guarda-Volumes',
  'self-storage': 'Self Storage'
}
