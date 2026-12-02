import type { FC } from 'react'
import {
  IconAccessPoint,
  IconBarcode,
  IconMapPin,
  IconNote,
  IconRouter,
  IconSitemap,
  IconTag
} from '@tabler/icons-react'
import { EntityCard, EntityCardRow, StatusBadge } from '@/components/common'
import { useTheme } from '@/theme'
import type {
  INetworkAsset,
  NetworkAssetKind
} from '@/pages/network-devices/types'
import { AssetContextMenu } from './context-menu'
import { assetKindLabel, assetStatusLabel, assetStatusTone } from './labels'

const kindIcon: Record<NetworkAssetKind, FC<{ size?: number }>> = {
  router: IconRouter,
  switch: IconSitemap,
  access_point: IconAccessPoint
}

interface AssetCardProps {
  data: INetworkAsset
  refetch: () => void
}

/**
 * @param data o equipamento da listagem
 * @param refetch recarrega a listagem depois de editar ou remover
 */
const AssetCard: FC<AssetCardProps> = ({ data, refetch }) => {
  const { theme } = useTheme()

  const KindIcon = kindIcon[data.kind]
  const title =
    [data.brand, data.model].filter(Boolean).join(' ') ||
    assetKindLabel[data.kind]

  return (
    <EntityCard
      title={<span title={title}>{title}</span>}
      icon={<KindIcon size={22} />}
      subtitle={
        <span className="text-xs" style={{ color: theme.text.secondary }}>
          {assetKindLabel[data.kind]}
        </span>
      }
      headerAction={
        <div className="flex shrink-0 items-center gap-1">
          <StatusBadge tone={assetStatusTone[data.status]} dot>
            {assetStatusLabel[data.status]}
          </StatusBadge>
          <AssetContextMenu data={data} refetch={refetch} />
        </div>
      }
    >
      <EntityCardRow
        icon={<IconTag size={18} />}
        label="Patrimônio"
        value={<span className="font-mono">{data.assetTag || '-'}</span>}
      />
      <EntityCardRow
        icon={<IconBarcode size={18} />}
        label="Série"
        value={<span className="font-mono">{data.serialNumber || '-'}</span>}
      />
      <EntityCardRow
        icon={<IconMapPin size={18} />}
        label="Montado como"
        value={data.installedAt?.name || '-'}
      />
      <EntityCardRow
        icon={<IconNote size={18} />}
        label="Observação"
        value={data.notes || '-'}
      />
    </EntityCard>
  )
}

export { AssetCard }
