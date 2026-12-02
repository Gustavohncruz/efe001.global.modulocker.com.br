import { StatusBadge, type DataViewerField } from '@/components/common'
import type { IRouteResponse } from '../../types'

export const routeColumns: DataViewerField<IRouteResponse>[] = [
  {
    id: 'endpoint',
    label: 'Endpoint',
    colSpan: 12,
    value: (route) => (
      <span className="block font-mono break-all">
        {route.method} {route.path}
      </span>
    )
  },
  {
    id: 'variants',
    label: 'Variantes',
    colSpan: 12,
    value: (route) =>
      route.variants?.length ? (
        <span className="block font-mono break-all">
          {route.variants.join(', ')}
        </span>
      ) : null
  },
  {
    id: 'service',
    label: 'Serviço',
    width: 160,
    colSpan: 8,
    value: (route) => route.service
  },
  {
    id: 'status',
    label: 'Situação',
    width: 120,
    align: 'center',
    colSpan: 4,
    value: (route) => (
      <StatusBadge dot tone={route.removed ? 'error' : 'success'}>
        {route.removed ? 'Removido' : 'Ativo'}
      </StatusBadge>
    )
  }
]
