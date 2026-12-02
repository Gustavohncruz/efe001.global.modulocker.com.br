import { type FC } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconEdit } from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import { useOperationsWizardStore } from '../store'
import type { OperationSettingResponse } from '../types'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface OperationsContextMenuProps {
  data: OperationSettingResponse
  refetch?: () => void
}

const OperationsContextMenu: FC<OperationsContextMenuProps> = ({ data }) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const { data: storeData } = useOperationsWizardStore()

  const handleEdit = () => {
    storeData.setResponseData('set', data)
    navigate(`${data.id}`, { state: { from: origin } })
  }

  const items = [
    {
      Icon: <IconEdit size={14} />,
      label: 'Editar',
      fn: handleEdit
    }
  ]

  return <RowOptions items={items} />
}

export { OperationsContextMenu }
