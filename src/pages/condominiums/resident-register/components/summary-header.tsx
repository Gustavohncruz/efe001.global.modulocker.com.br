import type { FC, ReactNode } from 'react'
import { IconBrandWhatsapp, IconBuildingCommunity } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { formatPhone } from '@/utils'
import { RESIDENT_REGISTER_TEXTS as T } from '../constants/texts'
import { alpha, useRegisterInfo } from '../helpers'

interface InfoRowProps {
  icon: ReactNode
  iconColor: string
  label: string
  title: string
  subtitle?: string
}

/** Linha do cabeçalho: ícone em badge + rótulo/valor. */
const InfoRow: FC<InfoRowProps> = ({
  icon,
  iconColor,
  label,
  title,
  subtitle
}) => {
  const { theme } = useTheme()

  return (
    <div className="flex items-center gap-3">
      <span
        className="grid h-11 w-11 shrink-0 place-items-center rounded-xl"
        style={{ color: iconColor, backgroundColor: alpha(iconColor, 0.12) }}
      >
        {icon}
      </span>
      <div className="min-w-0 text-left">
        <p
          className="text-[11px] font-medium uppercase tracking-wide"
          style={{ color: theme.text.opacity }}
        >
          {label}
        </p>
        <p
          className="wrap-break-word text-base font-semibold"
          style={{ color: theme.text.primary }}
        >
          {title}
        </p>
        {subtitle && (
          <p className="mt-0.5 text-[13px]" style={{ color: theme.text.opacity }}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  )
}

interface SummaryHeaderProps {
  /** Telefone informado pelo usuário quando a conta é do tipo WppAccount. */
  addedPhone?: string
}

/** Cabeçalho com WhatsApp + Condomínio. */
const SummaryHeader: FC<SummaryHeaderProps> = ({ addedPhone }) => {
  const { theme } = useTheme()
  const { phone, condoName, condoAddress } = useRegisterInfo()

  return (
    <div
      className="rounded-2xl border p-4"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      <div className="flex flex-col gap-4">
        <InfoRow
          icon={<IconBrandWhatsapp size={22} />}
          iconColor={theme.text.success ?? '#27CE88'}
          label={T.summaryHeader.whatsappLabel}
          title={phone}
          subtitle={addedPhone ? formatPhone(addedPhone) : undefined}
        />
        <hr style={{ borderColor: theme.border.secondary }} />
        <InfoRow
          icon={<IconBuildingCommunity size={22} />}
          iconColor={theme.decoration.main}
          label={T.summaryHeader.condominiumLabel}
          title={condoName}
          subtitle={condoAddress}
        />
      </div>
    </div>
  )
}

export { SummaryHeader }
