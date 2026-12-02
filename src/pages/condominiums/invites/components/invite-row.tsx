import dayjs from 'dayjs'
import { TdItem } from '@/components/common'
import { fixNameCase, formatPhone } from '@/utils'
import type { IInviteResponse } from '../../types'

interface InviteRowProps {
  invite: IInviteResponse
  snapshot?: boolean
}

const InviteRow = ({ invite, snapshot }: InviteRowProps) => {
  /**
   * @param mobile classes do layout de celular
   * @param responsive classes com `md:`, descartadas no snapshot
   */
  const span = (mobile: string, responsive: string) =>
    snapshot ? mobile : `${mobile} ${responsive}`

  return (
    <div className="grid grid-cols-12 gap-2 items-center">
      <TdItem
        attribute="Telefone"
        value={formatPhone(invite.phone) || '-'}
        colProps={span('col-span-6', 'md:col-span-2')}
      />
      <TdItem
        attribute="Nome"
        value={fixNameCase(invite.name) || '-'}
        colProps={span('col-span-6', 'md:col-span-3')}
      />
      <TdItem
        attribute="Data do Convite"
        value={dayjs(invite.createdAt).format('DD/MM/YYYY HH:mm')}
        colProps={span('col-span-6', 'md:col-span-3')}
      />
      <TdItem
        attribute="Data de Expiração"
        value={dayjs(invite.expiresAt).format('DD/MM/YYYY HH:mm')}
        colProps={span('col-span-6', 'md:col-span-3')}
      />
      <TdItem
        attribute="Status"
        value={invite.activeted ? 'Utilizado' : 'Pendente'}
        colProps={span('col-span-6', 'md:col-span-1')}
      />
    </div>
  )
}

export { InviteRow }
