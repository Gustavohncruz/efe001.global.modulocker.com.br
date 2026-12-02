import type { FC } from 'react'
import { IconBellOff } from '@tabler/icons-react'
import { Tooltip } from '@/components/common'
import { useTheme } from '@/theme'

interface NotifyFailureWarningProps {
  /** quantos destinatários a encomenda tem; com mais de um, nenhum confirmou */
  recipients: number
}

const NotifyFailureWarning: FC<NotifyFailureWarningProps> = ({
  recipients
}) => {
  const { theme } = useTheme()
  const text =
    recipients > 1
      ? 'Falhou ao notificar todos os moradores'
      : 'Falhou ao notificar o morador'

  return (
    <Tooltip text={text}>
      <span
        aria-label={text}
        className="flex items-center"
        style={{ color: theme.text.error }}
      >
        <IconBellOff size={14} />
      </span>
    </Tooltip>
  )
}

export { NotifyFailureWarning }
