import { StatusBadge, type DataViewerField } from '@/components/common'
import type { ILegacyMaintenanceListItem } from '../../types'

export const maintenanceTitle = (row: ILegacyMaintenanceListItem) =>
  row.condoDescription
    ? `${row.condoDescription} : ${row.description}`
    : row.description

const formatZipCode = (zipCode?: string | null) => {
  const digits = (zipCode ?? '').replace(/\D/g, '')
  return digits.length === 8
    ? `${digits.slice(0, 5)}-${digits.slice(5)}`
    : zipCode
}

const addressLine = ({ address }: ILegacyMaintenanceListItem) => {
  const street = [address?.street, address?.number].filter(Boolean).join(', ')
  const rest = [
    address?.complement,
    address?.district,
    formatZipCode(address?.zipCode)
  ]
    .filter(Boolean)
    .join(' · ')
  const city = [address?.city, address?.uf].filter(Boolean).join('/')
  return [street, rest, city].filter(Boolean).join(' - ') || null
}

export const maintenanceColumns =
  (): DataViewerField<ILegacyMaintenanceListItem>[] => [
    {
      id: 'mcm',
      label: 'MCM',
      width: 150,
      hideOn: 'cards',
      value: (row) => (
        <span className="font-medium">{maintenanceTitle(row)}</span>
      )
    },
    {
      id: 'legacyId',
      label: 'ID',
      width: 40,
      code: true,
      colSpan: 3,
      value: (row) => row.legacyId
    },
    {
      id: 'status',
      label: 'Status',
      width: 80,
      colSpan: 5,
      value: (row) =>
        row.status?.name ? <StatusBadge>{row.status.name}</StatusBadge> : null
    },
    {
      id: 'model',
      label: 'Modelo',
      width: 50,
      colSpan: 4,
      value: (row) => row.model
    },
    {
      id: 'site',
      label: 'Site',
      width: 80,
      code: true,
      hideOn: 'cards',
      value: (row) => row.site
    },
    {
      id: 'address',
      label: 'Endereço',
      width: 220,
      colSpan: 12,
      value: addressLine
    },
    {
      id: 'integrator',
      label: 'Integrador',
      width: 100,
      colSpan: 4,
      value: (row) => row.integrator
    },
    {
      id: 'protobuffer',
      label: 'Protobuffer',
      width: 110,
      colSpan: 4,
      value: (row) => row.protobuffer?.name
    }
    // {
    //   id: 'uuid',
    //   label: 'UUID',
    //   width: 290,
    //   code: true,
    //   colSpan: 12,
    //   value: (row) => row.id
    // }
  ]
