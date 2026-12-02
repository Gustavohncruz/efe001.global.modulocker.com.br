import { useCallback, useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { IconSearchOff } from '@tabler/icons-react'
import { EmptyState, InfiniteScroll, Spinner } from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useListingFilters } from '@/contexts/filters-context'
import { useExportEvents } from '@/services/condominiums'
import type { ContentHeader } from '@/types/common'
import { useTheme } from '@/theme'
import {
  EventDetailDrawer,
  EventsHeader,
  EventsList as EventsListView,
  EventsTable,
  EventsToolbar,
  ExportConfirmDialog,
  SeverityChips
} from '../components'
import { useInfiniteEvents } from '../hooks/use-infinite-events'
import { useEventsUiStore } from '../store/events-ui.store'
import type { EventExportType, IEventsResponse } from '../types'
import { commonHeaders } from '@/helpers/headers'

const eventsHeader: ContentHeader = commonHeaders.condominiums.events

const EventsList = () => {
  const { activeFilters, setFiltersFetched, setActiveSortByFilter } =
    useListingFilters()
  const { sev, setSev } = useEventsUiStore()
  const { isMobile, isTablet } = useTheme()

  // Abaixo de 1024px a tabela não cabe: cai para a visão em lista.
  const compactView = isMobile || isTablet

  const {
    items,
    total,
    loading,
    settled,
    hasMore,
    severityCounts,
    exportFilters,
    loadMore,
    refresh
  } = useInfiniteEvents()

  const { mutate: exportEvents, isLoading: exporting } =
    useExportEvents(exportFilters)

  const [selected, setSelected] = useState<IEventsResponse | null>(null)
  const [pendingExport, setPendingExport] = useState<EventExportType | null>(
    null
  )
  const [resetKey, setResetKey] = useState(0)
  const bumpReset = useRef(() => setResetKey((k) => k + 1))

  // Ordenação default (createdAt desc) e libera o fetch — uma vez.
  useEffect(() => {
    const hasOrder = Object.keys(activeFilters).some((k) =>
      k.startsWith('order')
    )
    if (!hasOrder) setActiveSortByFilter('desc', 'createdAt')
    setFiltersFetched(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Zera o contador "ao vivo" quando os filtros/severidade mudam.
  useEffect(() => {
    bumpReset.current()
  }, [activeFilters, sev])

  const handleCopy = useCallback((serial: string) => {
    try {
      navigator.clipboard?.writeText(serial)
      toast.success('Serial copiado')
    } catch {
      /* clipboard indisponível — silencioso. */
    }
  }, [])

  const handleOpen = useCallback((event: IEventsResponse) => {
    setSelected(event)
  }, [])

  const handleRefresh = useCallback(() => {
    refresh()
    bumpReset.current()
  }, [refresh])

  const handleConfirmExport = () => {
    if (pendingExport) exportEvents(pendingExport)
    setPendingExport(null)
  }

  const firstLoading = (!settled || loading) && items.length === 0
  const showEmpty = settled && !loading && items.length === 0

  const renderView = () => {
    const props = {
      events: items,
      onOpen: handleOpen,
      onCopy: handleCopy
    }
    return compactView ? (
      <EventsListView {...props} />
    ) : (
      <EventsTable {...props} />
    )
  }

  return (
    <ContentWrapper contentHeader={eventsHeader}>
      <PageContent>
        <Spinner active={firstLoading || exporting} />

        <EventsHeader
          count={items.length}
          total={total}
          resetKey={resetKey}
          onRefresh={handleRefresh}
        />

        <SeverityChips counts={severityCounts} value={sev} onChange={setSev} />

        <EventsToolbar
          onRefresh={handleRefresh}
          loading={loading}
          onExport={(type) => setPendingExport(type)}
        />

        {showEmpty ? (
          <EmptyState
            className="flex-1"
            icon={<IconSearchOff size={40} />}
            message="Nenhum evento encontrado. Ajuste a busca ou os filtros."
          />
        ) : (
          <div className="flex-1 min-h-[500px]">
            <InfiniteScroll
              onLoadMore={loadMore}
              hasMore={hasMore}
              loading={loading}
              endMessage={items.length > 0 ? 'Fim dos eventos.' : undefined}
            >
              {renderView()}
            </InfiniteScroll>
          </div>
        )}

        <EventDetailDrawer
          event={selected}
          open={Boolean(selected)}
          onClose={() => setSelected(null)}
          onCopy={handleCopy}
        />

        <ExportConfirmDialog
          type={pendingExport}
          count={total}
          loading={exporting}
          onConfirm={handleConfirmExport}
          onClose={() => setPendingExport(null)}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { EventsList }
