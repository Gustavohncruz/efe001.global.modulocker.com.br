import { useTheme } from '@/theme'
import { periodParts } from '../helpers'
import type { TransactionIntervals } from '../types'

const DEFAULT_PERIODS: readonly TransactionIntervals[] = [
  '24h',
  '7d',
  '14d',
  '21d',
  '30d'
]

interface PeriodToggleGroupProps<T extends string> {
  value: T
  onChange: (value: T) => void
  periods?: readonly T[]
}

const PeriodToggleGroup = <T extends string = TransactionIntervals>({
  value,
  onChange,
  periods = DEFAULT_PERIODS as readonly T[]
}: PeriodToggleGroupProps<T>) => {
  const { theme } = useTheme()

  return (
    <div className="flex flex-wrap gap-1.5">
      {periods.map((period) => {
        const selected = period === value
        const { amount, unit } = periodParts(period)
        return (
          <button
            key={period}
            type="button"
            onClick={() => onChange(period)}
            className="flex min-w-[52px] cursor-pointer flex-col items-center rounded-lg border px-3 py-1.5 leading-none transition-colors"
            style={{
              borderColor: selected
                ? theme.decoration.main
                : theme.border.secondary,
              backgroundColor: selected ? theme.decoration.main : 'transparent',
              color: selected ? theme.white : theme.text.opacity
            }}
          >
            <span className="text-sm font-bold">{amount}</span>
            <span className="text-[11px]">{unit}</span>
          </button>
        )
      })}
    </div>
  )
}

export { PeriodToggleGroup }
