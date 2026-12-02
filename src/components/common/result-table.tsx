import { useMemo, type FC } from 'react'
import { useTheme } from '@/theme'

type RowData = Record<string, unknown>

interface ResultTableProps {
  rows: RowData[]
  emptyText?: string
}

/** Tabela simples para exibir arrays de objetos (chaves como colunas). */
const ResultTable: FC<ResultTableProps> = ({
  rows,
  emptyText = 'Nenhum registro disponível.'
}) => {
  const { theme } = useTheme()

  const headers = useMemo(() => {
    const set = new Set<string>()
    rows.forEach((row) => {
      if (row && typeof row === 'object') {
        Object.keys(row).forEach((key) => set.add(key))
      }
    })
    return Array.from(set)
  }, [rows])

  const format = (value: unknown): string => {
    if (value === null || value === undefined) return ''
    if (typeof value === 'object') return JSON.stringify(value)
    return String(value)
  }

  const rowBg = (index: number) =>
    index % 2 === 1 ? theme.background.secondary : theme.background.primary

  if (!headers.length) {
    return (
      <div className="text-sm" style={{ color: theme.text.secondary }}>
        {emptyText}
      </div>
    )
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr>
            <th
              className="text-sm"
              style={{
                color: theme.text.secondary,
                padding: '4px 8px',
                textAlign: 'left'
              }}
            >
              #
            </th>
            {headers.map((header) => (
              <th
                key={header}
                className="text-sm"
                style={{ padding: '4px 8px', textAlign: 'left' }}
              >
                {header.toUpperCase()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} style={{ backgroundColor: rowBg(rowIndex) }}>
              <td
                className="text-sm font-semibold"
                style={{ padding: '4px 8px', color: theme.text.secondary }}
              >
                {rowIndex + 1}
              </td>
              {headers.map((header) => (
                <td
                  key={header}
                  className="text-sm wrap-anywhere"
                  style={{
                    padding: '4px 8px',
                    textAlign: 'left'
                  }}
                >
                  {format(row[header])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export { ResultTable }
