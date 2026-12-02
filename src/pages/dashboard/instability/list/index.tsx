/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import { type ColumnDef } from '@tanstack/react-table'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { CustomTable, RefreshButton } from '@/components/common'
import type { ContentHeader } from '@/types/common'
import { useServicesGetInstability } from '../services'
import { customColumns } from '../components'
import { commonHeaders } from '@/helpers/headers'

const instabilityHeader = {
  ...commonHeaders.dashboard.instability,
  goBack: '/dashboards/park'
} as ContentHeader

const InstabilityList = () => {
  const {
    instabilityEvents,
    loadingInstabilityEvents,
    refreshingInstabilityEvents,
    getInstabilityEvents
  } = useServicesGetInstability()
  const fetchingInstabilityEvents = loadingInstabilityEvents || refreshingInstabilityEvents

  const instability = useMemo(
    () =>
      instabilityEvents?.length
        ? instabilityEvents?.sort(
            (
              a: { updatedAt: string | number | Date },
              b: { updatedAt: string | number | Date },
            ) =>
              new Date(b?.updatedAt).getTime() -
              new Date(a?.updatedAt).getTime(),
          )
        : [],
    [instabilityEvents],
  )

  const columns = useMemo<ColumnDef<any>[]>(
    () => (instability?.length ? customColumns() : []),
    [instability],
  )

  return (
    <ContentWrapper contentHeader={instabilityHeader}>
      <PageContent>
        <div className="flex justify-end items-center w-full gap-2">
          <RefreshButton
            onClick={getInstabilityEvents}
            loading={fetchingInstabilityEvents}
          />
        </div>
        <CustomTable
          columns={columns}
          data={instability ?? []}
          loading={fetchingInstabilityEvents}
          paginated={false}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { InstabilityList }
