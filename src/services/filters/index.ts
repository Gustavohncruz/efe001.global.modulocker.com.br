import { useGet } from '@/hooks/useHttpRequest'
import { appDataStore, loginStore, sessionSignal } from '@/store'
import axiosInstance from '@/helpers/axios'
import { toDrawerFilters, type ISearchDescriptor } from './to-drawer-filters'

export const PageTitles = {
  MODULOCKERS: 'MODULOCKERS',
  CONDOMINIUMS: 'CONDOMINIUMS',
  EVENTS: 'EVENTS',
  LOGS_QR_CODES: 'LOGS_QR_CODES',
  DESTINATARIES: 'DESTINATARIES',
  ADMINISTRATORS: 'ADMINISTRATORS',
  PENDING_DESTINATARIES: 'PENDING_DESTINATARIES',
  TRANSACTIONS: 'TRANSACTIONS',
  LOGS_HTTP: 'LOGS_HTTP',
  LOGS_MODULOCKER: 'LOGS_MODULOCKER',
  LOGS_AUDIT: 'LOGS_AUDIT',
  GV_OWNERS: 'GV_OWNERS',
  GV_ADMINISTRATORS: 'GV_ADMINISTRATORS',
  GV_LOCALS: 'GV_LOCALS',
  LOCATIONS: 'LOCATIONS',
  GV_MODULOCKERS: 'GV_MODULOCKERS',
  GV_ALERTS: 'GV_ALERTS',
  PROFILES: 'PROFILES',
  ROUTES: 'ROUTES',
  PROFILE_RESOURCES: 'PROFILE_RESOURCES',
  PAGES: 'PAGES',
  LOGS_CORREIOS: 'LOGS_CORREIOS',
  GV_PAYMENTS: 'GV_PAYMENTS',
  GV_OPERATION: 'GV_OPERATION',
  GV_LOCATION: 'GV_LOCATION',
  GV_TRANSACTIONS: 'GV_TRANSACTIONS',
  GV_OFF_MODULOCKERS: 'GV_OFF_MODULOCKERS',
  GV_OFF_EVENTS: 'GV_OFF_EVENTS',
  TEMPLATE_SET: 'TEMPLATE_SET',
  MODULOCKER_LEGACY: 'MODULOCKER_LEGACY',
  EVENTS_LEGACY: 'EVENTS_LEGACY',
  LEGACY_TRANSACTIONS: 'LEGACY_TRANSACTIONS',
  LEGACY_RESIDENTS: 'LEGACY_RESIDENTS',
  CONDO_MODULOCKERS: 'CONDO_MODULOCKERS',
  CONDO_AGENTS: 'CONDO_AGENTS',
  CONDO_PHONES: 'CONDO_PHONES',
  CONDO_INVITES: 'CONDO_INVITES',
  CONDO_RESIDENTS: 'CONDO_RESIDENTS',
  CONDO_RESIDENT_ENROLLS: 'CONDO_RESIDENT_ENROLLS',
  CONDO_RESIDENT_IMPORTS: 'CONDO_RESIDENT_IMPORTS',
  CONDO_RESIDENTS_APPROVAL: 'CONDO_RESIDENTS_APPROVAL',
  SUPPORT_LEGACY: 'SUPPORT_LEGACY',
  SUPPORT_GV: 'SUPPORT_GV',
  VOLTS_OWNERS: 'VOLTS_OWNERS',
  VOLTS_DEVICES: 'VOLTS_DEVICES',
  VOLTS_MEDIAS: 'VOLTS_MEDIAS',
  VOLTS_CAMPAIGNS: 'VOLTS_CAMPAIGNS',
  VOLTS_INVITES: 'VOLTS_INVITES',
  VOLTS_REMOTE_APK: 'VOLTS_REMOTE_APK',
  VOLTS_EVENTS: 'VOLTS_EVENTS',
  FINANCIAL_CONTRACTS: 'FINANCIAL_CONTRACTS',
  FINANCIAL_INVOICES: 'FINANCIAL_INVOICES',
  FINANCIAL_CONTRACT_OWNERS: 'FINANCIAL_CONTRACT_OWNERS',
  FINANCIAL_INVOICE_PAYERS: 'FINANCIAL_INVOICE_PAYERS',
  FINANCIAL_PENDING_LEASES: 'FINANCIAL_PENDING_LEASES',
  MANUFACTURING_BATCH: 'MANUFACTURING_BATCH',
  MANUFACTURING_BATCH_UPDATE: 'MANUFACTURING_BATCH_UPDATE',
  MANUFACTURING_DEVICES: 'MANUFACTURING_DEVICES',
  MANUFACTURING_FIRMWARES: 'MANUFACTURING_FIRMWARES',
  MIGRATIONS_PLATFORM: 'MIGRATIONS_PLATFORM',
  WPP_MESSAGES: 'WPP_MESSAGES',
  PLATFORM_NOTIFICATIONS_ADMIN: 'PLATFORM_NOTIFICATIONS_ADMIN',
  NETWORK_DEVICES_MODEMS: 'NETWORK_DEVICES_MODEMS',
  NETWORK_DEVICES_SITES: 'NETWORK_DEVICES_SITES',
  MLSW_MODULOCKERS: 'MLSW_MODULOCKERS',
  MLSW_RENTS: 'MLSW_RENTS',
  MLSW_SYSTEM_EVENTS: 'MLSW_SYSTEM_EVENTS',
  MLSW_VENUES: 'MLSW_VENUES'
} as const

const getAuthorizationHeader = () => {
  const token = appDataStore.getState().tk

  if (!token) return {}
  return { Authorization: `Bearer ${token}` }
}

export const useGetFilterOptions = () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const getByPath = (path: string, params?: any) => {
    return axiosInstance.get(path, {
      params,
      signal: sessionSignal(),
      headers: { ...getAuthorizationHeader() }
    })
  }

  return { getByPath }
}

/**
 * Listagens cuja metadata vem do descritor do recurso de busca (ec025), e não
 * do `/filters` do ec018: o descritor é traduzido para o formato do drawer, e
 * aqui mora o que ele não descreve — o texto da busca e de que cadastro saem as
 * opções de um atributo de referência.
 */
const DESCRIPTOR_PAGES: Partial<
  Record<keyof typeof PageTitles, Parameters<typeof toDrawerFilters>[1]>
> = {
  [PageTitles.CONDO_MODULOCKERS]: {
    searchLabel: 'Pesquisa por número de série, descrição ou condomínio',
    references: {
      mlGroupId: {
        path: '/mlgroups',
        showAttribute: 'ownerDescription',
        useAttribute: 'id'
      }
    }
  },
  [PageTitles.CONDO_RESIDENTS]: {
    searchLabel: 'Pesquisa por nome, telefone, condomínio ou unidade',
    references: {
      residentCondoId: {
        path: '/condo-management',
        showAttribute: 'name',
        useAttribute: 'id'
      }
    }
  },
  [PageTitles.LEGACY_TRANSACTIONS]: {
    searchLabel: 'Pesquisa por destinatário, unidade, código ou box'
  },
  [PageTitles.EVENTS_LEGACY]: {
    searchLabel: 'Pesquisa por número de série, box, código ou mensagem'
  },
  [PageTitles.CONDO_RESIDENT_ENROLLS]: {
    searchLabel: 'Pesquisa por nome ou telefone',
    references: {
      condo: {
        path: '/condo-management',
        showAttribute: 'name',
        useAttribute: 'id'
      }
    }
  }
}

export const useGetFiltersAndOrders = (
  listingTitle: keyof typeof PageTitles
) => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const url = (() => {
    switch (listingTitle) {
      case PageTitles.MODULOCKERS:
        return `/modulocker/set/${accountType}/filters`
      case PageTitles.CONDOMINIUMS:
        return `/condo-management/filters`
      case PageTitles.EVENTS:
        return `/modulocker/event/${accountType}/filters`
      case PageTitles.LOGS_QR_CODES:
        return `/qrcode/logs/${accountType}/filters`
      case PageTitles.DESTINATARIES:
        return `/users/condoresident/filters`
      case PageTitles.ADMINISTRATORS:
        return `/users/condomanager/filters`
      case PageTitles.PENDING_DESTINATARIES:
        return `/residentenroll/filters/pendingUsers`
      case PageTitles.TRANSACTIONS:
        return `/delivery/filters`
      case PageTitles.LOGS_HTTP:
        return `/logs/http/${accountType}/filters`
      case PageTitles.LOGS_MODULOCKER:
        return `/logs/device/filters`
      case PageTitles.LOGS_AUDIT:
        return `/logs/audit/filters`
      case PageTitles.GV_OWNERS:
        return `/gv/owners/gvowner/filters`
      case PageTitles.GV_ADMINISTRATORS:
        return `/users/gvmanager/filters`
      case PageTitles.GV_LOCALS:
        return `/gv/pointofsales/gvowner/filters`
      case PageTitles.GV_MODULOCKERS:
        return `/gv/modulocker/set/${accountType}/filters`
      case PageTitles.LOCATIONS:
        return `/gv/modulocker/set/${accountType}/filters`
      case PageTitles.GV_ALERTS:
        return `/transactions/${accountType}/filters`
      case PageTitles.LOGS_CORREIOS:
        return `/logs/${accountType}/filters`
      case PageTitles.PROFILES:
        return `/profiles/${accountType}/filters`
      case PageTitles.ROUTES:
        return `/profiles/routes/${accountType}/filters`
      case PageTitles.PAGES:
        return `/profiles/pages/${accountType}/filters`
      case PageTitles.GV_PAYMENTS:
        return `/payment/checkout/${accountType}/filters`
      case PageTitles.GV_OPERATION:
        return `/operation/${accountType}/filters`
      case PageTitles.GV_LOCATION:
        return `/location/${accountType}/filters`
      case PageTitles.GV_TRANSACTIONS:
        return `/gv/transaction/${accountType}/filters`
      case PageTitles.GV_OFF_MODULOCKERS:
        return `/gvoffline/set/${accountType}/filters`
      case PageTitles.GV_OFF_EVENTS:
        return `/gvoffline/events/${accountType}/filters`
      case PageTitles.TEMPLATE_SET:
        return `/mltemplate/set/${accountType}/filters`
      case PageTitles.MODULOCKER_LEGACY:
        return `/modulockerLegacy/${accountType}/filters`
      case PageTitles.EVENTS_LEGACY:
        return '/legacyevents/filters'
      // A listagem busca por `POST /legacy-delivery/search`, entao a metadata
      // vem do descritor do proprio recurso de busca, no formato do ec025 —
      // traduzido em `DESCRIPTOR_PAGES`.
      case PageTitles.LEGACY_TRANSACTIONS:
        return '/legacy-delivery/filters'
      // A listagem busca por `POST /devices/search`, então a metadata vem do
      // descritor do próprio recurso de busca — só ele enumera o que o índice
      // aceita filtrar. O formato é traduzido em `DESCRIPTOR_PAGES`.
      case PageTitles.CONDO_MODULOCKERS:
        return `/devices/search/filters`
      case PageTitles.CONDO_AGENTS:
        return `/condo-manager/filters`
      case PageTitles.CONDO_PHONES:
        return `/condo-phone/filters`
      case PageTitles.CONDO_INVITES:
        return '/condo-manager-invite/filters'
      // A listagem busca por `POST /residents/search`, então a metadata vem do
      // descritor do próprio recurso de busca. A aprovação continua no `/filters`
      // do ec018: ela lista por query string, e os atributos são outros.
      case PageTitles.CONDO_RESIDENTS:
        return '/residents/search/filters'
      case PageTitles.CONDO_RESIDENTS_APPROVAL:
        return '/residents/filters'
      // O descritor vem do proprio recurso de busca do ec025; a aba monta o
      // filtro pelo painel inline, como as telas do mlsw.
      case PageTitles.CONDO_RESIDENT_ENROLLS:
        return '/residents/pre-enroll/search/filters'
      case PageTitles.CONDO_RESIDENT_IMPORTS:
        return '/residents/import-plan/search/filters'
      case PageTitles.SUPPORT_LEGACY:
        return `/sitevisit/${accountType}/filters`
      case PageTitles.SUPPORT_GV:
        return `/sitevisit/${accountType}/filters`
      case PageTitles.VOLTS_OWNERS:
        return '/voltstation/owner/filters'
      case PageTitles.VOLTS_DEVICES:
        return '/voltstation/devices/filters'
      case PageTitles.VOLTS_MEDIAS:
        return '/voltstation/media/filters'
      case PageTitles.VOLTS_CAMPAIGNS:
        return '/voltstation/campaign/filters'
      case PageTitles.VOLTS_INVITES:
        return '/voltstation/invites/filters'
      case PageTitles.VOLTS_REMOTE_APK:
        return '/voltstation/tarball/filters'
      case PageTitles.VOLTS_EVENTS:
        return '/voltstation/events/filters'
      case PageTitles.FINANCIAL_CONTRACTS:
        return '/contract/filters'
      case PageTitles.FINANCIAL_INVOICES:
        return '/invoice/filters'
      case PageTitles.FINANCIAL_CONTRACT_OWNERS:
        return '/contract-owner/filters'
      case PageTitles.FINANCIAL_INVOICE_PAYERS:
        return '/invoice-payer/filters'
      case PageTitles.FINANCIAL_PENDING_LEASES:
        return '/contract/pending/filters'
      case PageTitles.MANUFACTURING_BATCH:
        return '/manufacturing-batches/filters'
      case PageTitles.MANUFACTURING_BATCH_UPDATE:
        return '/ota-campaigns/filters'
      case PageTitles.MANUFACTURING_DEVICES:
        return '/manufactured-devices/filters'
      case PageTitles.MANUFACTURING_FIRMWARES:
        return '/artifacts/filters'
      case PageTitles.MIGRATIONS_PLATFORM:
        return '/platform-migrations/filters'
      case PageTitles.WPP_MESSAGES:
        return '/wpp-insights/messages/filters'
      case PageTitles.PLATFORM_NOTIFICATIONS_ADMIN:
        return '/platform-notifications/admin/filters'
      // O descritor vem do proprio recurso de busca do ec025.
      case PageTitles.NETWORK_DEVICES_MODEMS:
        return '/network-device/modem/search/filters'
      case PageTitles.PROFILE_RESOURCES:
        return '/resources/search/filters'
      case PageTitles.MLSW_MODULOCKERS:
        return '/mlsw/filters'
      // Reservas, eventos do sistema e locais de instalação montam o filtro a
      // partir do descritor do próprio recurso de busca (`/…/search/filters`),
      // servido pelo painel inline da tela — o drawer dinâmico não é usado, e
      // estas URLs existem só para o `Search` ter uma chave de listagem.
      case PageTitles.MLSW_RENTS:
        return '/mlsw-rents/filters'
      case PageTitles.MLSW_SYSTEM_EVENTS:
        return '/mlsw-events/filters'
      case PageTitles.MLSW_VENUES:
        return '/mlsw-venues/filters'
    }
  })()

  const descriptorOptions = DESCRIPTOR_PAGES[listingTitle]

  return useGet(
    { url },
    descriptorOptions &&
      ((data: unknown) =>
        toDrawerFilters(data as ISearchDescriptor, descriptorOptions) as never)
  )
}
