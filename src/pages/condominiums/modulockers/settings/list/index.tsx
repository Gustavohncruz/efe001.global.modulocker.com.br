import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { AddItemButton, DataTable, RefreshButton } from '@/components/common'
import { FiltersProvider, useListingFilters } from '@/contexts/filters-context'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import { useTheme } from '@/theme'
import { useServicesGetSettingsTemplate } from '../services'
import { settingsTemplateColumns } from '../components'

const header = commonHeaders.condominiums.draftSettings

const SettingsTemplateList = () => {
  const navigate = useNavigate()
  const origin = useCurrentPathWithFilters()
  const { theme } = useTheme()
  const { activeFilters } = useListingFilters()

  const {
    settingsTemplateData,
    settingsTemplateInfo,
    getSettingsTemplate,
    loadingSettingsTemplate,
    refreshingSettingsTemplate
  } = useServicesGetSettingsTemplate(activeFilters)
  const fetchingSettingsTemplate =
    loadingSettingsTemplate || refreshingSettingsTemplate

  const columns = useMemo(() => settingsTemplateColumns(theme), [theme])

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div className="flex justify-end items-center gap-2 mb-3.5">
          <AddItemButton
            onClick={() => navigate('add', { state: { from: origin } })}
          />
          <RefreshButton
            onClick={() => getSettingsTemplate()}
            loading={fetchingSettingsTemplate}
          />
        </div>

        <DataTable
          columns={columns}
          data={settingsTemplateData ?? []}
          getRowKey={(setting) => setting.id}
          loading={fetchingSettingsTemplate}
          minWidth={1200}
          paginated
          paginationInfo={settingsTemplateInfo}
        />
      </PageContent>
    </ContentWrapper>
  )
}

const CondoSettingsTemplate = () => (
  <FiltersProvider>
    <SettingsTemplateList />
  </FiltersProvider>
)

export { SettingsTemplateList }
export default CondoSettingsTemplate
