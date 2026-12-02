import type { FC } from 'react'
import {
  IconCalendarMonth,
  IconDeviceMobile,
  IconMessageCheck,
  IconSend
} from '@tabler/icons-react'
import {
  EntityCard,
  EntityCardDivider,
  EntityCardRow,
  InfoBanner,
  StatusBadge
} from '@/components/common'
import { useTheme } from '@/theme'
import { fixNameCase, formatPhone } from '@/utils'
import { IMPORT_INVITE_STATE, type IImportInvite } from '../../types'
import { formatDateTime, inviteStateOf } from '../../helpers'
import {
  expiryColor,
  expiryShown,
  inviteExpired,
  sentLabel
} from '../helpers/invite-expiry'
import { InviteContextMenu } from './invite-context-menu'
import { InvitePrimaryAction } from './invite-primary-action'

interface InviteCardProps {
  invite: IImportInvite
  kindNames: string[]
  condominiumId: string
  onRenew?: (invite: IImportInvite) => void
}

/**
 * @returns a unidade no formato "Bloco A · Apto 101", na ordem dos níveis do condomínio
 */
const unitOf = (kindValues: string[], kindNames: string[]) =>
  kindValues
    .map((value, level) => `${kindNames[level] ?? ''} ${value}`.trim())
    .join(' · ')

const InviteCard: FC<InviteCardProps> = ({
  invite,
  kindNames,
  condominiumId,
  onRenew
}) => {
  const { theme } = useTheme()
  const [first, ...others] = invite.residents
  const state = inviteStateOf(
    inviteExpired(invite) ? IMPORT_INVITE_STATE.Expired : invite.state
  )

  return (
    <EntityCard
      title={fixNameCase(first?.name ?? '-')}
      subtitle={first ? unitOf(first.kindValues, kindNames) : undefined}
      headerAction={
        <StatusBadge tone={state.tone} dot>
          {state.label}
        </StatusBadge>
      }
      footer={
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <InvitePrimaryAction invite={invite} onRenew={onRenew} />
          </div>
          <InviteContextMenu
            data={invite}
            condominiumId={condominiumId}
            onRenew={onRenew}
          />
        </div>
      }
    >
      <EntityCardRow
        icon={<IconDeviceMobile size={18} />}
        label="Telefone"
        value={formatPhone(invite.phone) || '-'}
      />
      <EntityCardRow
        icon={<IconSend size={18} />}
        label="Enviado"
        value={sentLabel(invite)}
      />
      {invite.ackedAt && (
        <EntityCardRow
          icon={<IconMessageCheck size={18} />}
          label="Respondido"
          value={formatDateTime(invite.ackedAt)}
        />
      )}
      {expiryShown(invite) && (
        <EntityCardRow
          icon={<IconCalendarMonth size={18} />}
          label="Vence"
          value={
            <span style={{ color: expiryColor(invite, theme) }}>
              {formatDateTime(invite.expiresAt)}
            </span>
          }
        />
      )}

      {others.length > 0 && (
        <>
          <EntityCardDivider />
          <div className="flex flex-col gap-2 text-sm">
            {others.map((resident, index) => (
              <span key={`${resident.name}-${index}`} className="flex flex-col">
                <span className="font-semibold">
                  {fixNameCase(resident.name)}
                </span>
                <span className="text-xs" style={{ color: theme.text.opacity }}>
                  {unitOf(resident.kindValues, kindNames)}
                </span>
              </span>
            ))}
          </div>
        </>
      )}

      {invite.errorMessage && (
        <div className="mt-3">
          <InfoBanner variant="error" appearance="soft">
            {invite.errorMessage}
          </InfoBanner>
        </div>
      )}
    </EntityCard>
  )
}

export { InviteCard }
