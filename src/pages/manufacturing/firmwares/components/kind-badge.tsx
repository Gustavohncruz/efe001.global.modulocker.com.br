import type { FC } from 'react'
import { IconBrandAndroid, IconCpu, IconTool } from '@tabler/icons-react'
import { StatusBadge } from '@/components/common'
import type { StatTone } from '@/components/common'
import { ArtifactKind, artifactKindLabel } from '../../types'

interface KindBadgeProps {
  kind?: string | null
}

// APK (app do tablet) x Firmware (placa embarcada) x Ferramenta (pacote de
// host): tom e ícone distintos para leitura rápida na listagem/detalhe do
// repositório unificado de artefatos.
const KindBadge: FC<KindBadgeProps> = ({ kind }) => {
  const isApk = kind === ArtifactKind.APK
  const isTool = kind === ArtifactKind.TOOL
  const tone: StatTone = isApk ? 'success' : isTool ? 'warning' : 'primary'
  const icon = isApk ? (
    <IconBrandAndroid size={12} />
  ) : isTool ? (
    <IconTool size={12} />
  ) : (
    <IconCpu size={12} />
  )

  return (
    <StatusBadge tone={tone} icon={icon}>
      {artifactKindLabel(kind)}
    </StatusBadge>
  )
}

export { KindBadge }
