/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useMemo, useState } from 'react'
import { DataTable, RefreshButton, Search } from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useListingFilters } from '@/contexts/filters-context'
import { commonHeaders } from '@/helpers/headers'
import { PageTitles } from '@/services/filters'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import type { IMlswSystemEventRow } from '../../types'
import { DescriptorFilters } from '../../components'
import { withoutUnknownClauses, withoutUnknownOrder } from '@/helpers/filters'
import { systemEventColumns, toneColor, toneOf } from '../components'
import {
  useServicesSearchSystemEvents,
  useServicesSystemEventFilters
} from '../services'
import { useDebouncedSearch } from '@/hooks/useDebouncedSearch'

const systemEventsHeader: ContentHeader = commonHeaders.mlsw.systemEvents

/**
 * Eventos de sistema do MLSW (§5 do contrato).
 *
 * É a tela de quem investiga: o equipamento reporta quase quarenta tipos de
 * fato — energia, broker, porta violada, box fora de serviço, acesso a menu.
 * A leitura é vertical e comparativa, linha a linha, e por isso é tabela e não
 * cartão: numa investigação se percorrem dezenas de eventos de uma vez.
 *
 * A faixa colorida à esquerda separa o que exige atenção do que é rotina: sem
 * ela uma porta violada se perde no meio de trinta "porta fechou".
 */
const MlswSystemEventsList = () => {
  const { theme } = useTheme()

  const { activeFilters, filtersFetched, setSearchPlaceholder } =
    useListingFilters()

  const [filtersOpen, setFiltersOpen] = useState(false)

  const { descriptor, devices, deviceNames, humanizeEvent } =
    useServicesSystemEventFilters()

  useEffect(() => {
    setSearchPlaceholder('Tipo do evento ou serial do equipamento')
  }, [setSearchPlaceholder])

  const searchFilters = useMemo(
    () =>
      withoutUnknownOrder(
        withoutUnknownClauses(
          activeFilters,
          new Set((descriptor?.filters ?? []).map((filter) => filter.attribute))
        ),
        new Set((descriptor?.orders ?? []).map((order) => order.attribute))
      ),
    [activeFilters, descriptor]
  )

  const {
    eventsData,
    eventsInfo,
    searchSystemEvents,
    loadingEvents,
    refreshingEvents
  } = useServicesSearchSystemEvents(searchFilters)
  const fetchingEvents = loadingEvents || refreshingEvents

  useDebouncedSearch(searchSystemEvents, [searchFilters, filtersFetched])

  const rows = useMemo<IMlswSystemEventRow[]>(
    () => eventsData ?? [],
    [eventsData]
  )

  const referenceOptions = useMemo(
    () => ({
      mlswId: devices.map((device) => ({
        value: device.id,
        label: device.description?.toUpperCase() || device.serialNumber
      }))
    }),
    [devices]
  )

  const singleDevice = useMemo(
    () => new Set(rows.map((event) => event.mlswSn)).size <= 1,
    [rows]
  )

  const columns = useMemo(
    () =>
      systemEventColumns(theme, {
        humanize: humanizeEvent,
        deviceNames,
        singleDevice
      }),
    [theme, humanizeEvent, deviceNames, singleDevice]
  )

  return (
    <ContentWrapper contentHeader={systemEventsHeader}>
      <PageContent>
        <div className="flex items-start justify-between gap-2">
          <Search
            onRefresh={() => searchSystemEvents()}
            refreshing={fetchingEvents}
            filters={PageTitles.MLSW_SYSTEM_EVENTS}
            filtersOpen={filtersOpen}
            onToggleFilters={() => setFiltersOpen((prev) => !prev)}
          />

          <RefreshButton
            onClick={() => searchSystemEvents()}
            loading={fetchingEvents}
            desktopOnly
          />
        </div>

        <DescriptorFilters
          open={filtersOpen}
          descriptor={descriptor}
          referenceOptions={referenceOptions}
          // São quase quarenta tipos de evento: investigar um incidente é olhar
          // um punhado deles ao mesmo tempo, e não um de cada vez.
          enumSelection="multiple"
          resultsCount={eventsInfo?.total}
        />

        <DataTable<IMlswSystemEventRow>
          columns={columns}
          data={rows}
          getRowKey={(event) => event.id}
          loading={fetchingEvents}
          paginated={true}
          paginationInfo={eventsInfo as any}
          minWidth={860}
          getRowAccentColor={(event) => toneColor(theme, toneOf(event.event))}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { MlswSystemEventsList }
