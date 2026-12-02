import {
  DataViewerComponent,
  RefreshButton,
  Search
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useListingFilters } from '@/contexts/filters-context'
import { PageTitles } from '@/services/filters'
import type { ContentHeader } from '@/types/common'
import type { IPaymentResponse } from '../types'
import { useGetPaymentsService } from '../services'
import { paymentsColumns } from '../components'
import { commonHeaders } from '@/helpers/headers'

const paymentsHeader: ContentHeader = commonHeaders.selfStorage.payments

const PaymentsList = () => {
  const { activeFilters } = useListingFilters()

  const {
    paymentsData,
    paymentsInfo,
    refetchPayments,
    loadingPayments,
    refreshingPayments
  } = useGetPaymentsService(activeFilters, { enabled: true })

  return (
    <ContentWrapper contentHeader={paymentsHeader}>
      <PageContent>
        <div className="flex justify-between items-start gap-2">
          <Search
            onRefresh={() => refetchPayments()}
            refreshing={loadingPayments || refreshingPayments}
            filters={PageTitles.GV_PAYMENTS}
          />
        </div>

        <div className="flex justify-end items-center w-full gap-2">
          <RefreshButton
            onClick={() => refetchPayments()}
            loading={loadingPayments || refreshingPayments}
            desktopOnly
          />
        </div>

        <DataViewerComponent<IPaymentResponse>
          fields={paymentsColumns}
          data={paymentsData ?? []}
          getRowKey={(payment) => payment.id}
          loading={loadingPayments}
          paginated
          paginationInfo={paymentsInfo}
          minWidth={900}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { PaymentsList }
