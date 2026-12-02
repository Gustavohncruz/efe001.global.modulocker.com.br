import { type FC } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconInfoCircle } from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import type { AdminResponse } from '../../types'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface AdminsContextMenuProps {
  data: AdminResponse
  refetch?: () => void
}

const AdminsContextMenu: FC<AdminsContextMenuProps> = ({ data }) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const items = [
    {
      Icon: <IconInfoCircle size={14} />,
      label: 'Detalhes',
      fn: () => navigate(`${data.id}`, { state: { from: origin } }),
    },
  ]

  return <RowOptions items={items} />
}

export { AdminsContextMenu }
