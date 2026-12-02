import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { produce } from 'immer'
import type { AccountSwitchStatus, AppDataStore } from './types/app-data'
import type { IBrokerAccess } from '@/pages/authentication/types'
import { loginStore } from './login.store'
import { encryptedStorage } from '@/helpers/encrypted-storage'
import { toUiSettings } from '@/helpers/ui-settings'

type PersistedAppData = Omit<AppDataStore, 'cfg' | 'accountSwitch'>

/**
 * @param state estado completo da store
 * @returns o estado sem os campos que só valem em memória (`cfg` e `accountSwitch`)
 */
const omitTransient = (state: AppDataStore): PersistedAppData => {
  const rest = { ...state }
  delete (rest as Partial<AppDataStore>).cfg
  delete (rest as Partial<AppDataStore>).accountSwitch
  return rest
}

export const appDataStore = create(
  persist<AppDataStore, [], [], PersistedAppData>(
    (set) => ({
      tk: null,
      rtk: null,
      cfg: null,
      pages: [],
      endpoints: [],
      roles: [],
      uiSettings: {},
      accountType: null,
      accountSwitch: 'idle',
      setAppData: (data) =>
        set(
          produce((state: AppDataStore) => {
            if (data === null) {
              state.tk = null
              state.rtk = null
              state.cfg = null
              state.pages = []
              state.endpoints = []
              state.roles = []
              state.uiSettings = {}
              state.accountType = null
            } else {
              state.tk = data.tokens.auth
              state.rtk = data.tokens.refresh
              state.cfg = data.brokerAccess ?? null
              state.pages = data.currentAccount.pages
              state.endpoints = data.currentAccount.endpoints ?? []
              state.roles = Array.isArray(data.currentAccount.roles)
                ? data.currentAccount.roles
                : []
              state.uiSettings = toUiSettings(data.currentAccount.uiSettings)
              state.accountType = data.currentAccount.type
            }
          }),
        ),
      setAccountSwitch: (value: AccountSwitchStatus) =>
        set(
          produce((state: AppDataStore) => {
            state.accountSwitch = value
          }),
        ),
    }),
    {
      name: 'ap',
      version: 3,
      storage: encryptedStorage<PersistedAppData>(),
      // A leitura do storage é assíncrona: sem isto o `persist` hidrataria
      // depois do primeiro render e os consumidores síncronos do `tk` — o
      // `getAuthorizationHeader`, os interceptors do axios — sairiam sem token.
      // Quem hidrata é o `hydrateStores`, antes do render.
      skipHydration: true,
      // `cfg` (brokerAccess) fica só em memória, como no legado: as credenciais
      // do broker são vinculadas à sessão. Persistir faria o provider conectar
      // no boot com credenciais velhas e derrubar o socket em pleno handshake
      // assim que o refresh da sessão trouxesse as novas.
      partialize: (state) => omitTransient(state),
      // limpa o `cfg` que versões anteriores gravaram no localStorage e
      // preenche o `accountType` das sessões gravadas antes dele existir
      migrate: (persisted) => {
        const state = omitTransient((persisted ?? {}) as AppDataStore)

        return {
          ...state,
          roles: state.roles ?? [],
          uiSettings: state.uiSettings ?? {},
          accountType:
            state.accountType ?? loginStore.getState().currAccount?.type ?? null,
        }
      },
    },
  ),
)

export const getBrokerAccess = (): IBrokerAccess | null =>
  appDataStore.getState().cfg

export const useAppDataStore = () => {
  const tk = appDataStore((state) => state.tk)
  const rtk = appDataStore((state) => state.rtk)
  const cfg = appDataStore((state) => state.cfg)
  const pages = appDataStore((state) => state.pages)
  const endpoints = appDataStore((state) => state.endpoints)
  const roles = appDataStore((state) => state.roles)
  const uiSettings = appDataStore((state) => state.uiSettings)
  const accountType = appDataStore((state) => state.accountType)
  const accountSwitch = appDataStore((state) => state.accountSwitch)

  return {
    tk,
    rtk,
    cfg,
    pages,
    endpoints,
    roles,
    uiSettings,
    accountType,
    accountSwitch,
  }
}
