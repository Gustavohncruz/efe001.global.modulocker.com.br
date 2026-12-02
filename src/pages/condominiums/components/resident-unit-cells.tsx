import type { FC } from 'react'
import { Input, Select } from '@/components/form'

export interface UnitLevelOptions {
  kindId: string
  label: string
  options: { label: string; value: string }[]
  numeric?: boolean
}

interface ResidentUnitCellsProps {
  levels: UnitLevelOptions[]
  values: string[]
  onChange: (values: string[]) => void
  disabled?: boolean
  cellClassName?: string
  showLabels?: boolean
}

const ResidentUnitCells: FC<ResidentUnitCellsProps> = ({
  levels,
  values,
  onChange,
  disabled = false,
  cellClassName = '',
  showLabels = false
}) => {
  const handleChange = (index: number, value: string) => {
    const next = values.slice(0, index)
    next[index] = value
    onChange(next)
  }

  return (
    <>
      {levels.map((level, index) => {
        const value = values[index] ?? ''
        const hasOptions = level.options.length > 0
        const waitingParent = index > 0 && !values[index - 1]

        return (
          <div className={cellClassName} key={level.kindId}>
            {hasOptions ? (
              <Select
                searchable
                label={showLabels ? level.label : undefined}
                placeholder={level.label}
                value={value}
                options={
                  value
                    ? [{ label: 'Limpar', value: '' }, ...level.options]
                    : level.options
                }
                disabled={disabled || waitingParent}
                onChange={(next: string) => handleChange(index, next)}
              />
            ) : (
              <Input
                name={`unit-${level.kindId}-${index}`}
                label={showLabels ? level.label : undefined}
                placeholder={level.label}
                value={value}
                maxLength={40}
                inputMode={level.numeric ? 'numeric' : undefined}
                disabled={disabled || waitingParent}
                onChange={(event) =>
                  handleChange(
                    index,
                    level.numeric
                      ? event.target.value.replace(/\D/g, '')
                      : event.target.value
                  )
                }
              />
            )}
          </div>
        )
      })}
    </>
  )
}

export { ResidentUnitCells }
