import { useMemo, useState } from 'react'
import { useServicesSearchParkEvoEvents } from '../../services'

interface EventsSearchParams {
  serialNumber: string
  from?: string
  to?: string
}

/**
 * @param from início do período; sem ele não busca
 * @param to fim do período; sem ele não busca
 * @returns a página corrente, o filtro por tipo de evento e o `refresh`, que
 * volta para a primeira página
 */
export const useEventsSearch = ({
  serialNumber,
  from,
  to
}: EventsSearchParams) => {
  const [paginacao, setPaginacao] = useState({ offset: 0, limit: 20 })
  const [tipos, setTipos] = useState<string[]>([])

  const body = useMemo(
    () =>
      from && to
        ? {
            filters: [
              {
                attribute: 'serialNumber',
                operator: 'eq' as const,
                value: serialNumber
              },
              {
                attribute: 'at',
                operator: 'between' as const,
                value: [from, to]
              },
              ...(tipos.length
                ? [
                    {
                      attribute: 'event',
                      operator: 'in' as const,
                      value: tipos
                    }
                  ]
                : [])
            ],
            order: { attribute: 'at', direction: 'desc' as const },
            ...paginacao
          }
        : null,
    [serialNumber, from, to, tipos, paginacao]
  )

  const busca = useServicesSearchParkEvoEvents(body)

  const refresh = () => {
    if (paginacao.offset) setPaginacao((atual) => ({ ...atual, offset: 0 }))
    else busca.refreshEvents()
  }

  return {
    ...busca,
    tipos,
    onTipos: (selecionados: string[]) => {
      setTipos(selecionados)
      setPaginacao((atual) => ({ ...atual, offset: 0 }))
    },
    onOffset: (offset: number) =>
      setPaginacao((atual) => ({ ...atual, offset })),
    onLimit: (limit: number) => setPaginacao({ offset: 0, limit }),
    refresh
  }
}

export type EventsSearch = ReturnType<typeof useEventsSearch>
