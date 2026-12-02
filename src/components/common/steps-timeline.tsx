import type { ComponentType, FC, ReactNode } from 'react'
import { IconCircleFilled } from '@tabler/icons-react'
import { useTheme } from '@/theme'

type TimelineIcon = ComponentType<{ size?: number; color?: string }>

interface ITimelineStep {
  step: ReactNode
  description?: ReactNode
  /** Data/hora da etapa, já formatada; sai à direita do título. */
  datetime?: string
  /** Use quando só este ponto tem ícone próprio (etapa que falhou, etapa final). */
  Icon?: TimelineIcon
  /** Cor do marcador e do trecho de linha que sai dele; padrão é a cor de destaque do tema. */
  color?: string
}

interface StepsTimelineProps {
  steps: ITimelineStep[]
  /** Ícone no lugar do bullet, para todos os pontos. */
  Icon?: TimelineIcon
  /** `plain` desenha o ícone solto, do tamanho do bullet — para timelines em coluna estreita. */
  iconVariant?: 'ring' | 'plain'
}

const StepsTimeline: FC<StepsTimelineProps> = ({
  steps,
  Icon,
  iconVariant = 'ring'
}) => {
  const { theme } = useTheme()

  return (
    <ol className="flex flex-col">
      {steps.map((item, index) => {
        const isLast = index === steps.length - 1
        const color = item.color ?? theme.decoration.main
        const StepIcon = item.Icon ?? Icon

        return (
          <li key={index} className="flex gap-3">
            <div className="flex flex-none flex-col items-center">
              {StepIcon ? (
                iconVariant === 'plain' ? (
                  <StepIcon size={16} color={color} />
                ) : (
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-full border"
                    style={{ borderColor: color, color }}
                  >
                    <StepIcon size={14} />
                  </span>
                )
              ) : (
                <IconCircleFilled size={16} color={color} />
              )}
              {!isLast && (
                <span
                  className="my-1 w-0.5 flex-1"
                  style={{ backgroundColor: color }}
                />
              )}
            </div>

            <div
              className={`flex flex-1 flex-col gap-0.5 ${isLast ? '' : 'pb-4'}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  className="text-sm font-medium"
                  style={{ color: theme.text.primary }}
                >
                  {item.step}
                </div>
                {item.datetime && (
                  <span
                    className="text-xs"
                    style={{ color: theme.text.opacity }}
                  >
                    {item.datetime}
                  </span>
                )}
              </div>
              {item.description && (
                <div className="text-xs" style={{ color: theme.text.opacity }}>
                  {item.description}
                </div>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export { StepsTimeline }
export type { ITimelineStep }
