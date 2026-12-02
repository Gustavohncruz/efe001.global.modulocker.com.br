import type { ReactNode } from 'react'
import { IconDotsVertical } from '@tabler/icons-react'
import { IconMenuButton } from '@/components/common'

interface MenuItem {
  Icon: ReactNode
  label: string
  fn: () => void
}

interface RowOptionsProps {
  items: MenuItem[]
}

const RowOptions = ({ items }: RowOptionsProps) => (
  <IconMenuButton
    items={items}
    icon={<IconDotsVertical size={16} />}
    closeOnScroll
  />
)

export { RowOptions }
export type { MenuItem }
