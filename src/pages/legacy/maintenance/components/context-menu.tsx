import { IconPencil } from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import type { ILegacyMaintenanceListItem } from '../../types'
import { useOpenMaintenance } from '../helpers'

export const MaintenanceContextMenu = ({
  data
}: {
  data: ILegacyMaintenanceListItem
}) => {
  const open = useOpenMaintenance()

  return (
    <RowOptions
      items={[
        {
          Icon: <IconPencil size={14} />,
          label: 'Editar',
          fn: () => open(data)
        }
      ]}
    />
  )
}
