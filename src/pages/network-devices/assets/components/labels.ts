import type { StatTone } from '@/components/common'
import type {
  NetworkAssetKind,
  NetworkAssetStatus
} from '@/pages/network-devices/types'

export const assetKindLabel: Record<NetworkAssetKind, string> = {
  router: 'Roteador',
  switch: 'Switch',
  access_point: 'Ponto de acesso'
}

export const assetStatusLabel: Record<NetworkAssetStatus, string> = {
  stock: 'Em estoque',
  installed: 'Instalado',
  maintenance: 'Em manutenção',
  retired: 'Aposentado'
}

export const assetStatusTone: Record<NetworkAssetStatus, StatTone> = {
  stock: 'primary',
  installed: 'success',
  maintenance: 'warning',
  retired: 'error'
}
