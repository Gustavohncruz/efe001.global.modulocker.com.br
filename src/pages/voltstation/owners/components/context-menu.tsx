import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconEdit } from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import type { IVoltsOwnersResponse } from '../../types'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface OwnersContextMenuProps {
  data: IVoltsOwnersResponse
  refetch?: () => void
}

const OwnersContextMenu = ({ data }: OwnersContextMenuProps) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const items = useMemo(
    () => [
      {
        Icon: <IconEdit size={14} />,
        label: 'Detalhes',
        fn: () =>
          navigate(`/voltstation/owners/edit/${data.id}`, {
            state: { from: origin }
          })
      }
    ],
    [data.id, navigate, origin]
  )

  return <RowOptions items={items} />
}

export { OwnersContextMenu }
