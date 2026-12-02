import { useMemo } from 'react'
import { useTheme } from '@/theme'
import type { ComplementValues } from '../../../types'

/** Resumo textual das quantidades acumuladas por nível da estrutura. */
const ComplementsInfo = ({ list }: { list: ComplementValues[] }) => {
  const { theme } = useTheme()

  const getTotal = (idx: number) =>
    list.slice(0, idx + 1).reduce((acc, curr) => acc * curr.quantity, 1)

  const values = useMemo(
    () =>
      list.map(({ complement, quantity }, idx) => {
        if (idx === 0) {
          return `${quantity} ${complement.toLowerCase()}${quantity > 1 ? 's' : ''}`
        }
        const total = getTotal(idx)
        return `${total} ${complement.toLowerCase()}${
          total > 1 ? 's' : ''
        } no total, ou ${quantity} por ${list[idx - 1].complement.toLowerCase()}`
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [list]
  )

  return (
    <div className="flex flex-col gap-1">
      {list.map(({ complement }, idx) => (
        <div
          key={idx}
          className="flex gap-1 text-sm"
          style={{ color: theme.text.primary }}
        >
          <span className="font-semibold">{complement}:</span>
          <span>{values[idx]}</span>
        </div>
      ))}
    </div>
  )
}

export { ComplementsInfo }
