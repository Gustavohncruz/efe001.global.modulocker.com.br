import dayjs from 'dayjs'
import type { DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import type { IArtifact } from '../../types'
import { KindBadge } from './kind-badge'

export const firmwareColumns = (
  theme: Theme
): DataTableColumn<IArtifact>[] => [
  {
    id: 'version',
    header: 'Versão',
    width: 160,
    cell: (artifact) => (
      <span className="font-mono font-semibold">{artifact.version}</span>
    )
  },
  {
    id: 'kind',
    header: 'Tipo',
    width: 140,
    cell: (artifact) => <KindBadge kind={artifact.kind} />
  },
  {
    id: 'deviceType',
    header: 'Tipo/Placa',
    cell: (artifact) => (
      <span className="whitespace-nowrap">{artifact.deviceType || '—'}</span>
    )
  },
  {
    id: 'securityVersion',
    header: 'Security version',
    width: 150,
    align: 'center',
    cell: (artifact) => String(artifact.securityVersion ?? '—')
  },
  {
    id: 'signed',
    header: 'Assinado',
    width: 120,
    align: 'center',
    cell: (artifact) => (artifact.signed ? 'Sim' : 'Não')
  },
  {
    id: 'createdAt',
    header: 'Criado em',
    width: 170,
    cell: (artifact) => (
      <span className="whitespace-nowrap" style={{ color: theme.text.opacity }}>
        {artifact.createdAt
          ? dayjs(artifact.createdAt).format('DD/MM/YYYY HH:mm')
          : '—'}
      </span>
    )
  }
]
