import { useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  DataTable,
  FilterPills,
  FilterTextField,
  RefreshButton,
  Search
} from '@/components/common'
import { PageTitles } from '@/services/filters'
import { useListingFilters } from '@/contexts/filters-context'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import type { IWppMessage } from '../../types'
import { WPP_STATUS_FILTERS } from '../../helpers'
import { useServicesGetWppMessages } from '../services'
import { messageColumns, MessagesContextMenu, PeriodFilter } from '../components'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const filterPillsOptions = [
  WPP_STATUS_FILTERS.enviadas,
  WPP_STATUS_FILTERS.falhaEnvio,
  WPP_STATUS_FILTERS.erroFormato,
  WPP_STATUS_FILTERS.entregues,
  WPP_STATUS_FILTERS.lidas,
  WPP_STATUS_FILTERS.naoRecebidas
]

const MessagesList = () => {
  const { state } = useLocation()
  const navigate = useNavigate()
  const { theme } = useTheme()
  const origin = useCurrentPathWithFilters()

  const origem = (state as { from?: string } | null)?.from

  const { activeFilters } = useListingFilters()

  const {
    messagesData,
    messagesInfo,
    getWppMessages,
    loadingMessages,
    refreshingMessages
  } = useServicesGetWppMessages(activeFilters)
  const fetchingMessages = loadingMessages || refreshingMessages

  const messagesHeader = useMemo(
    () =>
      ({
        ...commonHeaders.whatsapp.messages,
        goBack: origem
      }) as ContentHeader,
    [origem]
  )

  const columns = useMemo(() => messageColumns(theme), [theme])

  return (
    <ContentWrapper contentHeader={messagesHeader}>
      <PageContent>
        <div className="flex w-full flex-wrap items-start justify-between gap-2">
          <div className="flex w-full items-start gap-2 md:w-1/2">
            <FilterTextField
              attribute="to"
              operator="like"
              placeholder="Filtrar por destinatário"
              className="w-full max-w-none flex-1"
              sanitize={(value) => value.replace(/\s/g, '')}
            />
            <Search
              onRefresh={() => getWppMessages()}
              refreshing={fetchingMessages}
              filters={PageTitles.WPP_MESSAGES}
              noSearchInput
              noSortByButton
              className="w-auto shrink-0"
            />
          </div>
          <PeriodFilter />
        </div>

        <div className="flex w-full items-end justify-between gap-2">
          <FilterPills allLabel="Todas" options={filterPillsOptions} />
          <RefreshButton
            onClick={() => getWppMessages()}
            loading={fetchingMessages}
            desktopOnly
          />
        </div>

        <DataTable<IWppMessage>
          columns={columns}
          data={messagesData ?? []}
          getRowKey={(message) => message.id}
          loading={fetchingMessages}
          minWidth={1150}
          paginated
          paginationInfo={messagesInfo}
          onRowClick={(message) =>
            navigate(`/whatsapp/messages/${message.messageId}`, {
              state: { from: origin }
            })
          }
          renderRowAction={(message) => <MessagesContextMenu data={message} />}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { MessagesList }
