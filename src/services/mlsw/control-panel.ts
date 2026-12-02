/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IMlswKnownStatus,
  IMlswLiveStatus,
  IMlswShellResult,
  IMlswSqlResult
} from '@/pages/mlsw/types'
import type { CustomSWRConfiguration } from '@/types/common'

/**
 * O que o servidor já sabe do equipamento — inventário do último reporte (RP4),
 * presença e **quando aquilo foi colhido**.
 *
 * Responde na hora, inclusive com o equipamento fora do ar. É o que o painel
 * mostra antes de alguém pedir a leitura ao vivo.
 */
export const useGetKnownStatusService = (
  serialNumber?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/mlsw/known-status/${serialNumber}` },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as IMlswKnownStatus, ...rest }
}

/**
 * A leitura ao vivo: acorda uma conversa com o equipamento (DP1).
 *
 * Exata, mas só funciona com ele no ar e custa o tempo do round-trip. Por isso
 * é botão, e não carregamento automático da tela.
 */
export const useReadLiveStatusService = (serialNumber: string) => {
  const { mutate, ...rest } = useMutate('/mqttmlsw/status', 'POST')

  const read = async () =>
    (await mutate({ data: { serialNumber } })) as IMlswLiveStatus

  return { mutate: read, ...rest }
}

export const useResetAppService = (serialNumber: string) => {
  const { mutate, ...rest } = useMutate('/mqttmlsw/reset-app', 'POST')

  const reset = async (reason: string) =>
    await mutate({ data: { serialNumber, reason } })

  return { mutate: reset, ...rest }
}

export const useResetAndroidService = (serialNumber: string) => {
  const { mutate, ...rest } = useMutate('/mqttmlsw/reset-android', 'POST')

  const reset = async (reason: string) =>
    await mutate({ data: { serialNumber, reason } })

  return { mutate: reset, ...rest }
}

export const useReadSettingsService = (serialNumber: string) => {
  const { mutate, ...rest } = useMutate('/mqttmlsw/settings-read', 'POST')

  const read = async () => await mutate({ data: { serialNumber } })

  return { mutate: read, ...rest }
}

export const useWriteSettingsService = (serialNumber: string) => {
  const { mutate, ...rest } = useMutate('/mqttmlsw/settings-write', 'POST')

  const write = async (settings: Record<string, any>) =>
    await mutate({ data: { serialNumber, settings } })

  return { mutate: write, ...rest }
}

export const useExecShellService = (serialNumber: string) => {
  const { mutate, ...rest } = useMutate('/mqttmlsw/shell', 'POST')

  const exec = async (command: string) =>
    (await mutate({ data: { serialNumber, command } })) as IMlswShellResult

  return { mutate: exec, ...rest }
}

/**
 * SQL no banco local do equipamento (§11.1).
 *
 * O device devolve `{ count, rows }` — todo valor como string. Consulta de
 * leitura é o uso previsto: o suporte olha o banco de um equipamento que está
 * num local de instalação, sem ter como chegar nele.
 */
export const useExecSqlService = (serialNumber: string) => {
  const { mutate, ...rest } = useMutate('/mqttmlsw/sql', 'POST')

  const exec = async (query: string) =>
    (await mutate({ data: { serialNumber, query } })) as IMlswSqlResult

  return { mutate: exec, ...rest }
}

/** Envia ao equipamento a grade de boxes do template associado (§2.7) */
export const useWriteModulesService = (serialNumber: string) => {
  const { mutate, ...rest } = useMutate('/mqttmlsw/modules', 'POST')

  const write = async () => await mutate({ data: { serialNumber } })

  return { mutate: write, ...rest }
}
