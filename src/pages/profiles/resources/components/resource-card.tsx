import type { FC } from 'react'
import {
  IconApi,
  IconAppWindow,
  IconArrowUpRight,
  IconPuzzle,
  IconShieldCheck,
  IconUsers
} from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { EntityCard, EntityCardRow, StatusBadge } from '@/components/common'
import type { IResourceSummary } from '../../types'
import { ResourceContextMenu } from './context-menu'

interface ResourceCardProps {
  data: IResourceSummary
  selected: boolean
  onSelect: () => void
  refetch: () => void
}

const ResourceCard: FC<ResourceCardProps> = ({
  data,
  selected,
  onSelect,
  refetch
}) => {
  const { theme } = useTheme()

  const active = data.state === 'active'

  return (
    <EntityCard
      title={data.name}
      icon={<IconPuzzle size={22} />}
      subtitle={
        <div
          className="truncate text-xs"
          style={{ color: theme.text.secondary }}
          title={data.description}
        >
          {data.description || '-'}
        </div>
      }
      selected={selected}
      onSelect={onSelect}
      headerAction={
        <div className="flex shrink-0 items-center gap-1">
          <StatusBadge tone={active ? 'success' : 'default'} dot>
            {active ? 'Ativo' : 'Inativo'}
          </StatusBadge>
          <ResourceContextMenu data={data} refetch={refetch} />
        </div>
      }
    >
      <EntityCardRow
        icon={<IconArrowUpRight size={18} />}
        label="Estende"
        value={data.parent?.name ?? '-'}
      />
      <EntityCardRow
        icon={<IconApi size={18} />}
        label="Rotas"
        value={data.counts.routes}
      />
      <EntityCardRow
        icon={<IconAppWindow size={18} />}
        label="Páginas"
        value={data.counts.pages}
      />
      <EntityCardRow
        icon={<IconShieldCheck size={18} />}
        label="Roles"
        value={data.counts.roles}
      />
      <EntityCardRow
        icon={<IconUsers size={18} />}
        label="Perfis"
        value={data.profiles}
      />
    </EntityCard>
  )
}

export { ResourceCard }
