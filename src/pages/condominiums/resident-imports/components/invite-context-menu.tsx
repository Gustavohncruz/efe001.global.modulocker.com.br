import type { FC } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconEye, IconRefresh } from '@tabler/icons-react'
import { RowOptions, type MenuItem } from '@/components/common'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import type { IImportInvite } from '../../types'
import { ENROLLS_BASE_PATH } from '../constants'
import { inviteExpired } from '../helpers/invite-expiry'

interface InviteContextMenuProps {
  data: IImportInvite
  condominiumId: string
  onRenew?: (invite: IImportInvite) => void
}

const InviteContextMenu: FC<InviteContextMenuProps> = ({
  data,
  condominiumId,
  onRenew
}) => {
  const navigate = useNavigate()
  const origin = useCurrentPathWithFilters()

  const renewable = Boolean(onRenew) && inviteExpired(data)

  const items: MenuItem[] = [
    {
      Icon: <IconEye size={14} />,
      label: 'Ver o convite',
      fn: () =>
        navigate(`${ENROLLS_BASE_PATH}/${condominiumId}/detail/${data.id}`, {
          state: { from: origin }
        })
    },
    ...(renewable
      ? [
          {
            Icon: <IconRefresh size={14} />,
            label: 'Renovar acesso',
            fn: () => onRenew?.(data)
          }
        ]
      : [])
  ]

  return <RowOptions items={items} />
}

export { InviteContextMenu }
