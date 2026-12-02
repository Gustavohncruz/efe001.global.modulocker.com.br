import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IModem,
  IModemConnection,
  IModemModel,
  IModemListResponse,
  IModemResetPulse,
  IModemResetPulseResponse,
  IModemSettingsCode,
  IModemLiveStatus,
  IModemUsageSeries,
  IModemSimLine,
  ModemConnectionPeriod
} from '@/pages/network-devices/types'
import type { CustomSWRConfiguration } from '@/types/common'
import { omitKeys } from '@/helpers/filters'
import { toSearchBody } from '@/services/mlsw/to-search-body'
import { toModemResetPulse } from './to-modem-reset-pulse'

const BASE = '/network-device/modem'

export const MODEM_SITE_FILTER_KEY = 'siteId[eq]'

export const MODEM_FLEET_LIMIT = 500

/** @param params filtros ativos da listagem; o local fica de fora, o ec025 não o indexa */
export const useSearchModemsService = (
  params: Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `${BASE}/search`,
      method: 'POST',
      data: toSearchBody(omitKeys(params, [MODEM_SITE_FILTER_KEY]))
    },
    undefined,
    options
  )

  return { data: data as IModemListResponse | undefined, ...rest }
}

export const useGetModemSearchFiltersService = (
  options?: CustomSWRConfiguration
) => useGet({ url: `${BASE}/search/filters`, ...options })

export const useGetModemByIdService = (
  modemId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet({
    url: modemId ? `${BASE}/${modemId}` : undefined,
    ...options
  })

  return { data: data as IModem, ...rest }
}

/** Sessões no broker e janelas de keepalive do período, para o painel do modem. */
export const useGetModemConnectionService = (
  modemId: string | undefined,
  period: ModemConnectionPeriod,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet({
    url: modemId ? `${BASE}/${modemId}/connection?period=${period}` : undefined,
    ...options
  })

  return { data: data as IModemConnection | undefined, ...rest }
}

/** Linha do modem na Virtueyes; volta a perguntar enquanto há leitura na fila. */
export const useGetModemSimLineService = (
  modemId: string | undefined,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: modemId ? `${BASE}/${modemId}/sim-line` : undefined },
    undefined,
    {
      refreshInterval: (latest?: IModemSimLine) =>
        latest?.refreshing ? 5000 : 0,
      ...options
    }
  )

  return { data: data as IModemSimLine | undefined, ...rest }
}

/** Leitura ao vivo do aparelho. Só relê quando pedem: cada leitura vai ao modem. */
export const useGetModemLiveStatusService = (
  modemId: string | undefined,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: modemId ? `${BASE}/${modemId}/status` : undefined },
    undefined,
    { revalidateIfStale: false, revalidateOnReconnect: false, ...options }
  )

  return { data: data as IModemLiveStatus | undefined, ...rest }
}

/** Consumo móvel do período, com a série acumulada para o gráfico. */
export const useGetModemUsageService = (
  modemId: string | undefined,
  from: string | undefined,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: modemId && from ? `${BASE}/${modemId}/usage` : undefined,
      params: { from }
    },
    undefined,
    options
  )

  return { data: data as IModemUsageSeries | undefined, ...rest }
}

/** Histórico de sinal do aparelho, para o gráfico do detalhe. */
export const useGetModemSignalsService = (
  modemId?: string,
  limit = 288,
  options?: CustomSWRConfiguration
) =>
  useGet({
    url: modemId ? `${BASE}/${modemId}/signals?limit=${limit}` : undefined,
    ...options
  })

/**
 * @param payload dados do modem; a série e o código de fabricação nascem no backend
 * @returns o modem gravado, já com a série gerada
 */
export const useProvisionModemService = () =>
  useMutate(`${BASE}/provision`, 'POST')

/** O código que o operador digita na bancada. Sai só por aqui, nunca na listagem. */
export const useGetModemSettingsCodeService = (
  modemId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet({
    url: modemId ? `${BASE}/settings-code/${modemId}` : undefined,
    ...options
  })

  return { data: data as IModemSettingsCode, ...rest }
}

/** Rede gravada pela plataforma e settings do agente. Responde com o modem offline. */
export const useGetModemSettingsService = (
  modemId?: string,
  options?: CustomSWRConfiguration
) =>
  useGet({
    url: modemId ? `${BASE}/${modemId}/settings` : undefined,
    ...options
  })

/** Quem está na rede do aparelho. Vai até o modem, então exige ele online. */
export const useGetModemClientsService = (
  modemId?: string,
  options?: CustomSWRConfiguration
) =>
  useGet({
    url: modemId ? `${BASE}/${modemId}/clients` : undefined,
    ...options
  })

/** Grava as settings do agente e avisa o aparelho. */
export const useUpdateModemSettingsService = (modemId?: string) =>
  useMutate(`${BASE}/${modemId}/settings`, 'POST')

/** Sorteia uma senha de rede nova. Não devolve a senha. */
export const useRotateWifiPasswordService = (modemId?: string) =>
  useMutate(`${BASE}/${modemId}/wifi-password`, 'POST')

/** A senha em claro. Só o perfil Devops tem este endpoint liberado. */
export const useGetWifiPasswordService = (
  modemId?: string,
  options?: CustomSWRConfiguration
) =>
  useGet({
    url: modemId ? `${BASE}/${modemId}/wifi-password` : undefined,
    ...options
  })

/** Sorteia uma senha nova para a página local do aparelho. Não devolve a senha. */
export const useRotateAdminPasswordService = (modemId?: string) =>
  useMutate(`${BASE}/${modemId}/admin-password`, 'POST')

/** O login da página local em claro. Só o perfil Devops tem este endpoint liberado. */
export const useGetAdminPasswordService = (
  modemId?: string,
  options?: CustomSWRConfiguration
) =>
  useGet({
    url: modemId ? `${BASE}/${modemId}/admin-password` : undefined,
    ...options
  })

/** Pisca o LED do modem por 10 s, para achar qual é na bancada. Exige o modem conectado. */
export const useIdentifyModemService = (modemId?: string) =>
  useMutate(`${BASE}/${modemId}/identify`, 'POST')

/**
 * @param modemId aparelho; o corpo leva `duration_seconds`, inteiro de 1 a 60
 * @returns `sent` quando o modem recebeu o pedido, `busy` quando já há um pulso em execução
 */
export const useResetPulseModemService = (modemId?: string) =>
  useMutate(`${BASE}/${modemId}/reset-pulse`, 'POST')

export const useGetModemResetPulseService = (
  modemId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: modemId ? `${BASE}/${modemId}/reset-pulse` : undefined },
    (data: unknown) =>
      toModemResetPulse(data as IModemResetPulseResponse) as never,
    options
  )

  return { data: data as IModemResetPulse | undefined, ...rest }
}

export const useUpdateModemService = (modemId?: string) =>
  useMutate(`${BASE}/${modemId}`, 'PUT')

export const useGetModemModelsService = (options?: CustomSWRConfiguration) => {
  const { data, ...rest } = useGet({ url: `${BASE}/models`, ...options })

  return { data: data as IModemModel[], ...rest }
}
