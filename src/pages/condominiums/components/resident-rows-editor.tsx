import type { ReactNode } from 'react'
import { IconTrash, IconUserPlus } from '@tabler/icons-react'
import { Input } from '@/components/form'
import { IconButton, IconTextButton, InfoBanner } from '@/components/common'
import { useTheme } from '@/theme'
import { ResidentUnitCells, type UnitLevelOptions } from './resident-unit-cells'

export interface ResidentRowBase {
  name: string
  kindValues: string[]
}

interface ResidentRowsEditorProps<T extends ResidentRowBase> {
  rows: T[]
  onChange: (rows: T[]) => void
  /**
   * @param row a linha cujos níveis de unidade serão montados
   * @returns as opções de cada nível dado o que a linha já escolheu
   */
  levelsOf: (row: T) => UnitLevelOptions[]
  levelLabels: { id: string; label: string }[]
  newRow: () => T
  renderFlags?: (row: T, onChange: (values: Partial<T>) => void) => ReactNode
  emptyText: string
  isMobile: boolean
  disabled?: boolean
}

const ResidentRowsEditor = <T extends ResidentRowBase>({
  rows,
  onChange,
  levelsOf,
  levelLabels,
  newRow,
  renderFlags,
  emptyText,
  isMobile,
  disabled = false
}: ResidentRowsEditorProps<T>) => {
  const { theme } = useTheme()

  const patch = (index: number, values: Partial<T>) =>
    onChange(rows.map((row, i) => (i === index ? { ...row, ...values } : row)))

  const remove = (index: number) => onChange(rows.filter((_, i) => i !== index))

  if (levelLabels.length === 0 && !disabled) {
    return <InfoBanner variant="warning">{emptyText}</InfoBanner>
  }

  return (
    <div className="flex flex-col gap-3">
      {!isMobile && (
        <div className="flex items-end gap-2 px-1">
          <span
            className="basis-1/3 text-xs font-semibold uppercase"
            style={{ color: theme.text.opacity }}
          >
            Nome
          </span>
          {levelLabels.map((level) => (
            <span
              key={level.id}
              className="min-w-0 flex-1 truncate text-xs font-semibold uppercase"
              style={{ color: theme.text.opacity }}
            >
              {level.label}
            </span>
          ))}
          <span className="w-8 shrink-0" />
        </div>
      )}

      {rows.map((row, index) => (
        <div
          className="flex flex-col gap-3 rounded-lg p-3"
          style={{ backgroundColor: theme.background.primary }}
          key={index}
        >
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-0 flex-1 md:shrink-0 md:grow-0 md:basis-1/3">
              <Input
                name={`resident-name-${index}`}
                label={isMobile ? 'Nome' : undefined}
                placeholder="Nome"
                value={row.name}
                maxLength={80}
                disabled={disabled}
                onChange={(event) =>
                  patch(index, { name: event.target.value } as Partial<T>)
                }
              />
            </div>

            <div className="shrink-0 md:order-last md:ml-auto">
              <IconButton
                aria-label="Remover morador"
                disabled={disabled || rows.length === 1}
                onClick={() => remove(index)}
              >
                <IconTrash size={16} />
              </IconButton>
            </div>

            <ResidentUnitCells
              levels={levelsOf(row)}
              values={row.kindValues}
              onChange={(kindValues) =>
                patch(index, { kindValues } as Partial<T>)
              }
              disabled={disabled}
              showLabels={isMobile}
              cellClassName="basis-full md:min-w-0 md:flex-1"
            />
          </div>

          {renderFlags?.(row, (values) => patch(index, values))}
        </div>
      ))}

      <div>
        <IconTextButton
          icon={<IconUserPlus size={16} />}
          label="+ Adicionar morador"
          disabled={disabled}
          onClick={() => onChange([...rows, newRow()])}
        />
      </div>
    </div>
  )
}

export { ResidentRowsEditor }
