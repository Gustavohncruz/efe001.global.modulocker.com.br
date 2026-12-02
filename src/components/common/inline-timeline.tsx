import { Fragment, type FC, type ReactNode } from 'react'
import { IconCircleFilled } from '@tabler/icons-react'
import { twMerge } from 'tailwind-merge'
import { useTheme } from '@/theme'
import type { StatTone } from './stat-card'

interface IInlineTimelineItem {
  label: ReactNode
  value?: ReactNode
  icon?: ReactNode
  tone?: StatTone
  active?: boolean
}

interface InlineTimelineProps {
  items: IInlineTimelineItem[]
  className?: string
}

const InlineTimeline: FC<InlineTimelineProps> = ({ items, className }) => {
  const { theme } = useTheme()

  const toneColor: Record<StatTone, string> = {
    default: theme.text.primary,
    primary: theme.decoration.main,
    success: theme.text.success ?? theme.decoration.main,
    warning: theme.text.warning ?? theme.decoration.main,
    error: theme.text.error ?? theme.decoration.main
  }

  return (
    <ol
      className={twMerge(
        'flex flex-wrap items-center gap-x-2 gap-y-2 text-xs',
        className
      )}
    >
      {items.map((item, index) => {
        const active = item.active ?? true
        const color = active
          ? toneColor[item.tone ?? 'primary']
          : theme.text.opacity

        return (
          <Fragment key={index}>
            {index > 0 && (
              <li
                aria-hidden
                className="h-px w-4 md:w-6"
                style={{ backgroundColor: theme.border.secondary }}
              />
            )}
            <li className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="flex flex-none items-center" style={{ color }}>
                {item.icon ?? <IconCircleFilled size={8} />}
              </span>
              <span style={{ color: theme.text.opacity }}>{item.label}</span>
              {item.value !== undefined && (
                <span
                  className="font-semibold"
                  style={{
                    color: active ? theme.text.primary : theme.text.opacity
                  }}
                >
                  {item.value}
                </span>
              )}
            </li>
          </Fragment>
        )
      })}
    </ol>
  )
}

export { InlineTimeline }
export type { IInlineTimelineItem }
