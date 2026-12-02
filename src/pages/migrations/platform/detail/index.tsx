import type { ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'
import { IconPlayerPlay } from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { EmptyState, RefreshButton, StatusBadge } from '@/components/common'
import { Button } from '@/components/form'
import { FiltersProvider, useListingFilters } from '@/contexts/filters-context'
import { useTheme } from '@/theme'
import {
  isPlatformMigrationScheduled,
  PlatformMigrationMode,
  PlatformMigrationState
} from '../../types'
import {
  useServicesGetPlatformMigration,
  useServicesGetPlatformMigrationItems,
  useServicesPlatformMigrationActions
} from '../services'
import {
  ItemsTable,
  ItemsToolbar,
  MigrationStateBadge,
  MigrationStats
} from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'

// Progresso "em tempo real" da campanha e dos itens — é o que faz a trilha
// ficar viva sem websocket.
const REFRESH_INTERVAL = 5000

const Field = ({ label, value }: { label: string; value: ReactNode }) => {
  const { theme } = useTheme()

  return (
    <div
      className="h-full rounded-xl border p-3"
      style={{
        borderColor: theme.border.secondary,
        backgroundColor: theme.background.primary
      }}
    >
      <div
        className="text-xs font-semibold uppercase tracking-wide"
        style={{ color: theme.text.opacity }}
      >
        {label}
      </div>
      <div className="mt-1 text-sm wrap-break-word">{value}</div>
    </div>
  )
}

const PlatformMigrationDetailContent = () => {
  const { theme } = useTheme()
  const { id } = useParams<{ id: string }>()
  const { activeFilters } = useListingFilters()

  const { migration, getPlatformMigration, loadingMigration } =
    useServicesGetPlatformMigration(id, { refreshInterval: REFRESH_INTERVAL })

  // Os itens vêm paginados/filtrados do backend (GET /items/:id): o detalhe da
  // migração não os embute, porque o lote não cabe numa leitura só.
  const { itemsData, itemsInfo, getPlatformMigrationItems, loadingItems } =
    useServicesGetPlatformMigrationItems(id, activeFilters, {
      refreshInterval: REFRESH_INTERVAL
    })

  const {
    postPlatformMigrationRunNow,
    runningNow,
    postPlatformMigrationItemRetry,
    retrying
  } = useServicesPlatformMigrationActions()

  const items = itemsData ?? []
  const scheduled = migration ? isPlatformMigrationScheduled(migration) : false
  const canRunNow =
    migration?.migrationState === PlatformMigrationState.notStarted

  const refresh = () => {
    getPlatformMigration()
    getPlatformMigrationItems()
  }

  const onRunNow = () => {
    if (!id) return

    toast
      .promise(postPlatformMigrationRunNow(id), {
        loading: 'Adiantando execução...',
        success: 'Migração adiantada — execução iniciada agora.'
      })
      .then(refresh)
  }

  const onRetry = (itemId: string) => {
    toast
      .promise(postPlatformMigrationItemRetry(itemId), {
        loading: 'Reenviando...',
        success: 'Dispositivo reenviado para nova tentativa.'
      })
      .then(refresh)
  }

  const detailHeader = childHeader(commonHeaders.migrations.platform, {
    title: migration?.publicCode || 'Detalhes da Migração',
    goBack: '/migrations/platform'
  })

  return (
    <ContentWrapper contentHeader={detailHeader}>
      <PageContent>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {migration?.publicCode && (
              <StatusBadge tone="primary">{migration.publicCode}</StatusBadge>
            )}
            <MigrationStateBadge state={migration?.migrationState} />
            {scheduled && (
              <span className="text-sm" style={{ color: theme.text.opacity }}>
                agendada para{' '}
                {dayjs(migration?.initAt).format('DD/MM/YYYY HH:mm')}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {canRunNow && (
              <Button
                label="Executar agora"
                type="button"
                disabled={runningNow}
                icon={<IconPlayerPlay size={16} />}
                onClick={onRunNow}
              />
            )}
            <RefreshButton onClick={refresh} loading={loadingMigration} />
          </div>
        </div>

        {migration && <MigrationStats migration={migration} />}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Field
            label="APK do EVO"
            value={
              <span className="font-mono">
                {migration?.evoArtifactVersion || '—'}
              </span>
            }
          />
          <Field
            label="APK legado"
            value={
              <span className="font-mono">
                {migration?.legacyArtifactVersion || '—'}
              </span>
            }
          />
          <Field
            label="Execução"
            value={
              migration?.initAt
                ? dayjs(migration.initAt).format('DD/MM/YYYY HH:mm')
                : '—'
            }
          />
          <div className="sm:col-span-2 lg:col-span-3">
            <Field label="Descrição" value={migration?.description || '—'} />
          </div>
        </div>

        <ItemsToolbar total={migration?.itemsTotal ?? 0} />

        {items.length > 0 ? (
          <ItemsTable
            items={items}
            showTarget={
              migration?.migrationMode === PlatformMigrationMode.newSerial
            }
            paginationInfo={itemsInfo}
            onRetry={onRetry}
            retrying={retrying}
          />
        ) : (
          !loadingItems && (
            <EmptyState message="Nenhum dispositivo com esse filtro." />
          )
        )}
      </PageContent>
    </ContentWrapper>
  )
}

const PlatformMigrationDetail = () => {
  // A lista de dispositivos usa os filtros ativos (pills de status, busca por
  // serial e paginação) — daí o provider também no detalhe.
  return (
    <FiltersProvider
      replaceHistory
      defaultFilters={{ 'order[desc]': 'createdAt' }}
    >
      <PlatformMigrationDetailContent />
    </FiltersProvider>
  )
}

export default PlatformMigrationDetail
