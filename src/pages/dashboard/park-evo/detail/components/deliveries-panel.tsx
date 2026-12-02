import type { FC } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { IconPackage } from '@tabler/icons-react'
import { DataTable, EmptyState } from '@/components/common'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import type { SearchFilter } from '@/pages/dashboard/types'
import {
  useDeliveriesSearch,
  type DeliveriesOrder,
  type DeliveriesSearch
} from '../hooks/use-deliveries-search'
import { deliveryColumns } from './delivery-columns'

interface DeliveriesListProps {
  search: DeliveriesSearch
  emptyMessage: string
}

const DeliveriesList: FC<DeliveriesListProps> = ({ search, emptyMessage }) => {
  const navigate = useNavigate()
  const { serialNumber = '' } = useParams()
  const origin = useCurrentPathWithFilters()

  if (search.errorDeliveries)
    return (
      <EmptyState
        message="Não foi possível carregar a lista. Tente atualizar."
        icon={<IconPackage size={32} />}
      />
    )

  return (
    <DataTable
      columns={deliveryColumns}
      data={search.deliveries}
      getRowKey={(row) => row.id}
      loading={search.loadingDeliveries || search.refreshingDeliveries}
      paginationInfo={search.deliveriesInfo}
      onPaginationChange={search.onPaginationChange}
      emptyMessage={emptyMessage}
      minWidth={720}
      onRowClick={(row) =>
        navigate(
          `/dashboards/park-evo/dispositivos/${serialNumber}/encomendas/${row.id}`,
          { state: { from: origin } }
        )
      }
    />
  )
}

interface DeliveriesPanelProps {
  serialNumber: string
  filters: SearchFilter[]
  order?: DeliveriesOrder
  emptyMessage: string
}

const DeliveriesPanel: FC<DeliveriesPanelProps> = ({
  serialNumber,
  filters,
  order,
  emptyMessage
}) => {
  const search = useDeliveriesSearch({ serialNumber, filters, order })

  return <DeliveriesList search={search} emptyMessage={emptyMessage} />
}

export { DeliveriesList, DeliveriesPanel }
