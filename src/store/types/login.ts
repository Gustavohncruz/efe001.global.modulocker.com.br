import type { AccountType } from "@/types/common"
import type { ILoginAccount, ILoginResponse } from "@/pages/authentication/types"

export type LoginAccount = Pick<ILoginAccount, 'id' | 'type' | 'profile'>

export type LoginStore = {
    currAccount: {
        id: string
        type: AccountType
        profile: string
    } | undefined
    accounts: LoginAccount[] | undefined
    user: {
        id: string
        name: string
        phone: string
    } | undefined
    setLoginData: (value: ILoginResponse | null) => void
}

export type RememberMeStore = {
    me: { username: string; password: string } | null
    setRememberMe: (value: { username: string; password: string } | null) => void
}
