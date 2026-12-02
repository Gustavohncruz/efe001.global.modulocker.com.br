import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  AddItemButton,
  DataTable,
  RefreshButton,
  Search
} from '@/components/common'
import { PageTitles } from '@/services/filters'
import { useListingFilters } from '@/contexts/filters-context'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import { useServicesGetPlatformMigrations } from '../services'
import { migrationColumns, MigrationContextMenu } from '../components'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const platformMigrationsHeader: ContentHeader = commonHeaders.migrations.platform

const PlatformMigrationsList = () => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { theme } = useTheme()
  const { activeFilters } = useListingFilters()

  const {
    migrationsData,
    migrationsInfo,
    getPlatformMigrations,
    loadingMigrations,
    refreshingMigrations
  } = useServicesGetPlatformMigrations(activeFilters)
  const fetchingMigrations = loadingMigrations || refreshingMigrations

  const columns = useMemo(() => migrationColumns(theme), [theme])

  return (
    <ContentWrapper contentHeader={platformMigrationsHeader}>
      <PageContent>
        <div className="flex items-start justify-between gap-2">
          <Search
            onRefresh={() => getPlatformMigrations()}
            refreshing={fetchingMigrations}
            filters={PageTitles.MIGRATIONS_PLATFORM}
          />
          <AddItemButton
            label="Nova migração +"
            permission={['backoffice']}
            onClick={() =>
              navigate('/migrations/platform/add', {
                state: { from: origin }
              })
            }
          />
        </div>
        <div className="flex w-full items-center justify-end">
          <RefreshButton
            onClick={() => getPlatformMigrations()}
            loading={fetchingMigrations}
            desktopOnly
          />
        </div>
        <DataTable
          columns={columns}
          data={migrationsData ?? []}
          getRowKey={(migration) => migration.id}
          loading={fetchingMigrations}
          minWidth={1200}
          paginated
          paginationInfo={migrationsInfo}
          onRowClick={(migration) =>
            navigate(`/migrations/platform/${migration.id}`, {
              state: { from: origin }
            })
          }
          renderRowAction={(migration) => (
            <MigrationContextMenu data={migration} />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { PlatformMigrationsList }
