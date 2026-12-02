import { useNavigate } from 'react-router-dom'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import type {
  ILegacyMaintenanceCatalogItem,
  ILegacyMaintenanceListItem
} from '../types'

export const MAINTENANCE_PATH = '/legacy/maintenance'

export const useOpenMaintenance = () => {
  const navigate = useNavigate()
  const origin = useCurrentPathWithFilters()

  return (row: ILegacyMaintenanceListItem) =>
    navigate(`${MAINTENANCE_PATH}/${row.id}`, { state: { from: origin } })
}

export const catalogOptions = (items?: ILegacyMaintenanceCatalogItem[]) =>
  (items ?? []).map((item) => ({ value: String(item.id), label: item.name }))
