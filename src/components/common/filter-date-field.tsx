import type { FC } from 'react'
import { IconCalendarMonth } from '@tabler/icons-react'
import { DatePicker } from '@/components/form'
import { fromYmd, toYmd } from '@/helpers/filters'
import { useTheme } from '@/theme'

interface FilterDateFieldProps {
  placeholder: string
  value?: Date
  minDate?: Date
  maxDate?: Date
  onChange: (date: Date | null) => void
  /**
   * Ícone de calendário antes do campo. Desligue quando vários campos são
   * agrupados sob um único ícone (ex.: um intervalo início/fim).
   */
  showIcon?: boolean
  /** Largura do campo; o ícone fica fora dela. */
  className?: string
}

/**
 * Campo de data dos painéis de filtro: ícone de calendário + `DatePicker`
 * controlado por `Date` (os painéis trabalham com datas, o `DatePicker` com
 * 'YYYY-MM-DD').
 */
const FilterDateField: FC<FilterDateFieldProps> = ({
  placeholder,
  value,
  minDate,
  maxDate,
  onChange,
  showIcon = true,
  className = 'w-44'
}) => {
  const { theme } = useTheme()

  return (
    <div className="flex items-center gap-2">
      {showIcon && (
        <IconCalendarMonth size={16} style={{ color: theme.text.opacity }} />
      )}
      <div className={className}>
        <DatePicker
          placeholder={placeholder}
          value={toYmd(value)}
          minDate={minDate}
          maxDate={maxDate}
          onChange={(ymd) => onChange(fromYmd(ymd))}
        />
      </div>
    </div>
  )
}

export { FilterDateField }
export type { FilterDateFieldProps }
