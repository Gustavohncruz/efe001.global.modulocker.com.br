import type { FC } from 'react'
import { StatusBadge } from '@/components/common'
import type { ProblemType } from '@/pages/integrators/types'
import { PROBLEM_LABELS } from '../helpers'

interface ProblemPillsProps {
  types?: ProblemType[]
}

/** Estado de uma notificação: sem tipo de problema, está ok. */
const ProblemPills: FC<ProblemPillsProps> = ({ types }) => {
  if (!types?.length) return <StatusBadge tone="success">ok</StatusBadge>

  return (
    <div className="flex flex-row flex-wrap gap-1">
      {types.map((type) => (
        <StatusBadge key={type} tone={PROBLEM_LABELS[type]?.tone ?? 'warning'}>
          {PROBLEM_LABELS[type]?.label ?? type}
        </StatusBadge>
      ))}
    </div>
  )
}

export { ProblemPills }
