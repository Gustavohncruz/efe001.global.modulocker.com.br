import { StatusBadge, type StatTone } from '@/components/common'
import type { ModulockerConnection } from '../../hooks/use-control-panel-status'

const CONNECTION: Record<ModulockerConnection, { label: string; tone: StatTone }> =
  {
    online: { label: 'Online', tone: 'success' },
    offline: { label: 'Offline', tone: 'error' },
    history: { label: 'Histórico', tone: 'default' }
  }

const ModulockerStatus = ({
  connection
}: {
  connection: ModulockerConnection
}) => (
  <StatusBadge dot tone={CONNECTION[connection].tone}>
    {CONNECTION[connection].label}
  </StatusBadge>
)

export { ModulockerStatus }
