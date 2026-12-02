import type { FC } from 'react'
import { IconBug, IconEye } from '@tabler/icons-react'
import {
  EntityCard,
  EntityCardRow,
  IconButton,
  StatusBadge,
  Tooltip
} from '@/components/common'
import type { ICrashCollection } from '../../types'
import {
  COLLECTION_STATE_LABELS,
  COLLECTION_STATE_TONES,
  formatDateTime
} from '../helpers'

interface CollectionCardProps {
  data: ICrashCollection
  onOpen: (collection: ICrashCollection) => void
}

const CollectionCard: FC<CollectionCardProps> = ({ data, onOpen }) => {
  return (
    <div data-testid="crash-collection-card" className="h-full">
      <EntityCard
        icon={<IconBug size={20} />}
        title={formatDateTime(data.createdAt)}
        subtitle={
          <StatusBadge tone={COLLECTION_STATE_TONES[data.collectionState]} dot>
            {COLLECTION_STATE_LABELS[data.collectionState] ??
              data.collectionState}
          </StatusBadge>
        }
        headerAction={
          <Tooltip text="Ver análise">
            <IconButton onClick={() => onOpen(data)} aria-label="Ver análise">
              <IconEye size={16} />
            </IconButton>
          </Tooltip>
        }
      >
        <EntityCardRow
          label="Versão do app"
          value={data.deviceAppVersion || '-'}
        />
        <EntityCardRow label="Achados" value={String(data.findingCount)} />
        <EntityCardRow label="Artefatos" value={String(data.artifactCount)} />
        <EntityCardRow label="Pedida por" value={data.requestedBy || '-'} />
        {data.errorMessage && (
          <EntityCardRow label="Erro" value={data.errorMessage} />
        )}
      </EntityCard>
    </div>
  )
}

export { CollectionCard }
