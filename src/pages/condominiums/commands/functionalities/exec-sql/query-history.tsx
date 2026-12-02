import type { FC } from 'react'
import { IconCodePlus, IconDatabase } from '@tabler/icons-react'
import { IconMenuButton } from '@/components/common'
import { useCondominiumsCommandStore } from '@/store'

interface QueryHistoryProps {
  onSelect: (query: string) => void
}

const QueryHistory: FC<QueryHistoryProps> = ({ onSelect }) => {
  const { sql } = useCondominiumsCommandStore()

  const items = sql.map((query) => ({
    Icon: <IconDatabase size={14} />,
    label: query,
    fn: () => onSelect(query)
  }))

  return (
    <IconMenuButton
      items={items}
      icon={<IconCodePlus size={18} />}
      tooltip="Histórico de queries"
      size="lg"
      maxHeightClass="max-h-80"
    />
  )
}

export { QueryHistory }
