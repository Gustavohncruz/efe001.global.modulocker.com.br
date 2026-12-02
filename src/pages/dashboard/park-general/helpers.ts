import type { IModem } from '@/pages/network-devices/types'
import type { ParkGeneralCount } from '@/pages/dashboard/types'

/**
 * @returns `undefined` enquanto a fonte não informou total ou online
 */
export const contagemPorOnline = (
  total?: number | null,
  online?: number | null
): ParkGeneralCount | undefined =>
  total == null || online == null
    ? undefined
    : { total, online, offline: Math.max(total - online, 0) }

/**
 * @param total total da frota informado pela paginação, que pode passar dos modems carregados
 * @returns `parcial` quando a contagem de online só cobre parte da frota
 */
export const contagemDeModems = (
  modems: IModem[] | undefined,
  total: number | undefined
) => {
  if (!modems || total == null) return { contagem: undefined, parcial: false }

  const online = modems.filter((modem) => modem.presence?.online).length

  return {
    contagem: contagemPorOnline(total, online),
    parcial: modems.length < total
  }
}
