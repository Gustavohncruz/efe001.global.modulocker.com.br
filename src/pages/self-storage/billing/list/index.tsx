import { useMemo, useState } from 'react'
import { CustomTable } from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import {
  BillingFilters,
  RevenueContainer,
  TransactionsHistoryChart,
  customColumns,
} from '../components'
import { useBillingData } from '../services'
import type { BillingFiltersValues } from '../types'
import { commonHeaders } from '@/helpers/headers'

const billingHeader: ContentHeader = commonHeaders.selfStorage.billing

const initialFilters: BillingFiltersValues = {
  period: 'daily',
  filterBy: 'locationIds',
  selectedIds: [],
}

const BillingList = () => {
  const [filters, setFilters] = useState<BillingFiltersValues>(initialFilters)

  const { billing, loadingBilling, refreshingBilling } =
    useBillingData(filters)

  const periodDetails = useMemo(
    () => billing?.periodDetails ?? [],
    [billing],
  )

  const columns = useMemo(
    () => (periodDetails.length ? customColumns() : []),
    [periodDetails],
  )

  return (
    <ContentWrapper contentHeader={billingHeader}>
      <PageContent>
        <BillingFilters value={filters} onChange={setFilters} />
        <RevenueContainer
          totalAmount={billing?.totalAmount ?? 0}
          paymentTypes={billing?.paymentTypes ?? []}
          loading={loadingBilling}
        />
        {periodDetails.length > 0 && (
          <>
            <TransactionsHistoryChart periodDetails={periodDetails} />
            <CustomTable
              columns={columns}
              data={periodDetails}
              loading={loadingBilling || refreshingBilling}
              paginated={false}
              pageSize={periodDetails.length}
            />
          </>
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export { BillingList }
