/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { ColumnDef } from '@tanstack/react-table'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  AddItemButton,
  CustomTable,
  RefreshButton,
  Search
} from '@/components/common'
import { useListingFilters } from '@/contexts/filters-context'
import type { ContentHeader } from '@/types/common'
import { useServicesGetSupport } from '../services'
import { customColumns, SupportContextMenu } from '../components'
import type { SupportVariant } from '../variants'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface SupportListProps {
  variant: SupportVariant
}

const SupportList = ({ variant }: SupportListProps) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { serialNumber } = useParams<{ serialNumber: string }>()
  const hasSerialNumber = Boolean(serialNumber)

  const { activeFilters } = useListingFilters()

  const {
    siteVisitData,
    siteVisitInfo,
    getSupport,
    loadingSiteVisit,
    refreshingSiteVisit
  } = useServicesGetSupport(variant, activeFilters, undefined, serialNumber)
  const fetchingSiteVisit = loadingSiteVisit || refreshingSiteVisit

  const data = useMemo(
    () => ({
      list: siteVisitData ?? [],
      info: siteVisitInfo
    }),
    [siteVisitData, siteVisitInfo]
  )

  const columns = useMemo<ColumnDef<any>[]>(
    () => (data?.list?.length ? customColumns(getSupport) : []),
    [data, getSupport]
  )

  const header = useMemo<ContentHeader>(
    () => ({
      ...variant.header,
      goBack: hasSerialNumber ? variant.basePath : undefined
    }),
    [variant, hasSerialNumber]
  )

  const handleAdd = () => {
    navigate(
      hasSerialNumber ? `${variant.basePath}/${serialNumber}/add` : 'add',
      { state: { from: origin } }
    )
  }

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div className="flex justify-between items-start gap-2">
          <Search
            onRefresh={() => getSupport()}
            refreshing={fetchingSiteVisit}
            filters={variant.pageTitle}
          />
          <AddItemButton onClick={handleAdd} permission={['backoffice']} />
        </div>
        <div className="flex justify-end items-center w-full">
          <RefreshButton
            onClick={() => getSupport()}
            loading={fetchingSiteVisit}
            desktopOnly
          />
        </div>
        <CustomTable
          columns={columns}
          data={data?.list ?? []}
          loading={fetchingSiteVisit}
          paginated
          paginationInfo={data?.info}
          renderRowAction={({ original }) => (
            <SupportContextMenu
              variant={variant}
              data={original}
              refetch={getSupport}
            />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { SupportList }
