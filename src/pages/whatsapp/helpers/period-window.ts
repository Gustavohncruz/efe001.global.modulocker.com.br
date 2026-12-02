import type { WppKpiWindow } from '../types'

export const WPP_WINDOW_HOURS: Record<WppKpiWindow, number> = {
  '24h': 24,
  '7d': 7 * 24,
  '15d': 15 * 24,
  '30d': 30 * 24
}

/** Chave do recorte de período no filtro ativo (e na URL). */
export const PERIODO_FILTER_KEY = 'messageCreatedAt[gte]'

/** Janela com que a listagem abre quando a URL não traz período. */
export const PERIODO_PADRAO: WppKpiWindow = '24h'

/** Início da janela em ISO, no formato esperado pelo `messageCreatedAt[gte]`. */
export const janelaDesde = (janela: WppKpiWindow) =>
  new Date(Date.now() - WPP_WINDOW_HOURS[janela] * 3_600_000).toISOString()

/**
 * Caminho inverso: descobre qual janela originou o `gte` que veio na URL.
 * O valor é um instante fixo e o "agora" avança, por isso a comparação aceita
 * 10% de folga — o suficiente para a tela ficar aberta um bom tempo sem que o
 * botão do período apague sozinho.
 */
export const janelaDoFiltro = (gte?: string): WppKpiWindow | null => {
  const inicio = gte ? new Date(gte).getTime() : NaN
  if (Number.isNaN(inicio)) return null

  const horas = (Date.now() - inicio) / 3_600_000
  const janelas = Object.keys(WPP_WINDOW_HOURS) as WppKpiWindow[]

  return (
    janelas.find(
      (janela) =>
        Math.abs(horas - WPP_WINDOW_HOURS[janela]) <=
        WPP_WINDOW_HOURS[janela] * 0.1
    ) ?? null
  )
}
