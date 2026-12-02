/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import type { ColumnDef } from '@tanstack/react-table'
import {
  AddItemButton,
  CustomTable,
  RefreshButton,
  Search
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { useListingFilters } from '@/contexts/filters-context'
import { PageTitles } from '@/services/filters'
import { useGetInvoicePayersService } from '../services'
import { InvoicePayerContextMenu, customColumns } from '../components'
import type { IInvoicePayerResponse } from '../../types'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const header: ContentHeader = commonHeaders.financial.invoicePayer

const InvoicePayersList = () => {
  const { activeFilters } = useListingFilters()
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const {
    invoicePayers,
    invoicePayersInfo,
    getInvoicePayers,
    loadingInvoicePayers,
    refreshingInvoicePayers
  } = useGetInvoicePayersService(activeFilters)
  const fetchingInvoicePayers = loadingInvoicePayers || refreshingInvoicePayers

  const data = useMemo(
    () => ({ list: invoicePayers || [], info: invoicePayersInfo }),
    [invoicePayers, invoicePayersInfo]
  )

  const columns = useMemo<ColumnDef<IInvoicePayerResponse, any>[]>(
    () => (data?.list?.length ? customColumns() : []),
    [data]
  )

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div className="flex justify-between items-start gap-2">
          <Search
            onRefresh={() => getInvoicePayers()}
            refreshing={fetchingInvoicePayers}
            filters={PageTitles.FINANCIAL_INVOICE_PAYERS}
          />
          <AddItemButton
            onClick={() => navigate('add', { state: { from: origin } })}
            permission={['backoffice']}
          />
        </div>

        <div className="flex justify-end items-center w-full">
          <RefreshButton
            onClick={() => getInvoicePayers()}
            loading={fetchingInvoicePayers}
            desktopOnly
          />
        </div>

        <CustomTable
          columns={columns}
          data={data?.list ?? []}
          loading={fetchingInvoicePayers}
          paginated
          paginationInfo={data?.info}
          renderRowAction={(row) => (
            <InvoicePayerContextMenu
              data={row.original}
              refetch={getInvoicePayers}
            />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { InvoicePayersList }
