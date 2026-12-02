import { useMemo, useState } from 'react'
import type { SearchFilter } from '@/pages/dashboard/types'
import { useServicesSearchParkEvoDeliveries } from '../../services'

export interface DeliveriesOrder {
  attribute: string
  direction: 'asc' | 'desc'
}

const MAIS_RECENTES: DeliveriesOrder = {
  attribute: 'createdAt',
  direction: 'desc'
}

interface DeliveriesSearchParams {
  serialNumber: string
  filters: SearchFilter[]
  order?: DeliveriesOrder
}

/**
 * @param filters filtros além do serial do Modulocker
 * @param order ordem da busca; padrão, as mais recentes primeiro
 * @returns a página corrente e o `refresh`, que volta para a primeira página
 */
export const useDeliveriesSearch = ({
  serialNumber,
  filters,
  order = MAIS_RECENTES
}: DeliveriesSearchParams) => {
  const [paginacao, setPaginacao] = useState({ offset: 0, limit: 20 })

  const body = useMemo(
    () => ({
      filters: [
        { attribute: 'mlSN', operator: 'eq' as const, value: serialNumber },
        ...filters
      ],
      order,
      ...paginacao
    }),
    [serialNumber, filters, order, paginacao]
  )

  const busca = useServicesSearchParkEvoDeliveries(body)

  const refresh = () => {
    if (paginacao.offset) setPaginacao((atual) => ({ ...atual, offset: 0 }))
    else busca.refreshDeliveries()
  }

  return {
    ...busca,
    onPaginationChange: (offset: number, limit: number) =>
      setPaginacao({ offset, limit }),
    refresh
  }
}

export type DeliveriesSearch = ReturnType<typeof useDeliveriesSearch>
