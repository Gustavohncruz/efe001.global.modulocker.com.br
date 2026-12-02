/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo, useState } from 'react'
import { type ColumnDef } from '@tanstack/react-table'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { CustomTable, RefreshButton } from '@/components/common'
import { upperToFirstLetter } from '@/utils'
import { useTheme } from '@/theme'
import { useServicesGetEvents } from '../services'
import type { EventsParams } from '../../types'
import { notificationsMqttData } from '../../park-status/components'
import { customColumns, EventContextMenu, OfflineIndicators } from '../components'
import { filtrarPorFaixa, type FaixaTempo } from '../helpers'
import { commonHeaders } from '@/helpers/headers'

const eventsHeader = (event: string) => ({
  ...commonHeaders.dashboard.events,
  title: `Eventos ${event}`,
  goBack: '/dashboards/park'
})

const EventsList = ({ event }: { event: EventsParams }) => {
  const { theme } = useTheme()

  const { parkEvents, getParkEvents, loadingParkEvents, refreshingParkEvents } =
    useServicesGetEvents(event)
  const fetchingParkEvents = loadingParkEvents || refreshingParkEvents

  const [faixa, setFaixa] = useState<FaixaTempo | null>(null)

  // "Agora" fixado por carga de dados: os indicadores e o filtro da lista
  // precisam classificar pela mesma referência, senão um evento na fronteira
  // de uma faixa aparece contado num tile e some da tabela.
  const { events, agora } = useMemo(
    () => ({
      events: parkEvents?.length
        ? parkEvents.sort(
            (a, b) =>
              new Date(b?.throubleSince).getTime() -
              new Date(a?.throubleSince).getTime(),
          )
        : [],
      agora: new Date(),
    }),
    [parkEvents],
  )

  const eventosVisiveis = useMemo(
    () => (faixa ? filtrarPorFaixa(events, faixa, agora) : events),
    [events, faixa, agora],
  )

  const mqttData = notificationsMqttData()
  const eventMqttData = mqttData[event]

  const isUpdated = useMemo(() => {
    if (eventMqttData.dataValue?.totalEvents) {
      return events?.length !== eventMqttData.dataValue.totalEvents
    }

    return events?.length !== Number(eventMqttData.dataValue)
  }, [eventMqttData, events])

  const columns = useMemo<ColumnDef<any>[]>(
    () => (eventosVisiveis?.length ? customColumns() : []),
    [eventosVisiveis],
  )

  return (
    <ContentWrapper contentHeader={eventsHeader(upperToFirstLetter(event))}>
      <PageContent>
        <div className="flex justify-end items-center w-full gap-2">
          {isUpdated && !loadingParkEvents && (
            <div
              className="text-sm font-semibold"
              style={{ color: theme.decoration.main }}
            >
              Lista Desatualizada
            </div>
          )}
          <RefreshButton
            onClick={getParkEvents}
            loading={fetchingParkEvents}
            highlighted={isUpdated && !loadingParkEvents}
          />
        </div>

        {event === 'offline' && (
          <OfflineIndicators
            eventos={events}
            referencia={agora}
            loading={loadingParkEvents}
            faixa={faixa}
            onFaixaChange={setFaixa}
          />
        )}

        <CustomTable
          columns={columns}
          data={eventosVisiveis ?? []}
          loading={fetchingParkEvents}
          paginated={false}
          renderRowAction={(row) => (
            <EventContextMenu data={row.original} refetch={getParkEvents} />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { EventsList }
