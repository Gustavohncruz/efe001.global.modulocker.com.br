/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import { IconReceipt } from '@tabler/icons-react'
import { useParams } from 'react-router-dom'
import type { ColumnDef } from '@tanstack/react-table'
import {
  CustomTable,
  FilterPills,
  RefreshButton
} from '@/components/common'
import type { FilterPillOption } from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useListingFilters } from '@/contexts/filters-context'
import { useGetContractService, useGetInvoicesService } from '../services'
import {
  ContractDataCard,
  InvoiceContextMenu,
  customColumns
} from '../components'
import {
  INVOICE_STATUS_LABEL,
  INVOICE_STATUS_ORDER,
  type IInvoiceResponse
} from '../../types'
import { childHeader, commonHeaders } from '@/helpers/headers'

const STATUS_PILLS: FilterPillOption[] = INVOICE_STATUS_ORDER.map(
  (status, index) => ({
    label: INVOICE_STATUS_LABEL[status],
    attribute: 'status',
    operator: 'eq',
    value: index
  })
)

const header = childHeader(commonHeaders.financial.contracts, {
  title: 'Faturas',
  goBack: '/financial/contracts',
  Icon: <IconReceipt size={26} />
})

const InvoicesList = () => {
  const { contractId } = useParams<{ contractId: string }>()
  const { activeFilters } = useListingFilters()

  const { contract, loadingContract } = useGetContractService(contractId)
  const {
    invoices,
    invoicesInfo,
    getInvoices,
    loadingInvoices,
    refreshingInvoices
  } = useGetInvoicesService(activeFilters, undefined, contractId)
  const fetchingInvoices = loadingInvoices || refreshingInvoices

  const data = useMemo(
    () => ({ list: invoices || [], info: invoicesInfo }),
    [invoices, invoicesInfo]
  )

  const columns = useMemo<ColumnDef<IInvoiceResponse, any>[]>(
    () => (data?.list?.length ? customColumns() : []),
    [data]
  )

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        {contract && <ContractDataCard contract={contract} />}

        <div className="flex justify-between items-end gap-2 w-full">
          <FilterPills allLabel="Todas" options={STATUS_PILLS} />
          <RefreshButton
            onClick={() => getInvoices()}
            loading={fetchingInvoices || loadingContract}
          />
        </div>

        <CustomTable
          columns={columns}
          data={data?.list ?? []}
          loading={fetchingInvoices}
          paginated
          paginationInfo={data?.info}
          renderRowAction={(row) => (
            <InvoiceContextMenu data={row.original} refetch={getInvoices} />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { InvoicesList }
