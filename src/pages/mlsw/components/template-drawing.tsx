import { useMemo } from 'react'
import { BuilderLocker } from '@/components/common'
import type { IMlswTemplate } from '../types'
import { modulesToBoxes } from './template-helpers'

const countBoxes = (module: { value: string }[]) =>
  module.filter(({ value }) => value !== 'merged' && value !== 'Control').length

type DrawingSize = 'sm' | 'md' | 'lg' | 'xl'

interface TemplateDrawingProps {
  template?: IMlswTemplate
  /** Escala desejada; vira teto quando o armário tem módulos demais */
  size?: DrawingSize
  /** Largura em que o desenho precisa caber, em px */
  available?: number
}

const TemplateDrawing = ({ template }: TemplateDrawingProps) => {
  const modules = useMemo(() => modulesToBoxes(template), [template])

  const startKeys = useMemo(
    () =>
      modules.reduce<{ keys: number[]; next: number }>(
        ({ keys, next }, module) => ({
          keys: [...keys, next],
          next: next + countBoxes(module)
        }),
        { keys: [], next: 1 }
      ).keys,
    [modules]
  )

  if (!modules.length) return null

  return (
    <div className="flex max-w-full items-end overflow-x-auto pb-1">
      {modules.map((module, index) => (
        <BuilderLocker
          key={index}
          data={module}
          size={'md'}
          startKey={startKeys[index]}
        />
      ))}
    </div>
  )
}

export { TemplateDrawing }
