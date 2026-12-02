import { useMemo, type CSSProperties, type FC } from 'react'
import { BuilderLocker, modulesToBuilderSets } from '@/components/common'
import type {
  ICondoModulockerBox,
  ICondoModulockerModule
} from '@/pages/condominiums/types'
import { useTheme, withAlpha } from '@/theme'
import {
  BOX_STATUS_LABEL,
  boxStatus,
  numeroPorTag,
  type BoxStatus,
  type StatusBox
} from '../../helpers'
import { boxStatusColor } from './tone-color'

const ORDEM: BoxStatus[] = [
  'livre',
  'ocupado',
  'aberto',
  'violado',
  'offline',
  'indisponivel'
]

const CONTROLADORA = { tag: 65535, size: 'C' } as ICondoModulockerBox

interface LockerStatusProps {
  modules: ICondoModulockerModule[]
  boxes: StatusBox[]
  selected?: number[]
  onBoxClick: (tag: number) => void
}

const LockerStatus: FC<LockerStatusProps> = ({
  modules,
  boxes,
  selected = [],
  onBoxClick
}) => {
  const { theme } = useTheme()
  const cores = boxStatusColor(theme)

  const ordenados = useMemo(
    () =>
      [...modules]
        .sort((a, b) => a.slot - b.slot)
        .map((modulo) =>
          modulo.isHmi &&
          !modulo.boxes.some((box) => box.tag === 65535 || box.size === 'C')
            ? {
                ...modulo,
                boxes: [
                  ...modulo.boxes,
                  { ...CONTROLADORA, slot: modulo.boxes.length }
                ]
              }
            : modulo
        ),
    [modules]
  )

  const conjuntos = useMemo(() => modulesToBuilderSets(ordenados), [ordenados])

  const tagPorNumero = useMemo(
    () =>
      new Map(
        [...numeroPorTag(ordenados)].map(([tag, numero]) => [numero, tag])
      ),
    [ordenados]
  )

  const statusPorTag = useMemo(
    () => new Map(boxes.map((box) => [box.tag, boxStatus(box)])),
    [boxes]
  )

  const estilo = (numero: number): CSSProperties | undefined => {
    const tag = tagPorNumero.get(numero)
    const status = tag === undefined ? undefined : statusPorTag.get(tag)
    if (!status) return undefined

    return {
      backgroundColor: withAlpha(cores[status], 0.22),
      boxShadow: `inset 0 0 0 2px ${cores[status]}`,
      ...(tag !== undefined && selected.includes(tag)
        ? {
            outline: `2px solid ${theme.decoration.main}`,
            outlineOffset: 1
          }
        : {})
    }
  }

  const presentes = ORDEM.filter((status) =>
    [...statusPorTag.values()].includes(status)
  )

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex items-start gap-1 overflow-x-auto pb-2">
        {conjuntos.map(({ data, startKey }, index) => (
          <div
            key={index}
            className="flex shrink-0 flex-col items-center gap-1"
          >
            <BuilderLocker
              data={data}
              size="md"
              startKey={startKey}
              boxStyle={estilo}
              onBoxClick={(numero) => {
                const tag = tagPorNumero.get(numero)
                if (tag !== undefined) onBoxClick(tag)
              }}
            />
            <span
              className="font-mono text-[10.5px]"
              style={{ color: theme.text.opacity }}
            >
              módulo {ordenados[index]?.slot ?? index}
              {ordenados[index]?.isHmi ? ' · tela' : ''}
            </span>
          </div>
        ))}
      </div>
      {presentes.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs"
          style={{ color: theme.text.opacity }}
        >
          {presentes.map((status) => (
            <span key={status} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden
                className="h-3 w-3 rounded-sm"
                style={{
                  backgroundColor: withAlpha(cores[status], 0.22),
                  boxShadow: `inset 0 0 0 2px ${cores[status]}`
                }}
              />
              {BOX_STATUS_LABEL[status]}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export { LockerStatus }
