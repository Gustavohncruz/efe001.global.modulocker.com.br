/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { AddItemButton, CustomTable, RefreshButton } from '@/components/common'
import type { ContentHeader } from '@/types/common'
import { useServicesGetTemplateSets } from '../services'
import type { ColumnDef } from '@tanstack/react-table'
import { customColumns } from '../components/custom-columns'
import { SetContextMenu } from '../components/context-menu'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const setHeader: ContentHeader = commonHeaders.template.set

const SetList = () => {
  const { sets, getSets, loadingSets, refreshingSets } =
    useServicesGetTemplateSets()
  const fetchingSets = loadingSets || refreshingSets

  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const data = useMemo(
    () => ({
      list: sets?.data || [],
      info: sets?.info || 1
    }),
    [sets]
  )

  const columns = useMemo<ColumnDef<any>[]>(
    () => (data?.list?.length ? customColumns() : []),
    [data]
  )

  return (
    <ContentWrapper contentHeader={setHeader}>
      <PageContent>
        <div className="flex flex-row-reverse items-end justify-between gap-2 md:flex-col md:justify-end">
          <div className="flex">
            <AddItemButton
              onClick={() =>
                navigate('/template/set/add', { state: { from: origin } })
              }
            />
          </div>
          <RefreshButton
            onClick={() => getSets()}
            loading={fetchingSets}
          />
        </div>
        <CustomTable
          columns={columns}
          data={data?.list ?? []}
          loading={fetchingSets}
          paginated={true}
          paginationInfo={data?.info}
          renderRowAction={(row) => (
            <SetContextMenu data={row.original} refetch={getSets} />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { SetList }
