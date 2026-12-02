import { create } from 'zustand'
import { persist, type StorageValue } from 'zustand/middleware'
import { encryptedStorage } from '@/helpers/encrypted-storage'

const LEGACY_DEFAULT_QUERIES = [
  '[/script]',
  'select count(id) from tb_notification',
  'select * from tb_notification order by id desc limit 100',
  'select * from tb_transaction order by created desc',
  'select * from tb_usuarios',
]

const CONDOMINIUMS_DEFAULT_QUERIES = [
  'select count(id) from tbl_012_events',
  'select * from tbl_012_events order by id desc limit 100',
  'select * from tbl_001_delivery order by id desc limit 100',
  'select * from tbl_017_resident',
]

const SELF_STORAGE_DEFAULT_QUERIES = [
  'SELECT * FROM TBL_001_DRIVERS',
  "SELECT NAME FROM SQLITE_MASTER WHERE TYPE='TABLE'",
  "SELECT NAME AS TABLE_NAME, SQL AS CREATE_STATEMENT FROM SQLITE_MASTER WHERE TYPE = 'TABLE' ORDER BY NAME",
  'tbl_000_settings',
  'tbl_001_drivers',
  'tbl_002_bridges',
  'tbl_003_system_events',
  'tbl_004_boxes_interval_prices',
  'tbl_005_workdays_intervals',
  'tbl_006_admin_users',
  'tbl_007_modulocker_operation',
  'tbl_008_self_storage_user',
  'tbl_009_self_storage_rent',
  'tbl_010_self_storage_rent_step',
  'tbl_011_self_storage_pending_box_check',
  'tbl_012_self_storage_payment',
  'tbl_013_box_left_open_monitor',
  'tbl_014_pages_timeouts',
]

const HISTORY_LIMIT = 20

export type CommandDomain = 'legacy' | 'condominiums' | 'selfStorage'

export interface CommandFunctionalities {
  sql: string[]
}

export interface CommandFunctionalitiesStore {
  legacy: CommandFunctionalities
  condominiums: CommandFunctionalities
  selfStorage: CommandFunctionalities
  addSql: (domain: CommandDomain, query: string) => void
}

type PersistedState = Pick<CommandFunctionalitiesStore, CommandDomain>

const initialState = (): PersistedState => ({
  legacy: { sql: LEGACY_DEFAULT_QUERIES },
  condominiums: { sql: CONDOMINIUMS_DEFAULT_QUERIES },
  selfStorage: { sql: SELF_STORAGE_DEFAULT_QUERIES },
})

const PREVIOUS_STORES = [
  { domain: 'legacy', key: 'ML-COMMAND-CENTER', field: 'queryHistory' },
  { domain: 'selfStorage', key: 'GV-CommandCenter-SQL', field: 'query' },
] as const

/**
 * @param query query recém-executada; vazia é ignorada e repetida sobe ao topo
 * @returns o histórico com no máximo `HISTORY_LIMIT` itens
 */
const pushQuery = (history: string[], query: string): string[] => {
  const trimmed = query.trim()
  if (!trimmed) return history

  const withoutDuplicate = history.filter((item) => item !== trimmed)

  return [trimmed, ...withoutDuplicate].slice(0, HISTORY_LIMIT)
}

/**
 * @returns o histórico das stores anteriores (`ML-COMMAND-CENTER` e
 * `GV-CommandCenter-SQL`, em texto puro), aproveitado uma única vez
 */
const migrateFromPreviousStores = (): StorageValue<PersistedState> | null => {
  const state = initialState()
  let migrated = false

  PREVIOUS_STORES.forEach(({ domain, key, field }) => {
    const raw = localStorage.getItem(key)
    if (!raw) return

    localStorage.removeItem(key)

    try {
      const history: unknown = JSON.parse(raw)?.state?.[field]
      if (!Array.isArray(history) || !history.length) return

      state[domain] = { sql: history.slice(0, HISTORY_LIMIT) }
      migrated = true
    } catch {
      return
    }
  })

  return migrated ? { state } : null
}

export const commandFunctionalitiesStore = create(
  persist<CommandFunctionalitiesStore, [], [], PersistedState>(
    (set) => ({
      ...initialState(),
      addSql: (domain, query) =>
        set((state) => {
          const updated: CommandFunctionalities = {
            ...state[domain],
            sql: pushQuery(state[domain].sql, query),
          }

          return { [domain]: updated } as Partial<CommandFunctionalitiesStore>
        }),
    }),
    {
      name: 'fn',
      storage: encryptedStorage<PersistedState>(migrateFromPreviousStores),
      skipHydration: true,
      partialize: (state) => ({
        legacy: state.legacy,
        condominiums: state.condominiums,
        selfStorage: state.selfStorage,
      }),
    },
  ),
)

const useCommandDomainStore = (domain: CommandDomain) => {
  const sql = commandFunctionalitiesStore((state) => state[domain].sql)
  const addSql = commandFunctionalitiesStore((state) => state.addSql)

  return { sql, addSql: (query: string) => addSql(domain, query) }
}

export const useLegacyCommandStore = () => useCommandDomainStore('legacy')

export const useCondominiumsCommandStore = () =>
  useCommandDomainStore('condominiums')

export const useSelfStorageCommandStore = () =>
  useCommandDomainStore('selfStorage')
