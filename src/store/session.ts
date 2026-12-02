import { appDataStore } from './app-data.store'
import { loginStore } from './login.store'
import type { ILoginResponse } from '@/pages/authentication/types'

let epoch = 0
let controller = new AbortController()

/**
 * @returns o epoch da sessão que está sendo aberta; guarde-o e devolva ao `applySession`
 */
export const beginSessionTransition = () => {
    controller.abort()
    controller = new AbortController()

    return ++epoch
}

/**
 * @returns o epoch da sessão corrente, para quem renova a sessão sem trocá-la
 */
export const currentSessionEpoch = () => epoch

/**
 * @returns o signal que cancela as requisições em voo na próxima troca de sessão
 */
export const sessionSignal = () => controller.signal

/**
 * @param data resposta do `/login`, do `/login/select` ou do refresh
 * @param dataEpoch epoch de quando a requisição saiu; resposta de epoch vencido é descartada
 * @returns `true` quando a sessão foi de fato aplicada
 */
export const applySession = (data: ILoginResponse, dataEpoch: number) => {
    if (dataEpoch !== epoch) return false

    loginStore.getState().setLoginData(data)
    appDataStore.getState().setAppData(data)

    return true
}

export const clearSession = () => {
    beginSessionTransition()

    loginStore.getState().setLoginData(null)
    appDataStore.getState().setAppData(null)
}

export const useSession = () => {
    const accountType = loginStore((state) => state.currAccount?.type)
    const userId = loginStore((state) => state.user?.id)
    const tk = appDataStore((state) => state.tk)

    return {
        accountType: accountType ?? null,
        userId,
        isAuthenticated: !!(accountType && userId && tk),
    }
}
