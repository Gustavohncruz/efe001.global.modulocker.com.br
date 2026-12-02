import type { FC, ReactNode } from 'react'
import { IconPencil, IconTrash } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { RESIDENT_REGISTER_TEXTS as T } from '../constants/texts'
import {
  alpha,
  deliveryLabel,
  unitSummary,
  useRegisterInfo,
  type Resident
} from '../helpers'

/** Etiqueta pequena usada nos cartões de destinatário. */
const Tag: FC<{ children: ReactNode; color: string }> = ({
  children,
  color
}) => (
  <span
    className="whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-bold"
    style={{ color, backgroundColor: alpha(color, 0.16) }}
  >
    {children}
  </span>
)

interface RecipientCardProps {
  resident: Resident
  selected?: boolean
  onEdit: () => void
  onDelete: () => void
}

/** Cartão de um destinatário na listagem. */
const RecipientCard: FC<RecipientCardProps> = ({
  resident,
  selected = false,
  onEdit,
  onDelete
}) => {
  const { theme } = useTheme()
  const { unitFields } = useRegisterInfo()

  return (
    <div
      onClick={onEdit}
      className="cursor-pointer rounded-2xl border-[1.5px] p-4 transition-all"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: selected ? theme.decoration.main : theme.border.secondary
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 text-left">
          <p
            className="wrap-break-word text-base font-semibold"
            style={{ color: theme.text.primary }}
          >
            {resident.name || T.recipientCard.fallbackName}
          </p>
          <p className="mt-0.5 text-[13px]" style={{ color: theme.text.opacity }}>
            {unitSummary(resident, unitFields) || T.recipientCard.fallbackUnit}
          </p>
        </div>
        <div className="flex shrink-0 gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onEdit()
            }}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg border-none bg-transparent"
            style={{ color: theme.text.primary }}
          >
            <IconPencil size={18} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onDelete()
            }}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg border-none bg-transparent"
            style={{ color: theme.text.error ?? '#FB2C36' }}
          >
            <IconTrash size={18} />
          </button>
        </div>
      </div>

      {(resident.pcd || resident.ifood) && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {resident.pcd && (
            <>
              <Tag color={theme.decoration.main}>{T.recipientCard.pcdTag}</Tag>
              <Tag color={theme.text.warning ?? '#FFC107'}>
                {deliveryLabel(resident.accessibleDelivery)}
              </Tag>
            </>
          )}
          {resident.ifood && (
            <Tag color={theme.text.error ?? '#FB2C36'}>
              {T.recipientCard.ifoodTag}
            </Tag>
          )}
        </div>
      )}
    </div>
  )
}

export { RecipientCard }
