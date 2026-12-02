import type { FC } from 'react'
import dayjs from 'dayjs'
import { IconAlertTriangle, IconPlayerPlay } from '@tabler/icons-react'
import { InfoBanner } from '@/components/common'
import { Button } from '@/components/form'
import { useTheme } from '@/theme'

interface DoorFailureBannerProps {
  failureAt?: string
  tag?: number
  onShowVideo?: () => void
}

const DoorFailureBanner: FC<DoorFailureBannerProps> = ({
  failureAt,
  tag,
  onShowVideo
}) => {
  const { theme } = useTheme()
  const when = failureAt ? ` em ${dayjs(failureAt).format('DD/MM HH:mm')}` : ''

  return (
    <InfoBanner
      variant="error"
      Icon={
        <IconAlertTriangle
          size={18}
          className="shrink-0"
          style={{ color: theme.text.error }}
        />
      }
    >
      <span className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex flex-col">
          <span style={{ color: theme.text.error }}>
            Falha ao abrir a porta
          </span>
          <span className="font-normal">
            Erro na porta durante a retirada{when}. A encomenda continua no box{' '}
            {tag ?? '-'}, aguardando retirada.
          </span>
        </span>
        {onShowVideo && (
          <Button
            label="Ver vídeo da retirada"
            icon={<IconPlayerPlay size={16} />}
            variant="outline"
            size="sm"
            onClick={onShowVideo}
          />
        )}
      </span>
    </InfoBanner>
  )
}

export { DoorFailureBanner }
