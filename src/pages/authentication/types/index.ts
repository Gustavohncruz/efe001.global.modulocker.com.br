import type { AccountType } from "@/types/common"

export interface ILoginTokens {
    auth: string
    refresh: string
}

export interface ILoginAccount {
    type: AccountType
    id: string
    description: string | null
    profile: string
}

export interface ILoginPage {
    id: string
    name: string
    path: string
    description: string
    createdAt: string
    order: number | null
    state: string
}

export interface ILoginCurrentAccount {
    type: AccountType
    id: string
    pages: ILoginPage[]
    endpoints: string[]
    roles?: string[]
    uiSettings?: unknown
}

export interface IBrokerAccess {
    url: string
    user: string
    password: string
}

export interface ILoginResponse {
    id: string
    state: number
    name: string
    nick: string
    handi: boolean
    cpf: string | null
    whatsappSubscriber: boolean
    receiveOnRegular: boolean
    emailSubscriber: boolean
    phone: string
    tokens: ILoginTokens
    accounts: ILoginAccount[]
    currentAccount: ILoginCurrentAccount
    brokerAccess: IBrokerAccess | null
}

export interface ILoginPayload {
    username: string
    password: string
    rememberMe?: boolean
}

export type LoginAction = (values: ILoginPayload) => Promise<void>

// LOGIN ^

export interface IForgotPasswordPayload {
    username: string
}

export type ForgotPasswordAction = (values: IForgotPasswordPayload) => Promise<void>

// FORGOT PASSWORD ^

export interface IResetPasswordPayload {
    slug: string
    password: string
}

export type ResetPasswordAction = (values: IResetPasswordPayload) => Promise<void>

// RESET PASSWORD ^

export interface INewCurrAccountPayload {
    id: string
    type: AccountType
    userId: string
}

// CHANGE CURRENT ACCOUNT ^