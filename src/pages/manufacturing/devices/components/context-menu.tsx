import { useNavigate } from 'react-router-dom'
import { IconZoom } from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import type { IManufacturedDevice } from '../../types'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface DeviceContextMenuProps {
  data: IManufacturedDevice
}

const DeviceContextMenu = ({ data }: DeviceContextMenuProps) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const items = [
    {
      Icon: <IconZoom size={14} />,
      label: 'Detalhes',
      fn: () =>
        navigate(`/fabricacao/dispositivos/${data.id}`, {
          state: { from: origin }
        })
    }
  ]

  return <RowOptions items={items} />
}

export { DeviceContextMenu }
