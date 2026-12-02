import type { FC } from 'react'
import { IconListDetails } from '@tabler/icons-react'
import { InfoBanner } from '@/components/common'
import { Button } from '@/components/form'
import {
  RESIDENT_IMPORT_PLAN_STATUS,
  type IImportInvite,
  type IResidentImportPlan
} from '../../types'
import { formatDate } from '../../helpers'
import { PlanInvites } from './plan-invites'

interface PlanOutcomeProps {
  plan: IResidentImportPlan
  kindNames: string[]
  condominiumId: string
  onOpenBatch: () => void
  onRenew: (invite: IImportInvite) => void
}

const PlanOutcome: FC<PlanOutcomeProps> = ({
  plan,
  kindNames,
  condominiumId,
  onOpenBatch,
  onRenew
}) => {
  const canceled = plan.status === RESIDENT_IMPORT_PLAN_STATUS.Canceled
  const expiresAt = formatDate(plan.file?.expiresAt)
  const invites = plan.invites ?? []
  const showInvites = !plan.residentImportId || invites.length > 0

  return (
    <>
      {plan.residentImportId && (
        <InfoBanner
          aside={
            <Button
              label="Ver lote da importação"
              variant="outline"
              icon={<IconListDetails size={16} />}
              onClick={onOpenBatch}
            />
          }
        >
          {invites.length
            ? 'As pessoas novas desta planilha foram cadastradas num lote. As que falharam e foram reprocessadas com o condomínio em modo convite receberam convite.'
            : 'As pessoas novas desta planilha foram cadastradas direto, num lote.'}
        </InfoBanner>
      )}

      {plan.file?.expiresAt && (
        <InfoBanner variant={plan.file.available ? 'info' : 'warning'}>
          {plan.file.available
            ? `A planilha fica disponível para download até ${expiresAt}, quando é destruída.`
            : `A planilha foi destruída em ${expiresAt}.`}
        </InfoBanner>
      )}

      {showInvites && (
        <PlanInvites
          invites={invites}
          kindNames={kindNames}
          condominiumId={condominiumId}
          onRenew={canceled ? undefined : onRenew}
        />
      )}
    </>
  )
}

export { PlanOutcome }
