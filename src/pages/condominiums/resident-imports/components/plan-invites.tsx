import { useMemo, useState, type FC } from 'react'
import { IconMailForward } from '@tabler/icons-react'
import { CardList, FilterButton, SectionTitle } from '@/components/common'
import { InputSearch } from '@/components/form'
import { useTheme } from '@/theme'
import { IMPORT_INVITE_STATE, type IImportInvite } from '../../types'
import { inviteExpired, invitePending } from '../helpers/invite-expiry'
import { InviteCard } from './invite-card'

type InviteFilter = 'all' | 'sent' | 'acked' | 'waiting' | 'closed'

const PILLS: { value: InviteFilter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'sent', label: 'Enviados' },
  { value: 'waiting', label: 'Aguardando' },
  { value: 'acked', label: 'Aceitos' },
  { value: 'closed', label: 'Recusados ou vencidos' }
]

const matchesInviteFilter = (invite: IImportInvite, filter: InviteFilter) => {
  switch (filter) {
    case 'sent':
      return Boolean(invite.notifiedAt)
    case 'acked':
      return invite.state === IMPORT_INVITE_STATE.Acked
    case 'waiting':
      return invitePending(invite)
    case 'closed':
      return (
        invite.state === IMPORT_INVITE_STATE.NotAcked || inviteExpired(invite)
      )
    default:
      return true
  }
}

/**
 * @param term texto digitado; o telefone casa só pelos dígitos
 */
const matchesInviteSearch = (invite: IImportInvite, term: string) => {
  const text = term.trim().toLowerCase()
  if (!text) return true

  const digits = text.replace(/\D/g, '')

  return (
    invite.residents.some((resident) =>
      resident.name.toLowerCase().includes(text)
    ) ||
    (digits !== '' && invite.phone.replace(/\D/g, '').includes(digits))
  )
}

interface PlanInvitesProps {
  invites: IImportInvite[]
  kindNames: string[]
  condominiumId: string
  onRenew?: (invite: IImportInvite) => void
}

const PlanInvites: FC<PlanInvitesProps> = ({
  invites,
  kindNames,
  condominiumId,
  onRenew
}) => {
  const { theme } = useTheme()

  const [filter, setFilter] = useState<InviteFilter>('all')
  const [search, setSearch] = useState('')

  const visibleInvites = useMemo(
    () =>
      invites.filter(
        (invite) =>
          matchesInviteFilter(invite, filter) &&
          matchesInviteSearch(invite, search)
      ),
    [invites, filter, search]
  )

  const countOf = (value: InviteFilter) =>
    invites.filter((invite) => matchesInviteFilter(invite, value)).length

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <SectionTitle
          title={`Convites (${invites.length})`}
          icon={<IconMailForward size={20} />}
        />
        <span className="text-sm" style={{ color: theme.text.opacity }}>
          Cada telefone recebeu um convite por WhatsApp, e as pessoas só entram
          no condomínio quando o convite é aceito.
        </span>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 md:flex-wrap md:overflow-visible">
          {PILLS.map(({ value, label }) => (
            <span key={value} className="shrink-0">
              <FilterButton
                tone="tinted"
                size="md"
                active={filter === value}
                dotColor={
                  value === 'closed' && countOf(value)
                    ? theme.text.warning
                    : undefined
                }
                onClick={() => setFilter(value)}
              >
                {`${label} ${countOf(value)}`}
              </FilterButton>
            </span>
          ))}
        </div>

        <InputSearch
          className="md:max-w-xs"
          placeholder="Buscar por nome ou telefone"
          aria-label="Buscar por nome ou telefone"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <CardList<IImportInvite>
        data={visibleInvites}
        columns={3}
        renderCard={(invite) => (
          <InviteCard
            invite={invite}
            kindNames={kindNames}
            condominiumId={condominiumId}
            onRenew={onRenew}
          />
        )}
      />
    </section>
  )
}

export { PlanInvites }
