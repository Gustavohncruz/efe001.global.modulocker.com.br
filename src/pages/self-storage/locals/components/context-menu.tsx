import { type FC } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconInfoCircle } from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import type { LocalResponse } from '../types'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface LocalsContextMenuProps {
  data: LocalResponse
  refetch?: () => void
}

const LocalsContextMenu: FC<LocalsContextMenuProps> = ({ data }) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const handleDetails = () => {
    navigate(`${data.id}`, { state: { from: origin } })
  }

  const items = [
    {
      Icon: <IconInfoCircle size={14} />,
      label: 'Editar',
      fn: handleDetails
    }
  ]

  return <RowOptions items={items} />
}

export { LocalsContextMenu }
