/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import type { ColumnDef } from '@tanstack/react-table'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { AddItemButton, CustomTable, RefreshButton } from '@/components/common'
import type { ContentHeader } from '@/types/common'
import { customColumns } from '../components/custom-columns'
import { ModulesContextMenu } from '../components/context-menu'
import { useServicesGetTemplateModules } from '../services'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const modulesHeader: ContentHeader = commonHeaders.template.modules

const ModulesList = () => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const { modules, getModules, loadingModules, refreshingModules } =
    useServicesGetTemplateModules()
  const fetchingModules = loadingModules || refreshingModules

  const data = useMemo(
    () => ({
      list: modules || [],
      info: modules?.length || 1
    }),
    [modules]
  )

  const columns = useMemo<ColumnDef<any>[]>(
    () => (data?.list?.length ? customColumns() : []),
    [data]
  )
  return (
    <ContentWrapper contentHeader={modulesHeader}>
      <PageContent>
        <div className="flex flex-row-reverse items-end justify-between gap-2 md:flex-col md:justify-end">
          <div className="flex">
            <AddItemButton
              onClick={() =>
                navigate('/template/modules/add', { state: { from: origin } })
              }
            />
          </div>
          <RefreshButton
            onClick={() => getModules()}
            loading={fetchingModules}
          />
        </div>

        <CustomTable
          columns={columns}
          data={data?.list ?? []}
          loading={fetchingModules}
          paginated={true}
          paginationInfo={data?.info}
          renderRowAction={(row) => (
            <ModulesContextMenu data={row.original} refetch={getModules} />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { ModulesList }
