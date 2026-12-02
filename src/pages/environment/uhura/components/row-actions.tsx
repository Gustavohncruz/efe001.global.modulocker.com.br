import type { FC } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconChevronRight, IconTrash } from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import type { RowAction } from '../helpers'

/** As ações de uma linha do painel; cada uma abre o painel ou a confirmação dela. */
const UhuraRowActions: FC<{ actions: RowAction[] }> = ({ actions }) => {
  const navigate = useNavigate()

  return (
    <RowOptions
      items={actions.map((action) => ({
        Icon: action.destructive ? (
          <IconTrash size={16} />
        ) : (
          <IconChevronRight size={16} />
        ),
        label: action.label,
        fn: () => navigate(action.href)
      }))}
    />
  )
}

export { UhuraRowActions }
