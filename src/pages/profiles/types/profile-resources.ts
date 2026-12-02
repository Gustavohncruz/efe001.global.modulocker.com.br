import type { AccountType } from '@/types/common'
import type { IResourceRef } from './resources'

export interface IProfileWithResources {
  id: string
  name: string
  description: string
  type: AccountType
  state: string
  resources: IResourceRef[]
}

export interface IProfileFormValues {
  name: string
  accountType: AccountType | ''
  description: string
  resources: string[]
}

export type SaveProfileResult =
  | { status: 'saved' }
  | { status: 'pending'; profileId?: string; error?: unknown }

export interface IProfileBasicPayload {
  id?: string
  name: string
  accountType: AccountType
  description: string
}
