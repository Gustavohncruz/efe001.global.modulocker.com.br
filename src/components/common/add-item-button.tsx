import type { FC } from 'react'
import { Button } from '../form'
import { useLoginStore } from '@/store'
import type { AccountType } from '@/types/common'

interface AddItemButtonProps {
  label?: string
  onClick: () => void
  permission?: AccountType[]
}

const AddItemButton: FC<AddItemButtonProps> = ({
  label = '+ Incluir',
  onClick,
  permission,
}) => {
  const { currentAccount } = useLoginStore()

  if (permission && !permission.includes(currentAccount?.type as AccountType)) {
    return null
  }

  return <Button label={label} onClick={onClick} />
}

export { AddItemButton }
