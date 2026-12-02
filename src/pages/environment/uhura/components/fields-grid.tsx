import type { FC } from 'react'
import { FieldCard } from '@/components/common'
import { useTheme } from '@/theme'
import { toneColor, type Field } from '../helpers'

/** Os números de uma station, fila ou ação, cada um no tom do seu estado. */
const FieldsGrid: FC<{ fields: Field[] }> = ({ fields }) => {
  const { theme } = useTheme()

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {fields.map((field) => (
        <FieldCard
          key={field.label}
          label={field.label}
          value={
            <span
              className="font-semibold break-all"
              style={{ color: toneColor(theme, field.tone) }}
            >
              {field.value}
            </span>
          }
        />
      ))}
    </div>
  )
}

export { FieldsGrid }
