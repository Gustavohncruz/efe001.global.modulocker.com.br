import { useNavigate } from 'react-router-dom'
import { IconZoom } from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import type { ICampaign } from '../../types'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface CampaignContextMenuProps {
  data: ICampaign
}

const CampaignContextMenu = ({ data }: CampaignContextMenuProps) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const items = [
    {
      Icon: <IconZoom size={14} />,
      label: 'Detalhes',
      fn: () =>
        navigate(`/fabricacao/atualizacao-em-lote/${data.id}`, {
          state: { from: origin }
        })
    }
  ]

  return <RowOptions items={items} />
}

export { CampaignContextMenu }
