import type { PaginationInfo } from '@/types/common'
import type { UiSettings } from '@/constants/ui-settings'

export interface IResourceRef {
  id: string
  name: string
}

export interface ISystemRole {
  id: string
  name: string
  description: string
}

export interface IResourceSummary {
  id: string
  name: string
  description: string
  state: string
  parent: IResourceRef | null
  counts: { routes: number; pages: number; roles: number }
  uiSettingsGroups: string[]
  profiles: number
  children: number
}

export interface IResourceListResponse {
  info: PaginationInfo
  data: IResourceSummary[]
}

export interface IResourceRoute {
  id: string
  service: string
  method: string
  path: string
  removed: boolean
}

export interface IResourcePage {
  id: string
  name: string
  path: string
}

type Inherited<T> = T & { from: IResourceRef }

export interface IResourceDetail {
  id: string
  name: string
  description: string
  state: string
  parent: IResourceRef | null
  routes: IResourceRoute[]
  pages: IResourcePage[]
  roles: ISystemRole[]
  uiSettings: UiSettings | null
  inherited: {
    routes: Inherited<IResourceRoute>[]
    pages: Inherited<IResourcePage>[]
    roles: Inherited<ISystemRole>[]
  }
}

export interface IResourcePayload {
  name: string
  description: string
  parentId: string | null
  routes: string[]
  pages: string[]
  roles: string[]
  uiSettings: UiSettings | null
}

export interface IResourceFormValues {
  name: string
  description: string
  parentId: string
  routes: string[]
  pages: string[]
  roles: string[]
  uiSettings: UiSettings
}

export interface IReferenceConflict {
  kind: 'profile' | 'resource' | 'account' | 'managedProfile'
  name: string
}

export interface IUiSettingsConflict {
  profile: string
  group: string
  resources: string[]
}

export interface IResourceTransferItem {
  name: string
  description: string
  parent: string | null
  routes: string[]
  pages: string[]
  roles: string[]
  uiSettings: UiSettings | null
}

export interface IResourcesTransferFile {
  version: 1
  resources: IResourceTransferItem[]
}
