import { useMemo } from 'react'
import {
  useGetSiteInfo,
  useGetSiteModulockers,
  useGetSiteSetModulockers
} from '@/services/dashboard'
import { useGetCondominiums } from '@/services/condominiums'
import type { SiteModulockersOption } from '../../types'

/** Condomínios do seletor. A tela filtra os inativos no cliente, então busca todos. */
export const useServicesGetSiteCondominiums = () => {
  const { data, isLoading, isValidating } = useGetCondominiums({
    limit: 9999,
    offset: 0,
    'order[asc]': 'name'
  })

  return {
    condominiums: data?.data ?? [],
    loadingCondominiums: isLoading || isValidating
  }
}

/**
 * Modulockers do condomínio selecionado. A consulta traz o cadastro inteiro —
 * o endpoint não aceita filtro por condomínio — e o recorte é feito aqui.
 */
export const useServicesGetSiteModulockerOptions = (condoId?: string) => {
  const { data, isLoading, isValidating } = useGetSiteSetModulockers({
    enabled: !!condoId
  })

  const setModulockers = useMemo(
    () =>
      (data?.data ?? [])
        .filter((modulocker) => modulocker.condoId === condoId)
        .sort((a, b) => a.description?.localeCompare(b.description ?? '') ?? 0),
    [data, condoId]
  )

  return {
    setModulockers,
    loadingSetModulockers: !!condoId && (isLoading || isValidating)
  }
}

export const useServicesGetSiteInfo = (
  condoId?: string,
  modulockerId?: string
) => {
  const {
    data: siteInfo,
    isLoading,
    isValidating,
    mutate: getSiteInfo
  } = useGetSiteInfo(condoId, modulockerId)

  return {
    siteInfo,
    getSiteInfo,
    loadingSiteInfo: isLoading || isValidating
  }
}

/**
 * Lista dos modais de condomínios offline/violados. Só dispara quando o modal
 * abre — a varredura é cara e não faz sentido pré-carregar as duas.
 */
export const useServicesGetSiteCondosModulockers = (
  option: SiteModulockersOption,
  enabled: boolean
) => {
  const { data, isLoading, isValidating } = useGetSiteModulockers(option, {
    enabled
  })

  return {
    condosInfo: data?.condosInfo ?? [],
    loadingCondosInfo: isLoading || isValidating
  }
}
