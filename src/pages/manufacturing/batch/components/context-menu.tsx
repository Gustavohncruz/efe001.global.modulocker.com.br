import { useNavigate } from 'react-router-dom'
import { IconZoom } from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import type { IManufacturingBatch } from '../../types'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface BatchContextMenuProps {
  data: IManufacturingBatch
}

const BatchContextMenu = ({ data }: BatchContextMenuProps) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const items = [
    {
      Icon: <IconZoom size={14} />,
      label: 'Detalhes',
      fn: () => navigate(`/fabricacao/lotes/${data.id}`, { state: { from: origin } })
    }
  ]

  return <RowOptions items={items} />
}

export { BatchContextMenu }
