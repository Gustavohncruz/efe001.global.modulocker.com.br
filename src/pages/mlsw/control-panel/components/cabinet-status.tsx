import { useMemo, type CSSProperties, type FC } from 'react'
import { IconUser } from '@tabler/icons-react'
import { BuilderLocker } from '@/components/common'
import type { Box as TemplateBox } from '@/pages/template/types'
import { useTheme } from '@/theme'
import { isUsableSize, modulesToBoxes } from '../../components'
import type { IBoxCell, IMlswTemplate } from '../../types'
import { BOX_STATE, boxStateOf, type BoxStateKey } from './box-state'

const usableCount = (module: TemplateBox[]) =>
  module.filter(({ value }) => isUsableSize(value)).length

interface CabinetStatusProps {
  template?: IMlswTemplate
  boxes: IBoxCell[]
  selected?: number
  onSelect: (tag: number) => void
}

const CabinetStatus: FC<CabinetStatusProps> = ({
  template,
  boxes,
  selected,
  onSelect
}) => {
  const { theme } = useTheme()

  /**
   * @returns as tags reais de cada módulo, na ordem em que o desenho as numera;
   * o Control (tamanho `C`) fica de fora porque não é porta
   */
  const tagsByModule = useMemo<number[][]>(
    () =>
      (template?.modules ?? [])
        .slice()
        .sort((a, b) => a.address - b.address)
        .map(({ boxes: moduleBoxes }) =>
          [...(moduleBoxes ?? [])]
            .sort((a, b) => a.graphSlot - b.graphSlot)
            .filter((box) => box.size !== 'C')
            .map((box) => box.tag)
        ),
    [template]
  )

  const modules = useMemo(() => modulesToBoxes(template), [template])

  const byTag = useMemo(() => {
    const map = new Map<number, IBoxCell>()
    boxes.forEach((box) => map.set(box.tag, box))
    return map
  }, [boxes])

  if (!modules.length) return null

  return (
    <div className="flex items-start gap-3 overflow-x-auto pb-2">
      {modules.map((module, index) => {
        const tags = tagsByModule[index] ?? []

        /**
         * @param boxKey posição no desenho; 255 é o Control
         * @returns a tag do equipamento, ou `undefined` quando não é porta
         */
        const tagOf = (boxKey: number): number | undefined =>
          boxKey === 255 ? undefined : tags[boxKey - 1]

        const styleFor = (boxKey: number): CSSProperties | undefined => {
          const tag = tagOf(boxKey)

          if (tag === undefined) return undefined

          const color = BOX_STATE[boxStateOf(byTag.get(tag))].color

          return {
            borderLeft: `4px solid ${color}`,
            boxShadow: `inset 0 0 0 1px ${color}55`
          }
        }

        const iconsFor = (boxKey: number) => {
          const tag = tagOf(boxKey)
          const box = tag === undefined ? undefined : byTag.get(tag)

          if (!box?.occupied) return null

          return <IconUser size={13} style={{ color: BOX_STATE.busy.color }} />
        }

        const selectedInModule =
          selected !== undefined ? tags.indexOf(selected) + 1 : 0

        return (
          <div key={index} className="shrink-0">
            <BuilderLocker
              data={module}
              size="md"
              selectedBox={selectedInModule || undefined}
              onBoxClick={(boxKey) => {
                const tag = tagOf(boxKey)
                if (tag !== undefined) onSelect(tag)
              }}
              boxStyle={styleFor}
              renderBoxIcons={iconsFor}
            />

            <span
              className="mt-1 block text-xs"
              style={{ color: theme.text.opacity }}
            >
              Módulo {index + 1} · {usableCount(module)} box(es)
            </span>
          </div>
        )
      })}
    </div>
  )
}

const CabinetLegend: FC = () => {
  const { theme } = useTheme()

  return (
    <div className="flex flex-wrap items-center gap-3">
      {(Object.keys(BOX_STATE) as BoxStateKey[]).map((key) => (
        <div key={key} className="flex items-center gap-1">
          <span
            className="h-2.5 w-2.5 rounded-sm"
            style={{ backgroundColor: BOX_STATE[key].color }}
          />
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            {BOX_STATE[key].label}
          </span>
        </div>
      ))}

      <div className="flex items-center gap-1">
        <IconUser size={13} style={{ color: BOX_STATE.busy.color }} />
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          Com reserva
        </span>
      </div>
    </div>
  )
}

export { CabinetLegend, CabinetStatus }
