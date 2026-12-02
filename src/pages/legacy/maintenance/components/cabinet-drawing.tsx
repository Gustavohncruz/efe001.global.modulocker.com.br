import type { FC } from 'react'
import { BuilderLocker } from '@/components/common'
import { useTheme } from '@/theme'
import type {
  ILegacyMaintenanceBox,
  ILegacyMaintenanceModule,
  ILegacyMaintenanceTemplate
} from '../../types'

const SLOTS = 14

const CONTROLLER_TAG = 255

const SLOT_VALUES: Record<number, string> = {
  1: 'P',
  2: 'M',
  3: 'G',
  4: 'GG',
  7: 'XG'
}

const SIZE_SLOTS: Record<string, number> = { P: 1, M: 2, G: 3, GG: 4, XG: 7 }

type DrawingBox = { key: number; value: string; span?: number }

const boxSlots = (
  box: ILegacyMaintenanceBox,
  template?: ILegacyMaintenanceTemplate
) => {
  const detail = template?.boxes.find(
    (item) => item.column === box.column && item.row === box.row
  )
  if (detail?.slotStart && detail?.slotEnd)
    return Math.max(detail.slotEnd - detail.slotStart + 1, 1)
  if (box.tag === CONTROLLER_TAG) return 3
  return SIZE_SLOTS[box.size?.name ?? ''] ?? 1
}

const toDrawingBox = (box: ILegacyMaintenanceBox, slots: number) => {
  if (box.tag === CONTROLLER_TAG)
    return { key: box.tag, value: 'Control', span: slots }
  if (box.thermal && slots === 2) return { key: box.tag, value: 'MT' }
  return { key: box.tag, value: SLOT_VALUES[slots] ?? 'G', span: slots }
}

/**
 * @param boxes portas gravadas do armário; `column` 2 é a coluna da direita
 * @param template modelo do armário, de onde vem a altura de cada porta em slots
 * @returns as células no formato do `BuilderLocker`, coluna da esquerda primeiro
 */
const toDrawingData = (
  boxes: ILegacyMaintenanceBox[],
  template?: ILegacyMaintenanceTemplate
) =>
  [false, true].flatMap((right) => {
    const cells: DrawingBox[] = []
    let used = 0

    ;[...boxes]
      .filter((box) => (box.column === 2) === right)
      .sort((a, b) => (a.row ?? 0) - (b.row ?? 0))
      .forEach((box) => {
        const slots = boxSlots(box, template)
        cells.push(toDrawingBox(box, slots))
        for (let i = 1; i < slots; i++) cells.push({ key: 0, value: 'merged' })
        used += slots
      })

    if (!right)
      for (let i = used; i < SLOTS; i++) cells.push({ key: 0, value: 'empty' })

    return cells
  })

export const CabinetDrawing: FC<{
  modules: ILegacyMaintenanceModule[]
  templates?: ILegacyMaintenanceTemplate[]
  selectedId?: number
  onSelect?: (module: ILegacyMaintenanceModule) => void
}> = ({ modules, templates, selectedId, onSelect }) => {
  const { theme } = useTheme()

  return (
    <div
      data-testid="cabinet-drawing"
      className="flex w-max min-w-full items-start gap-1 px-2 py-3"
    >
      {modules.map((module) => {
        const template = templates?.find(
          (item) => item.id === module.template?.id
        )
        const selected = module.legacyId === selectedId

        return (
          <div
            key={module.legacyId}
            data-testid="cabinet-module"
            onClick={() => onSelect?.(module)}
            className="group relative shrink-0 cursor-pointer rounded-sm"
            style={{
              outline: selected
                ? `2px dotted ${theme.decoration.main}`
                : 'none',
              outlineOffset: 4,
              zIndex: selected ? 1 : undefined
            }}
          >
            <BuilderLocker
              data={toDrawingData(module.boxes ?? [], template)}
              size="md"
              keepKeys
            />
            {module.description && (
              <span
                className={`pointer-events-none absolute top-1 left-1/2 max-w-[90%] -translate-x-1/2 truncate rounded border px-2 py-1 font-mono text-xs shadow-md transition-opacity group-hover:opacity-100 ${selected ? 'opacity-100' : 'opacity-0'}`}
                style={{
                  backgroundColor: theme.background.primary,
                  borderColor: theme.border.secondary,
                  color: theme.text.primary
                }}
              >
                {module.description}
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}
