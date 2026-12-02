import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { produce } from 'immer'
import { converter } from '@/helpers/crypto'
import { encryptedStorage } from '@/helpers/encrypted-storage'
import type { ILoginAccount, ILoginResponse } from '@/pages/authentication/types'
import type { LoginStore, RememberMeStore } from './types/login'

/**
 * @param data resposta do `/login`; `accounts` pode vir vazia ou sem a conta corrente
 * @returns a lista de contas para o seletor, sempre contendo a conta corrente
 */
const accountList = (data: ILoginResponse): ILoginAccount[] => {
    const accounts = data.accounts ?? []

    if (accounts.some((account) => account.id === data.currentAccount.id)) {
        return accounts
    }

    return [
        ...accounts,
        {
            id: data.currentAccount.id,
            type: data.currentAccount.type,
            description: null,
            profile: '',
        },
    ]
}

export const loginStore = create(persist<LoginStore>((set) => ({
    currAccount: undefined,
    accounts: undefined,
    user: undefined,
    setLoginData: (data) => set(
        produce((state: LoginStore) => {
            if (!data) {
                state.currAccount = undefined
                state.accounts = undefined
                state.user = undefined
                return
            }

            const accounts = accountList(data)
            const account = accounts.find(({ id }) => id === data.currentAccount.id)

            state.currAccount = {
                id: converter(data.currentAccount.id),
                type: data.currentAccount.type,
                profile: account?.profile ?? '',
            }
            state.accounts = accounts.map(({ id, type, profile }) => ({ id, type, profile }))
            state.user = {
                id: data.id,
                name: data.name,
                phone: data.phone,
            }
        })
    )
}), {
    name: 'dl',
    storage: encryptedStorage<LoginStore>(),
    skipHydration: true,
}))

export const rememberMeStore = create(persist<RememberMeStore>((set) => ({
    me: null,
    setRememberMe: (data) => set(produce((state: RememberMeStore) => {
        state.me = data
    })),
}), {
    name: 'dm',
    storage: encryptedStorage<RememberMeStore>(),
    skipHydration: true,
}))

export const useLoginStore = () => {
    const currentAccount = loginStore((state) => state.currAccount)
    const accounts = loginStore((state) => state.accounts)
    const user = loginStore((state) => state.user)
    const rememberMe = rememberMeStore((state) => state.me)

    return {
        currentAccount,
        accounts,
        user,
        rememberMe,
    }
}
