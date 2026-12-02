import { useNavigate } from 'react-router-dom'
import { IconZoom } from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import type { IPlatformMigration } from '../../types'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface MigrationContextMenuProps {
  data: IPlatformMigration
}

const MigrationContextMenu = ({ data }: MigrationContextMenuProps) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const items = [
    {
      Icon: <IconZoom size={14} />,
      label: 'Detalhes',
      fn: () =>
        navigate(`/migrations/platform/${data.id}`, { state: { from: origin } })
    }
  ]

  return <RowOptions items={items} />
}

export { MigrationContextMenu }
