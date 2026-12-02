import { useMemo, type FC } from 'react'
import { useTheme } from '@/theme'

type RowData = Record<string, unknown>
interface ResultQueryProps {
  rows: RowData[]
}

const ResultQuery: FC<ResultQueryProps> = ({ rows }) => {
  const { theme } = useTheme()

  const rowBg = (index: number) =>
    index % 2 === 1 ? theme.background.secondary : theme.background.primary

  const headers = useMemo(() => {
    if (!Array.isArray(rows) || rows.length === 0) {
      return []
    }

    const headerSet = new Set<string>()

    rows.forEach((row) => {
      if (typeof row === 'object' && row !== null) {
        Object.keys(row).forEach((key) => {
          if (typeof key === 'string') {
            headerSet.add(key)
          }
        })
      }
    })

    return Array.from(headerSet)
  }, [rows])

  const formatCellValue = (value: unknown): string => {
    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value)
    }
    return String(value ?? '')
  }

  const columnWidths = useMemo(() => {
    if (!headers.length || !rows.length) return {}

    const firstRow = rows[0]
    const charCounts = headers.map((header) => {
      const value = formatCellValue(firstRow[header])
      const headerLen = header.length
      return Math.max(value.length, headerLen, 3)
    })

    const indexColChars = 3
    const totalChars = charCounts.reduce((sum, c) => sum + c, 0) + indexColChars

    const widths: Record<string, string> = {
      _index: `${((indexColChars / totalChars) * 100).toFixed(1)}%`,
    }
    headers.forEach((header, i) => {
      widths[header] = `${((charCounts[i] / totalChars) * 100).toFixed(1)}%`
    })

    return widths
  }, [headers, rows])

  if (!headers.length) {
    return (
      <div>
        <table />
      </div>
    )
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full" style={{ tableLayout: 'fixed' }}>
        <thead>
          <tr>
            <th
              className="text-sm"
              style={{
                color: theme.text.secondary,
                padding: '4px 8px',
                width: columnWidths._index,
                textAlign: 'left',
              }}
            >
              #
            </th>
            {headers.map((header, index) => (
              <th
                key={index}
                className="text-sm"
                style={{
                  padding: '4px 8px',
                  width: columnWidths[header],
                  textAlign: 'center',
                }}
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
                style={{
                  padding: '4px 8px',
                  color: theme.text.secondary,
                }}
              >
                {rowIndex + 1}
              </td>
              {headers.map((header, colIndex) => (
                <td
                  key={colIndex}
                  className="text-sm"
                  style={{
                    padding: '4px 8px',
                    textAlign:
                      typeof row[header] === 'number' ? 'right' : 'left',
                    wordBreak: 'break-word',
                    overflowWrap: 'break-word',
                  }}
                >
                  {formatCellValue(row[header])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export { ResultQuery }
