import type { FC } from 'react'
import {
  IconArrowBackUp,
  IconBrandWhatsapp,
  IconPencil,
  IconTrash
} from '@tabler/icons-react'
import { IconButton, Tooltip } from '@/components/common'
import { useTheme } from '@/theme'
import {
  PLAN_ROW_DECISION,
  type IPlanRow,
  type PlanRowDecision
} from '../../types'
import { needsWhatsappConfirm, rowGoesIn } from '../helpers/plan-rows'

interface PlanRowActionsProps {
  row: IPlanRow
  onEdit: (row: IPlanRow) => void
  onDecide: (row: IPlanRow, decision: PlanRowDecision) => void
  onConfirmWhatsapp?: (row: IPlanRow) => void
}

const PlanRowActions: FC<PlanRowActionsProps> = ({
  row,
  onEdit,
  onDecide,
  onConfirmWhatsapp
}) => {
  const { theme } = useTheme()
  const goesIn = rowGoesIn(row)

  return (
    <div className="flex flex-nowrap items-center justify-end gap-2">
      {onConfirmWhatsapp && needsWhatsappConfirm(row) && (
        <Tooltip text="Confirmar WhatsApp" direction="top">
          <IconButton
            aria-label="Confirmar WhatsApp"
            onClick={() => onConfirmWhatsapp(row)}
          >
            <IconBrandWhatsapp size={18} color={theme.text.secondary} />
          </IconButton>
        </Tooltip>
      )}
      <Tooltip text="Corrigir" direction="top">
        <IconButton aria-label="Corrigir" onClick={() => onEdit(row)}>
          <IconPencil size={18} color={theme.text.secondary} />
        </IconButton>
      </Tooltip>
      {goesIn ? (
        <Tooltip text="Deixar de fora" direction="top">
          <IconButton
            aria-label="Deixar de fora"
            onClick={() => onDecide(row, PLAN_ROW_DECISION.Drop)}
          >
            <IconTrash size={18} color={theme.text.secondary} />
          </IconButton>
        </Tooltip>
      ) : (
        <Tooltip text="Trazer de volta" direction="top">
          <IconButton
            aria-label="Trazer de volta"
            onClick={() => onDecide(row, PLAN_ROW_DECISION.Keep)}
          >
            <IconArrowBackUp size={18} color={theme.text.secondary} />
          </IconButton>
        </Tooltip>
      )}
    </div>
  )
}

export { PlanRowActions }
