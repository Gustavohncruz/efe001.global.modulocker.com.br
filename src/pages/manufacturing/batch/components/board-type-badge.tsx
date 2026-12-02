import type { FC } from 'react'
import { StatusBadge } from '@/components/common'
import { boardTypeLabel } from '../../types'

interface BoardTypeBadgeProps {
  boardType?: string | null
}

const BoardTypeBadge: FC<BoardTypeBadgeProps> = ({ boardType }) => (
  <StatusBadge dot tone={boardType ? 'primary' : 'default'}>
    {boardTypeLabel(boardType)}
  </StatusBadge>
)

export { BoardTypeBadge }
