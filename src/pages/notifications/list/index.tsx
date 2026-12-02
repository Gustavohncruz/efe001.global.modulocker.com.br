import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { IconCheck, IconTrash } from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  DataTable,
  FilterDateRangeField,
  FilterPills,
  RefreshButton,
  SelectionToolbar
} from '@/components/common'
import { useListingFilters } from '@/contexts/filters-context'
import { commonHeaders } from '@/helpers/headers'
import { isRelativeRoute } from '@/helpers/platform-notifications'
import { useDateRangeFilter } from '@/hooks/useDateRangeFilter'
import { useSelection } from '@/hooks/useSelection'
import { useTheme } from '@/theme'
import type {
  IPlatformNotificationRow,
  PlatformNotificationAction
} from '../types'
import { notificationColumns } from '../components'
import {
  useServicesGetPlatformNotifications,
  useServicesRunPlatformNotificationsAction
} from '../services'

const STATUS_PILLS = [
  { label: 'Pendentes', attribute: 'status', operator: 'eq', value: 'pending' },
  { label: 'Lidas', attribute: 'status', operator: 'eq', value: 'read' },
  { label: 'Aceitas', attribute: 'status', operator: 'eq', value: 'accepted' }
]

const ACTION_FEEDBACK: Record<
  Exclude<PlatformNotificationAction, 'read'>,
  { loading: string; success: string }
> = {
  accept: { loading: 'Aceitando...', success: 'Notificações aceitas' },
  delete: { loading: 'Excluindo...', success: 'Notificações excluídas' }
}

const NotificationsList = () => {
  const { theme } = useTheme()
  const navigate = useNavigate()
  const { activeFilters } = useListingFilters()
  const {
    startDate,
    endDate,
    apply: applyPeriod
  } = useDateRangeFilter('createdAt')

  const {
    notificationsData,
    notificationsInfo,
    getNotifications,
    loadingNotifications,
    refreshingNotifications
  } = useServicesGetPlatformNotifications(activeFilters)
  const fetchingNotifications = loadingNotifications || refreshingNotifications

  const { runNotificationsAction, revalidateNotifications } =
    useServicesRunPlatformNotificationsAction()

  const ids = useMemo(
    () => notificationsData.map((row) => row.id),
    [notificationsData]
  )
  const { selected, count, toggle, toggleAll, clear } = useSelection(ids)

  const selectedRows = notificationsData.filter((row) =>
    selected.includes(row.id)
  )

  const runBatch = (action: 'accept' | 'delete') =>
    toast
      .promise(
        runNotificationsAction(action, selected),
        ACTION_FEEDBACK[action]
      )
      .then(() => {
        clear()
        revalidateNotifications()
      })

  const open = async (row: IPlatformNotificationRow) => {
    if (row.status === 'pending') {
      await runNotificationsAction('read', [row.id])
      revalidateNotifications()
    }

    if (isRelativeRoute(row.notification.route)) {
      navigate(row.notification.route)
    }
  }

  const columns = useMemo(
    () =>
      notificationColumns(theme, {
        selectedItems: selected,
        onSelectItem: toggle
      }),
    [theme, selected, toggle]
  )

  return (
    <ContentWrapper contentHeader={commonHeaders.notifications.inbox}>
      <PageContent>
        <div className="flex w-full flex-wrap items-end justify-between gap-3">
          <FilterPills allLabel="Todas" options={STATUS_PILLS} />
          <div className="flex items-end gap-2">
            <FilterDateRangeField
              startDate={startDate}
              endDate={endDate}
              onChange={applyPeriod}
            />
            <RefreshButton
              onClick={() => getNotifications()}
              loading={fetchingNotifications}
            />
          </div>
        </div>

        <SelectionToolbar
          total={notificationsData.length}
          selectedCount={count}
          onToggleAll={toggleAll}
          actions={[
            {
              key: 'accept',
              icon: <IconCheck size={18} />,
              label: 'Aceitar',
              color: 'success',
              available: selectedRows.every((row) => row.status !== 'accepted'),
              onClick: () => runBatch('accept')
            },
            {
              key: 'delete',
              icon: <IconTrash size={18} />,
              label: 'Excluir',
              color: 'error',
              onClick: () => runBatch('delete')
            }
          ]}
        />

        <DataTable
          data={notificationsData}
          loading={fetchingNotifications}
          paginationInfo={notificationsInfo}
          minWidth={760}
          getRowKey={(row) => row.id}
          columns={columns}
          onRowClick={open}
          emptyMessage="Nenhuma notificação por aqui"
          getRowAccentColor={(row) =>
            row.status === 'pending' ? theme.decoration.main : undefined
          }
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { NotificationsList }
