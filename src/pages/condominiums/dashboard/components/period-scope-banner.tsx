import type { FC } from 'react'
import { IconCalendar } from '@tabler/icons-react'
import { InfoBanner } from '@/components/common'
import { useTheme } from '@/theme'
import { periodLabel } from '../helpers'

interface PeriodScopeBannerProps {
  period: string
  condoName: string
}

/** Banner que resume o escopo atual: período e condomínio selecionados. */
const PeriodScopeBanner: FC<PeriodScopeBannerProps> = ({
  period,
  condoName
}) => {
  const { theme } = useTheme()

  return (
    <InfoBanner
      variant="warning"
      Icon={
        <IconCalendar
          size={16}
          className="shrink-0"
          style={{ color: theme.text.warning }}
        />
      }
    >
      <span>
        <strong>Período:</strong> {periodLabel(period)}
        <span className="mx-2" style={{ color: theme.text.opacity }}>
          ›
        </span>
        <strong>Condomínio:</strong> {condoName}
      </span>
    </InfoBanner>
  )
}

export { PeriodScopeBanner }
