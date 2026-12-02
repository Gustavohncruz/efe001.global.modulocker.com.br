import {
  IconBan,
  IconBuildingCommunity,
  IconCategory,
  IconCircleCheck,
  IconCloudUp,
  IconEdit,
  IconLayoutDashboard,
  IconListCheck,
  IconMapPin,
  IconPackage,
  IconPower,
  IconRadar,
  IconSitemap,
  IconTransfer,
  IconUserCog,
  IconUserPlus,
  IconUsersGroup
} from '@tabler/icons-react'
import type { MenuItem } from '@/components/common'
import { entityStateIndex } from '@/constants'
import type { ICondoCardData } from '../../types'
import { condoDashboardPath, getCondoPlatform } from '../../helpers'
import { upperToFirstLetter } from '@/utils'

const CONDO_PATH = '/condominiums/condominiums'

export type CondoMenuModal =
  | 'state'
  | 'installation'
  | 'journey'
  | 'scan'
  | 'location'
  | 'version'
  | 'enrollMode'

export type CondoMenuMode = 'full' | 'transactions'

/**
 * @param isMasterAdmin a conta logada é o administrador do condomínio
 * @returns `transactions` restringe a Encomendas e Dashboard; `undefined` esconde o menu
 */
export const getCondoMenuMode = (
  accountType: string | undefined,
  isMasterAdmin: boolean
): CondoMenuMode | undefined => {
  if (accountType === 'backoffice' || isMasterAdmin) return 'full'
  if (accountType === 'condomanager') return 'transactions'
  return undefined
}

export const condoMenuPaths = (condo: ICondoCardData) => {
  const isNewPlatform = getCondoPlatform(condo) === 'new'
  const stateIndex = entityStateIndex(condo.state)

  return {
    edit: stateIndex
      ? `${CONDO_PATH}/edit/${condo.id}/${stateIndex}`
      : `${CONDO_PATH}/edit/${condo.id}`,
    agents: `${CONDO_PATH}/agents/${condo.id}`,
    residents: `${CONDO_PATH}/residents/${condo.id}`,
    approvals: `${CONDO_PATH}/residents/${condo.id}?tab=approvals`,
    complements: `${CONDO_PATH}/complements/${condo.id}`,
    unitDistribution: `${CONDO_PATH}/unit-distribution/${condo.id}`,
    deliveryCategories: `${CONDO_PATH}/delivery-categories/${condo.id}`,
    residentEnrolls: `${CONDO_PATH}/resident-enrolls/${condo.id}`,
    residentImports: `${CONDO_PATH}/resident-imports/${condo.id}`,
    transactions: isNewPlatform
      ? `${CONDO_PATH}/transactions/${condo.id}`
      : `${CONDO_PATH}/transactions/${condo.id}/lg`,
    dashboard: condoDashboardPath(condo)
  }
}

interface CondoMenuContext {
  condo: ICondoCardData
  accountType?: string
  transactionsOnly: boolean
  platformLabel: string
  go: (path: string) => void
  openModal: (modal: CondoMenuModal) => void
}

/**
 * @returns os itens na ordem de exibição, já filtrados por conta, plataforma e estado
 */
export const buildCondoMenuItems = ({
  condo,
  accountType,
  transactionsOnly,
  platformLabel,
  go,
  openModal
}: CondoMenuContext): MenuItem[] => {
  const paths = condoMenuPaths(condo)
  const isBackoffice = accountType === 'backoffice'
  const isNewPlatform = getCondoPlatform(condo) === 'new'

  const transactionsItems: MenuItem[] = [
    {
      Icon: <IconPackage size={14} />,
      label: 'Encomendas',
      fn: () => go(paths.transactions)
    },
    {
      Icon: <IconLayoutDashboard size={14} />,
      label: 'Dashboard',
      fn: () => go(paths.dashboard)
    }
  ]

  if (transactionsOnly) return transactionsItems

  const navigationItems: MenuItem[] = [
    {
      Icon: <IconEdit size={14} />,
      label: 'Editar',
      fn: () => go(paths.edit)
    },
    {
      Icon: <IconUserCog size={14} />,
      label: 'Agentes',
      fn: () => go(paths.agents)
    },
    {
      Icon: <IconUsersGroup size={14} />,
      label: 'Destinatários',
      fn: () => go(paths.residents)
    },
    ...(isBackoffice
      ? [
          {
            Icon: <IconMapPin size={14} />,
            label: 'Editar local',
            fn: () => openModal('location')
          },
          {
            Icon: <IconBuildingCommunity size={14} />,
            label: 'Complementos',
            fn: () => go(paths.complements)
          }
        ]
      : []),
    ...(isBackoffice && isNewPlatform
      ? [
          {
            Icon: <IconSitemap size={14} />,
            label: 'Distribuição Unidades',
            fn: () => go(paths.unitDistribution)
          },
          {
            Icon: <IconCategory size={14} />,
            label: 'Categorias Condomínio',
            fn: () => go(paths.deliveryCategories)
          }
        ]
      : []),
    ...(isBackoffice
      ? [
          {
            Icon: <IconCloudUp size={14} />,
            label: 'Importar Destinatários',
            fn: () => go(paths.residentImports)
          }
        ]
      : []),
    ...transactionsItems
  ]

  if (!isBackoffice) return navigationItems

  const isActive = condo.state === 'active'

  return [
    ...navigationItems,
    ...(!condo.activated
      ? [
          {
            Icon: <IconPower size={14} />,
            label: 'Ativar Instalação',
            fn: () => openModal('installation')
          }
        ]
      : []),
    {
      Icon: <IconListCheck size={14} />,
      label: 'Ativação Modulocker',
      fn: () => openModal('journey')
    },
    isActive
      ? {
          Icon: <IconBan size={14} />,
          label: 'Inativar Condomínio',
          fn: () => openModal('state')
        }
      : {
          Icon: <IconCircleCheck size={14} />,
          label: 'Ativar Condomínio',
          fn: () => openModal('state')
        },
    {
      Icon: <IconRadar size={14} />,
      label: 'Varredura Modulocker',
      fn: () => openModal('scan')
    },
    {
      Icon: <IconTransfer size={14} />,
      label: `Plataforma: ${upperToFirstLetter(platformLabel)}`,
      fn: () => openModal('version')
    },
    ...(isNewPlatform
      ? [
          {
            Icon: <IconUserPlus size={14} />,
            label: `Cadastro: ${condo.directResidentEnroll === false ? 'Convite' : 'Direto'}`,
            fn: () => openModal('enrollMode')
          }
        ]
      : [])
  ]
}
