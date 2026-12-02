/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IDeliveryActions,
  IDeliveryActionsQrCode,
  IDeliveryActionsResult,
  IDeliveryActionsTicket,
  IPickupExtendedPayload,
  IPickupExtendedResponse,
  IPickupExtendedWhatsappPayload,
  IPickupExtendedWhatsappResponse,
  ITransactionDetailsResponse,
  ITransactionPhoneMessageResponse,
  ITransactionsResponse,
  TransactionExportType,
} from '@/pages/condominiums/types'
import type {
  IDeliveryPicture,
  IDeliveryVideo
} from '@/pages/condominiums/types/transactions'
import type { INewAgentResponse } from '@/pages/condominiums/types/agents'
import type { Pagination, PaginationInfo } from '@/types/common'

/**
 * Converte os filtros ativos (chaves no formato `attribute[operator]`) no corpo
 * esperado pelo endpoint de busca de encomendas.
 */
export const buildTransactionsSearchBody = (
  params: (Pagination & { search?: string }) | any
) => {
  const { search, limit, offset, ...rest } = params ?? {}

  const orderKey = Object.keys(rest).find((key) => key.startsWith('order['))
  const attribute = (orderKey && rest[orderKey]) || 'createdAt'
  const rawDirection = orderKey?.match(/order\[(.*)\]/)?.[1]

  let direction = rawDirection === 'asc' ? 'asc' : 'desc'
  if (attribute === 'createdAt' && direction === 'asc') direction = 'desc'

  const filters = Object.entries(rest)
    .filter(([key]) => key !== orderKey && /^[^[]+\[[^[\]]+\]$/.test(key))
    .map(([key, value]) => {
      const [, filterAttribute, operator] = key.match(/^(.+)\[(.+)\]$/) ?? []

      const normalizedValue =
        value === 'true' ? true : value === 'false' ? false : value

      return {
        attribute: filterAttribute,
        operator,
        value:
          operator === 'in' || operator === 'bet'
            ? String(value).split(',')
            : normalizedValue,
      }
    })

  return {
    query: search ? decodeURIComponent(String(search)) : '',
    ...(filters.length ? { filters } : {}),
    order: { attribute, direction },
    limit,
    offset,
    expand: true,
  }
}

/**
 * @returns o corpo de {@link buildTransactionsSearchBody} sem `order` quando há
 * texto e ninguém escolheu a ordem, para o backend ordenar pelos mais parecidos
 */
const buildDeliverySearchBody = (params: Record<string, any> | undefined) => {
  const body = buildTransactionsSearchBody(params)
  const hasOrder = Object.keys(params ?? {}).some((key) =>
    key.startsWith('order[')
  )

  return !body.query || hasOrder ? body : { ...body, order: undefined }
}

export const useGetTransactions = (
  params: (Pagination & { search?: string }) | any,
  condoId?: string
) => {
  const { data, mutate, ...rest } = useMutate('/delivery/search', 'POST')

  // Quando acessada por um condomínio específico, injeta o filtro de condomínio
  // (sobrepondo qualquer valor vindo da URL).
  const searchParams = condoId ? { ...params, 'condoId[eq]': condoId } : params

  const getTransactions = async () =>
    (await mutate({ data: buildDeliverySearchBody(searchParams) })) as
      | { data: ITransactionsResponse[]; info: PaginationInfo }
      | undefined

  return {
    data: data as {
      data: ITransactionsResponse[]
      info: PaginationInfo
    },
    mutate: getTransactions,
    ...rest,
  }
}

const EXPORT_EXT: Record<Exclude<TransactionExportType, 'pdf'>, string> = {
  xlsx: 'xlsx',
  csv: 'csv'
}

/** Baixa um blob como arquivo nomeado (best-effort). */
const downloadBlob = (blob: Blob, filename: string) => {
  const url = window.URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.URL.revokeObjectURL(url)
}

/** Exporta as encomendas filtradas (xlsx/csv baixam; pdf abre em nova aba). */
export const useExportTransactions = (
  params: (Pagination & { search?: string }) | any,
  condoId?: string
) => {
  const { mutate, ...rest } = useMutate('/delivery/search', 'POST')

  // Mesmo escopo da listagem: quando acessada por um condomínio específico, o
  // export leva o mesmo filtro de condomínio.
  const searchParams = condoId ? { ...params, 'condoId[eq]': condoId } : params

  const exportTransactions = async (
    exportType: TransactionExportType,
    // Base do nome do arquivo. Quando há condomínio (e modulocker) no filtro, a
    // página envia "<condomínio> <modulocker>"; senão usa o padrão.
    fileLabel?: string
  ) => {
    const blob = (await mutate({
      params: { export: exportType },
      data: buildDeliverySearchBody(searchParams),
      responseType: 'blob'
    })) as Blob | undefined

    if (!blob) return

    if (exportType === 'pdf') {
      const url = window.URL.createObjectURL(
        new Blob([blob], { type: 'application/pdf' })
      )
      window.open(url, '_blank')
      return
    }

    downloadBlob(blob, `${fileLabel || 'encomendas'}.${EXPORT_EXT[exportType]}`)
  }

  return { mutate: exportTransactions, ...rest }
}

/** Vídeos já processados de uma encomenda, na ordem em que foram gravados. */
export const useGetDeliveryVideos = (deliveryId?: string) => {
  const { data, ...rest } = useGet(
    { url: `/delivery/video/${deliveryId}` },
    undefined,
    { enabled: !!deliveryId }
  )

  return { data: (data ?? []) as IDeliveryVideo[], ...rest }
}

/**
 * Busca a thumbnail como blob.
 *
 * Não dá para apontar `<img src>` direto ao endpoint: a tag não manda o header
 * de autorização. O caminho é o mesmo já usado no vídeo de debug — buscar pelo
 * cliente autenticado e virar object URL.
 */
export const useGetDeliveryVideoThumbnail = () => {
  const { mutate, ...rest } = useMutate('/delivery/video', 'GET')

  const getThumbnail = async (deliveryId: string, videoId: string) =>
    await mutate({
      responseType: 'blob',
      url: `/delivery/video/${deliveryId}/${videoId}/thumbnail`
    }).then((response) =>
      URL.createObjectURL(new Blob([response], { type: 'image/jpeg' }))
    )

  return { mutate: getThumbnail, ...rest }
}

/** Busca o vídeo como blob, pelo mesmo motivo da thumbnail. */
export const useGetDeliveryVideoBlob = () => {
  const { mutate, ...rest } = useMutate('/delivery/video', 'GET')

  const getVideo = async (deliveryId: string, videoId: string) =>
    await mutate({
      responseType: 'blob',
      url: `/delivery/video/${deliveryId}/${videoId}/stream`
    }).then((response) =>
      URL.createObjectURL(new Blob([response], { type: 'video/mp4' }))
    )

  return { mutate: getVideo, ...rest }
}

/** Baixa o vídeo para o disco. */
export const useDownloadDeliveryVideo = () => {
  const { mutate, ...rest } = useMutate('/delivery/video', 'GET')

  const download = async (
    deliveryId: string,
    videoId: string,
    fileName: string
  ) => {
    const response = await mutate({
      responseType: 'blob',
      url: `/delivery/video/${deliveryId}/${videoId}/stream`
    })

    downloadBlob(new Blob([response], { type: 'video/mp4' }), fileName)
  }

  return { mutate: download, ...rest }
}

/**
 * Fotos da etiqueta de uma encomenda. Só a entrega feita pela leitura da
 * etiqueta tem foto: a lista vem vazia nas demais.
 */
export const useGetDeliveryPictures = (deliveryId?: string) => {
  const { data, ...rest } = useGet(
    { url: `/delivery/picture/${deliveryId}` },
    undefined,
    { enabled: !!deliveryId }
  )

  return { data: (data ?? []) as IDeliveryPicture[], ...rest }
}

/** Busca a foto como blob, pelo mesmo motivo da thumbnail do vídeo. */
export const useGetDeliveryPictureBlob = () => {
  const { mutate, ...rest } = useMutate('/delivery/picture', 'GET')

  const getPicture = async (deliveryId: string, pictureId: string) =>
    await mutate({
      responseType: 'blob',
      url: `/delivery/picture/${deliveryId}/${pictureId}/file`
    }).then((response) =>
      URL.createObjectURL(new Blob([response], { type: 'image/jpeg' }))
    )

  return { mutate: getPicture, ...rest }
}

export const useGetTransactionById = (deliveryId?: string) => {
  const { data, ...rest } = useGet(
    { url: `/delivery/details/${deliveryId}` },
    undefined,
    { enabled: !!deliveryId }
  )

  return {
    data: data as ITransactionDetailsResponse,
    ...rest,
  }
}

export const useGetWhatsappMessage = () => {
  const { mutate, ...rest } = useMutate('/wpp-msg/by-id', 'GET')

  const getWhatsappMessage = async (phoneId: string) => {
    const result = (await mutate({ url: `/wpp-msg/by-id/${phoneId}` })) as
      | { data: ITransactionPhoneMessageResponse }
      | undefined
    return result?.data
  }

  return { mutate: getWhatsappMessage, ...rest }
}

export const usePostTransactionsRenew = () => {
  const { mutate, ...rest } = useMutate('/delivery/action/renew', 'POST')

  const postTransactionsRenew = async (
    data: IDeliveryActions
  ): Promise<IDeliveryActionsResult> => await mutate({ data })

  return { mutate: postTransactionsRenew, ...rest }
}

export const usePostTransactionsCancel = () => {
  const { mutate, ...rest } = useMutate('/delivery/action/cancel', 'POST')

  const postTransactionsCancel = async (
    data: IDeliveryActions
  ): Promise<IDeliveryActionsResult> => await mutate({ data })

  return { mutate: postTransactionsCancel, ...rest }
}

export const usePostTransactionsCollect = () => {
  const { data, mutate, ...rest } = useMutate(
    '/delivery/action/collect',
    'POST'
  )

  const postTransactionsCollect = async (
    data: IDeliveryActionsQrCode
  ): Promise<IDeliveryActionsTicket> => await mutate({ data })

  return {
    data: data as IDeliveryActionsTicket,
    mutate: postTransactionsCollect,
    ...rest,
  }
}

export const usePostTransactionsAppend = () => {
  const { data, mutate, ...rest } = useMutate('/delivery/action/append', 'POST')

  const postTransactionsAppend = async (
    data: IDeliveryActionsQrCode
  ): Promise<IDeliveryActionsTicket> => await mutate({ data })

  return {
    data: data as IDeliveryActionsTicket,
    mutate: postTransactionsAppend,
    ...rest,
  }
}

export const usePostTransactionsHandle = () => {
  const { data, mutate, ...rest } = useMutate(
    '/delivery/action/handle-delivery',
    'POST'
  )

  const postTransactionsHandle = async (
    data: IDeliveryActionsQrCode
  ): Promise<IDeliveryActionsTicket> => await mutate({ data })

  return {
    data: data as IDeliveryActionsTicket,
    mutate: postTransactionsHandle,
    ...rest,
  }
}

export const usePostTransactionsPickupExtendedService = () => {
  const { data, mutate, ...rest } = useMutate(
    '/delivery/action/pickup-extended',
    'POST'
  )

  const postPickupExtended = async (data: IPickupExtendedPayload) =>
    (await mutate({ data })) as IPickupExtendedResponse

  return {
    data: data as IPickupExtendedResponse,
    mutate: postPickupExtended,
    ...rest,
  }
}

export const usePostTransactionsPickupExtendedWhatsappService = () => {
  const { data, mutate, ...rest } = useMutate(
    '/delivery/action/pickup-extended/whatsapp',
    'POST'
  )

  const postPickupExtendedWhatsapp = async (
    data: IPickupExtendedWhatsappPayload
  ) => (await mutate({ data })) as IPickupExtendedWhatsappResponse

  return {
    data: data as IPickupExtendedWhatsappResponse,
    mutate: postPickupExtendedWhatsapp,
    ...rest,
  }
}

export const useGetAgentsByCondo = () => {
  const { data, mutate, ...rest } = useMutate('/condo-manager', 'GET')

  const getAgentsByCondo = async (condoId: string) =>
    await mutate({ url: `/condo-manager?condo[eq]=${condoId}` })

  return {
    data: data as { data: INewAgentResponse[]; info: PaginationInfo },
    mutate: getAgentsByCondo,
    ...rest,
  }
}
