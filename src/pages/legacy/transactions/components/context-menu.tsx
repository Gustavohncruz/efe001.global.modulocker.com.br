import { useMemo, useState, type FC } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconInfoCircle } from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import type { MenuItem } from '@/components/common/table/row-options'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import type { ITransactionMenuAccess } from '@/pages/condominiums/helpers'
import type { ILegacyTransactionsResponse } from '../../types'
import {
  availableLegacyActions,
  type LegacyTransactionAction
} from '../helpers'
import { LegacyTransactionActionDialogs } from './action-dialogs'

interface LegacyTransactionsContextMenuProps {
  data: ILegacyTransactionsResponse
  access: ITransactionMenuAccess
  refetch?: () => void
}

const LegacyTransactionsContextMenu: FC<LegacyTransactionsContextMenuProps> = ({
  data,
  access,
  refetch
}) => {
  const navigate = useNavigate()
  const origin = useCurrentPathWithFilters()

  const [confirmAction, setConfirmAction] =
    useState<LegacyTransactionAction | null>(null)

  const items = useMemo<MenuItem[]>(
    () => [
      ...(access.showDetails
        ? [
            {
              Icon: <IconInfoCircle size={14} />,
              label: 'Detalhes',
              fn: () => navigate(`${data.id}`, { state: { from: origin } })
            }
          ]
        : []),
      ...availableLegacyActions(data.actions, access.actions).map(
        ({ action, label, Icon }) => ({
          Icon: <Icon size={14} />,
          label,
          fn: () => setConfirmAction(action)
        })
      )
    ],
    [data.id, data.actions, access, navigate, origin]
  )

  if (!items.length) return null

  return (
    <>
      <RowOptions items={items} />

      <LegacyTransactionActionDialogs
        data={data}
        action={confirmAction}
        onClose={() => setConfirmAction(null)}
        onDone={refetch}
      />
    </>
  )
}

export { LegacyTransactionsContextMenu }
