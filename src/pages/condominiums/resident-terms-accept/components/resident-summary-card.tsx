import type { FC } from 'react'
import {
  IconAccessible,
  IconBoxSeam,
  IconHome,
  IconToolsKitchen2,
  IconUser
} from '@tabler/icons-react'
import { Chip } from '@/components/common'
import { useTheme } from '@/theme'
import { fixNameCase } from '@/utils'
import type { IPreEnrollResidentDetail } from '../../types'
import { RESIDENT_TERMS_ACCEPT_TEXTS as T } from '../constants/texts'

interface ResidentSummaryCardProps {
  resident: IPreEnrollResidentDetail
  unitKinds?: string[]
}

/**
 * @param unitKinds nomes dos níveis do condomínio, na mesma ordem de
 * `resident.kindValues` — sem eles a unidade sai só com os valores
 */
const ResidentSummaryCard: FC<ResidentSummaryCardProps> = ({
  resident,
  unitKinds = []
}) => {
  const { theme } = useTheme()

  const unit = resident.kindValues
    .map((value, index) => `${unitKinds[index] ?? ''} ${value}`.trim())
    .filter(Boolean)
    .join(' · ')
    .toUpperCase()

  const attributes = [
    {
      key: 'handi',
      present: resident.isHandi,
      icon: <IconAccessible size={14} />,
      label: T.people.handi
    },
    {
      key: 'onlyAccessible',
      present: resident.receiveOnlyOnAccessible,
      icon: <IconBoxSeam size={14} />,
      label: T.people.onlyAccessible
    },
    {
      key: 'ifood',
      present: resident.receiveIfood,
      icon: <IconToolsKitchen2 size={14} />,
      label: T.people.ifood
    }
  ].filter((attribute) => attribute.present)

  return (
    <div
      className="flex flex-col gap-2 rounded-xl border p-4"
      style={{
        backgroundColor: theme.background.primary,
        borderColor: theme.border.secondary
      }}
    >
      <div className="flex items-center gap-2">
        <IconUser size={18} style={{ color: theme.decoration.main }} />
        <span
          className="text-base font-semibold"
          style={{ color: theme.text.primary }}
        >
          {fixNameCase(resident.name)}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <IconHome size={16} style={{ color: theme.text.opacity }} />
        <span className="text-sm" style={{ color: theme.text.primary }}>
          {unit || '-'}
        </span>
      </div>

      {attributes.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {attributes.map((attribute) => (
            <Chip key={attribute.key} icon={attribute.icon} active={false}>
              {attribute.label}
            </Chip>
          ))}
        </div>
      )}
    </div>
  )
}

export { ResidentSummaryCard }
