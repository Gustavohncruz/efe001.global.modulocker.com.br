import type { FC } from 'react'
import { IconDownload, IconFileText } from '@tabler/icons-react'
import {
  EntityCard,
  EntityCardRow,
  IconButton,
  StatusBadge,
  Tooltip
} from '@/components/common'
import type { ICrashArtifact } from '../../types'
import { formatDateTime } from '../helpers'

interface ArtifactCardProps {
  data: ICrashArtifact
  onDownload: (artifact: ICrashArtifact) => void
}

const ArtifactCard: FC<ArtifactCardProps> = ({ data, onDownload }) => {
  return (
    <div data-testid="crash-artifact-card" className="h-full">
      <EntityCard
        icon={<IconFileText size={20} />}
        title={data.name}
        subtitle={
          <StatusBadge tone={data.ok ? 'success' : 'error'} dot>
            {data.ok ? data.kind : `${data.kind} (falhou no device)`}
          </StatusBadge>
        }
        headerAction={
          data.ok && (
            <Tooltip text="Baixar">
              <IconButton
                onClick={() => onDownload(data)}
                aria-label="Baixar artefato"
              >
                <IconDownload size={16} />
              </IconButton>
            </Tooltip>
          )
        }
      >
        <EntityCardRow label="Comando" value={data.command} />
        <EntityCardRow
          label="Gerado em"
          value={formatDateTime(data.occurredAt)}
        />
        {!data.ok && (
          <EntityCardRow label="Erro" value={data.errorMessage || '-'} />
        )}
      </EntityCard>
    </div>
  )
}

export { ArtifactCard }
