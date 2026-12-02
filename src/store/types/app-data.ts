import type {
  IBrokerAccess,
  ILoginPage,
  ILoginResponse,
} from '@/pages/authentication/types'
import type { AccountType } from '@/types/common'
import type { UiSettings } from '@/constants/ui-settings'

export type AccountSwitchStatus = 'idle' | 'switching' | 'switched'

export type AppDataStore = {
  tk: string | null
  rtk: string | null
  cfg: IBrokerAccess | null
  pages: ILoginPage[]
  endpoints: string[]
  roles: string[]
  uiSettings: UiSettings
  accountType: AccountType | null
  accountSwitch: AccountSwitchStatus
  setAppData: (value: ILoginResponse | null) => void
  setAccountSwitch: (value: AccountSwitchStatus) => void
}
