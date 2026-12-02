import type { FC } from 'react'
import { useTheme } from '@/theme'
import { TABLE_LIST } from './constants'

interface TableListProps {
  /** Acrescenta o nome da tabela ao fim da query em edição. */
  onSelect: (table: string) => void
}

const TableList: FC<TableListProps> = ({ onSelect }) => {
  const { theme } = useTheme()

  return (
    <div className="flex flex-wrap gap-2">
      {TABLE_LIST.map((table) => (
        <button
          key={table}
          type="button"
          onClick={() => onSelect(table)}
          className="cursor-pointer rounded-lg border px-2 py-1 font-mono text-xs transition-colors"
          style={{
            borderColor: theme.border.secondary,
            color: theme.text.opacity,
          }}
        >
          {table}
        </button>
      ))}
    </div>
  )
}

export { TableList }
