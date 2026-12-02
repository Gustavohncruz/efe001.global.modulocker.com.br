import { useMemo } from 'react'
import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IUnitDistributionItem,
  IUnitDistributionPayload
} from '@/pages/condominiums/types'
import type { CustomSWRConfiguration } from '@/types/common'

const DISTRIBUTION_URL = '/modulocker-scope'

const normalizeItems = (result: unknown): IUnitDistributionItem[] => {
  if (Array.isArray(result)) return result as IUnitDistributionItem[]
  if (result && Array.isArray((result as { data?: unknown }).data)) {
    return (result as { data: IUnitDistributionItem[] }).data
  }
  return []
}

/** Distribuição de unidades dos modulockers de um condomínio. */
export const useGetUnitDistribution = (
  condoId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${DISTRIBUTION_URL}/${condoId}` },
    undefined,
    { enabled: !!condoId, ...options }
  )

  const items = useMemo(() => normalizeItems(data), [data])

  return { data: items, ...rest }
}

/**
 * Troca a distribuição inteira do condomínio. O modulocker cujo recorte mudou
 * é zerado e recebe de novo as unidades e os destinatários do recorte.
 */
export const usePutUnitDistribution = () => {
  const { mutate, ...rest } = useMutate(DISTRIBUTION_URL, 'PUT')

  const putUnitDistribution = async (
    condoId: string,
    data: IUnitDistributionPayload
  ) => normalizeItems(await mutate({ url: `${DISTRIBUTION_URL}/${condoId}`, data }))

  return { mutate: putUnitDistribution, ...rest }
}
