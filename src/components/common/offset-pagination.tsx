import type { FC } from 'react'
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
import { useTheme } from '@/theme'

interface OffsetPaginationProps {
  offset: number
  limit: number
  pageCount: number
  loading?: boolean
  onChange: (params: { offset: number; limit: number }) => void
}

/**
 * @param pageCount registros que a página atual trouxe; menos que `limit` é a última
 */
const OffsetPagination: FC<OffsetPaginationProps> = ({
  offset,
  limit,
  pageCount,
  loading = false,
  onChange
}) => {
  const { theme } = useTheme()

  const prevDisabled = loading || offset <= 0
  const nextDisabled = loading || pageCount < limit

  const handlePrev = () => {
    if (prevDisabled) return
    onChange({ offset: Math.max(offset - limit, 0), limit })
  }

  const handleNext = () => {
    if (nextDisabled) return
    onChange({ offset: offset + limit, limit })
  }

  const navClass = (disabled: boolean) =>
    `flex items-center gap-1 select-none text-xs font-semibold ${
      disabled ? 'cursor-default opacity-40' : 'cursor-pointer'
    }`

  return (
    <div
      className="flex w-full items-center justify-between"
      style={{ color: theme.text.secondary }}
    >
      <div className={navClass(prevDisabled)} onClick={handlePrev}>
        <IconChevronLeft size={18} />
        Anterior
      </div>
      <div className={navClass(nextDisabled)} onClick={handleNext}>
        Próximo
        <IconChevronRight size={18} />
      </div>
    </div>
  )
}

export { OffsetPagination }
