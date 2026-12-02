import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { AddItemButton, CustomTable, RefreshButton } from '@/components/common'
import { commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import type { IMlswTemplate } from '../../types'
import { customColumns, TemplateContextMenu } from '../components'
import { useServicesGetMlswTemplates } from '../services'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import { useListingFilters } from '@/contexts/filters-context'

const templatesHeader: ContentHeader = commonHeaders.mlsw.templates

const MlswTemplatesList = () => {
  const { theme } = useTheme()
  const { activeFilters } = useListingFilters()
  const { templates, getTemplates, loadingTemplates, refreshingTemplates } =
    useServicesGetMlswTemplates({
      offset: activeFilters?.offset,
      limit: activeFilters?.limit
    })
  const fetchingTemplates = loadingTemplates || refreshingTemplates

  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const data = useMemo(
    () => ({
      list: templates?.data ?? [],
      info: templates?.info
    }),
    [templates]
  )

  const columns = useMemo(() => customColumns(theme), [theme])

  return (
    <ContentWrapper contentHeader={templatesHeader}>
      <PageContent>
        <div className="flex justify-end items-start gap-2">
          <AddItemButton
            onClick={() =>
              navigate('/template/set/add', { state: { from: origin } })
            }
          />
        </div>
        <div className="flex justify-end items-center w-full">
          <RefreshButton
            onClick={() => getTemplates()}
            loading={fetchingTemplates}
          />
        </div>
        <CustomTable
          columns={columns}
          data={data.list}
          loading={fetchingTemplates}
          paginated
          paginationInfo={data.info}
          renderRowAction={(row) => (
            <TemplateContextMenu
              data={row.original as IMlswTemplate}
              refetch={getTemplates}
            />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { MlswTemplatesList }
