import { appDataStore } from './app-data.store'
import { loginStore, rememberMeStore } from './login.store'
import { commandFunctionalitiesStore } from './command-functionalities.store'

/**
 * @returns a promessa que resolve quando as stores cifradas terminaram de ler o
 * `localStorage`; o render espera por ela para que os consumidores síncronos já
 * encontrem a sessão decifrada em memória
 */
export const hydrateStores = (): Promise<unknown> =>
  Promise.all([
    appDataStore.persist.rehydrate(),
    loginStore.persist.rehydrate(),
    rememberMeStore.persist.rehydrate(),
    commandFunctionalitiesStore.persist.rehydrate(),
  ])
