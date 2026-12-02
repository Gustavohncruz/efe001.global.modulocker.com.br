import classNames from 'classnames'
import { useMemo, type CSSProperties, type ReactNode } from 'react'
import { IconDeviceIpadHorizontal, IconTemperature } from '@tabler/icons-react'
import { ModulockerLogo } from '@/components/modulocker-logo'
import { BuilderViewComponents } from './view-components'
import type { Size } from './view-components'

interface Box {
  key: number
  value: string
  span?: number
}

interface BuilderLockerProps {
  data: Box[]
  selectedBox?: number
  size?: Size
  startKey?: number
  onBoxClick?: (boxKey: number) => void
  /** Ícones extras renderizados no canto do box, resolvidos pelo número do box. */
  renderBoxIcons?: (boxKey: number) => ReactNode
  /**
   * Estilo extra por box, resolvido pelo número do box — usado para pintar a
   * grade por estado da porta (ver o painel de controle do MLSW). Sem a prop o
   * desenho continua sendo o do cadastro de templates.
   */
  boxStyle?: (boxKey: number) => CSSProperties | undefined
  /**
   * Célula vazia não é box: sem clique e sem destaque. O número da célula
   * vazia é a posição na grade e pode coincidir com o de um box real quando
   * `startKey` > 1.
   */
  inertEmptyCells?: boolean
  keepKeys?: boolean
}

const boxSizes = {
  M: 2,
  G: 3,
  GG: 4,
  XG: 7,
  MT: 2,
  Control: 3,
  null: 1,
}

const BuilderLocker = ({
  data,
  selectedBox,
  size = 'lg',
  startKey = 1,
  onBoxClick,
  renderBoxIcons,
  boxStyle,
  inertEmptyCells = false,
  keepKeys = false,
}: BuilderLockerProps) => {
  const {
    GridContainer,
    GridControl,
    GridItem,
    GridNull,
    Modulocker,
    ModulockerSize,
  } = BuilderViewComponents()

  const reNumberBoxes = useMemo(() => {
    const newArr: Box[] = []
    let n = startKey
    for (let i = 0; i < data.length; i++) {
      const { value, span } = data[i]
      const key =
        value === 'merged'
          ? 0
          : value === 'Control'
            ? 255
            : keepKeys
              ? data[i].key
              : n
      newArr.push({ key, value, span })
      if (value !== 'merged' && value !== 'Control') n++
    }
    return newArr
  }, [data, startKey, keepKeys])

  return (
    <div className="flex justify-start">
      <Modulocker size={size}>
        <GridContainer size={size}>
          {reNumberBoxes?.map(({ key, value, span }, idx) => {
            const boxLabel = value !== 'empty' ? key : idx + 1
            const focused = selectedBox !== -1 && boxLabel === selectedBox
            const rowSpan =
              span ?? boxSizes[value as keyof typeof boxSizes] ?? 1

            const boxContent = (
              <div
                className={classNames(
                  'flex justify-between font-semibold h-full',
                  {
                    'p-2': size === 'xl',
                    'p-1': size === 'lg',
                    'cursor-pointer': !!onBoxClick,
                  },
                )}
                style={{ fontSize: ModulockerSize[size].boxNumbers }}
              >
                <div className="flex justify-center w-10/12">
                  {idx + 1 === 15 && size !== 'sm' && (
                    <ModulockerLogo width="45%" />
                  )}
                </div>
                <div className="flex justify-end w-2/12">
                  {size !== 'sm' && boxLabel}
                </div>
              </div>
            )

            const iconSize = size === 'xl' ? 26 : size === 'lg' ? 18 : 16

            const boxIcons =
              size !== 'sm' &&
              value !== 'empty' &&
              value !== 'merged' &&
              value !== 'Control' ? (
                <div className="pointer-events-none absolute bottom-0.5 left-1 flex items-center gap-0.5">
                  {value === 'MT' && <IconTemperature size={iconSize} />}
                  {renderBoxIcons?.(boxLabel)}
                </div>
              ) : null

            if (value === 'empty') {
              return (
                <GridNull
                  active={focused && !inertEmptyCells}
                  size={size}
                  key={idx}
                  className={classNames({
                    'cursor-pointer': !!onBoxClick && !inertEmptyCells
                  })}
                  onClick={() => !inertEmptyCells && onBoxClick?.(boxLabel)}
                >
                  {boxContent}
                </GridNull>
              )
            }

            if (value === 'merged') return false

            if (value === 'Control') {
              return (
                <GridControl
                  active={focused}
                  size={size}
                  key={idx}
                  style={{ gridRow: `span ${rowSpan}` }}
                >
                  {size !== 'print' ? (
                    <IconDeviceIpadHorizontal
                      size={
                        size === 'xl'
                          ? 150
                          : size === 'md' || size === 'lg'
                            ? 75
                            : 17
                      }
                    />
                  ) : (
                    <h4>Control</h4>
                  )}
                </GridControl>
              )
            }

            if (value !== 'P') {
              return (
                <GridItem
                  active={focused}
                  size={size}
                  key={idx}
                  className={classNames('relative text-center', {
                    'cursor-pointer': !!onBoxClick,
                  })}
                  style={{
                    gridRow: `span ${rowSpan}`,
                    ...boxStyle?.(boxLabel),
                  }}
                  onClick={() => onBoxClick?.(boxLabel)}
                >
                  {boxContent}
                  {boxIcons}
                </GridItem>
              )
            }

            return (
              <GridItem
                active={focused}
                size={size}
                key={idx}
                className={classNames('relative', {
                  'cursor-pointer': !!onBoxClick,
                })}
                style={boxStyle?.(boxLabel)}
                onClick={() => onBoxClick?.(boxLabel)}
              >
                {boxContent}
                {boxIcons}
              </GridItem>
            )
          })}
        </GridContainer>
      </Modulocker>
    </div>
  )
}

export { BuilderLocker }
