import { Fragment, type ReactNode } from 'react'
import { IconCheck } from '@tabler/icons-react'
import { useTheme } from '@/theme'

type StepStatus = 'success' | 'error' | undefined

interface StepItem {
  title: string
  status?: StepStatus
  content: ReactNode
}

interface StepTabsProps {
  steps: StepItem[]
  activeStep: number
}

const StepTabs = ({ steps, activeStep }: StepTabsProps) => {
  const { theme } = useTheme()
  return (
    <>
      <div
        className="flex items-stretch border-b mb-6 overflow-x-auto"
        style={{ borderColor: theme.border.secondary }}
      >
        {steps.map((step, index) => {
          const isActive = index === activeStep
          const isCompleted = step.status === 'success'

          return (
            <Fragment key={index}>
              {index > 0 && (
                <div
                  className="self-center h-px w-6 shrink-0"
                  style={{ backgroundColor: theme.border.secondary }}
                />
              )}
              <div
                className={`flex items-center gap-2 px-4 py-3 border-b-2 whitespace-nowrap`}
                style={{
                  borderBottomColor: isActive ? '#FF6500' : 'transparent'
                }}
              >
                <span
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                  style={{
                    backgroundColor: isCompleted
                      ? '#dcfce7'
                      : isActive
                        ? '#FF6500'
                        : theme.border.secondary,
                    color: isCompleted
                      ? '#16a34a'
                      : isActive
                        ? '#ffffff'
                        : theme.text.opacity
                  }}
                >
                  {isCompleted ? <IconCheck size={13} /> : index + 1}
                </span>
                <span
                  className="text-sm font-medium"
                  style={{
                    color: isActive ? '#FF6500' : theme.text.secondary
                  }}
                >
                  {step.title}
                </span>
              </div>
            </Fragment>
          )
        })}
      </div>

      {steps[activeStep]?.content}
    </>
  )
}

export { StepTabs }
export type { StepItem, StepStatus }
