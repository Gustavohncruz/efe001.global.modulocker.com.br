import type { FC } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  IconDeviceDesktopAnalytics,
  IconPlugConnected,
  IconPlugConnectedX
} from '@tabler/icons-react'
import type { ParkGeneralCount } from '@/pages/dashboard/types'
import { KpiItem, SectionCard } from '@/pages/dashboard/components'

interface ParqueProps {
  titulo: string
  contagem?: ParkGeneralCount
  loading: boolean
  destino: string
  hint: string
  badge?: string
  notaOnline?: string
  notaTotal?: string
}

const ParkSection: FC<ParqueProps> = ({
  titulo,
  contagem,
  loading,
  destino,
  hint,
  badge,
  notaOnline,
  notaTotal
}) => {
  const navigate = useNavigate()
  const abrir = () => navigate(destino)

  return (
    <SectionCard
      title={titulo}
      colunas={3}
      badge={badge}
      badgeAlerta
      onDetails={abrir}
    >
      <KpiItem
        label="Online"
        value={contagem?.online ?? '-'}
        icon={<IconPlugConnected size={21} />}
        tone="ok"
        note={notaOnline}
        loading={loading}
        hint={hint}
        onClick={abrir}
      />
      <KpiItem
        label="Offline"
        value={contagem?.offline ?? '-'}
        icon={<IconPlugConnectedX size={21} />}
        tone="critico"
        loading={loading}
        hint={hint}
        onClick={abrir}
      />
      <KpiItem
        label="Total"
        value={contagem?.total ?? '-'}
        icon={<IconDeviceDesktopAnalytics size={21} />}
        note={notaTotal}
        loading={loading}
        hint={hint}
        onClick={abrir}
      />
    </SectionCard>
  )
}

export { ParkSection }
