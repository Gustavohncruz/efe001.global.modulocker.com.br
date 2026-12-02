export type LifeState = 'active' | 'inactive'
export type ReferenceKind = 'ABERTA' | 'FECHADA'

export type ApprovalMode = 'MANUAL' | 'AUTOMATICA'
export interface IApprovalBySituation {
  firstAssociation: ApprovalMode
  unitAddition: ApprovalMode
  iddAddition: ApprovalMode
}
export interface IPolicyRules {
  app: { allowed: boolean; approval: IApprovalBySituation }
  whatsapp: { allowed: boolean; approval: IApprovalBySituation }
  admin: { allowed: boolean }
  file: { allowed: boolean }
  profileEditAllowed: boolean
}

export type ReferenceFieldKind = 'NUMERICO' | 'ALFANUMERICO'
export interface IReferenceField {
  label: string | null
  kind: ReferenceFieldKind
  stripLeadingZeros: boolean
  prefix: string | null
}

export interface ICondoPolicySummary {
  id: string
  code: number
  name: string
  state: LifeState
  rules: IPolicyRules
}
export type ICondoPolicy = ICondoPolicySummary

export interface IDeliveryCategory {
  id: string
  code: number
  name: string
  state: LifeState
  referenceKind: ReferenceKind
  referenceFields: IReferenceField[]
  policyId: string | null
  kindValueIds: string[]
  unitPaths: string[]
  serialNumbers: string[]
}

export type DeliveryUnitAction = 'CADASTRO' | 'INATIVACAO' | 'REATIVACAO' | 'SUCESSAO'
export interface IDeliveryUnit {
  id: string
  categoryId: string
  kindValueId: string | null
  path: string
  reference: string
  state: LifeState
  successorId: string | null
  lastEvent: { action: DeliveryUnitAction; reason: string | null; changedBy: string | null; at: string } | null
}

export interface IScopeModulocker {
  serialNumber: string
  description: string | null
  installationPoint: string | null
  state: LifeState
}

export interface IDeliveryCategories {
  at: string | null
  policies: ICondoPolicySummary[]
  categories: IDeliveryCategory[]
  modulockers: IScopeModulocker[]
  units: IDeliveryUnit[]
  usedKindValueIds: string[]
}

export type CategoryHistoryKind = 'CATEGORIA' | 'UNIDADES' | 'ESCOPO' | 'POLITICA' | 'UNIDADE'

export interface ICategoryHistoryEntry {
  at: string
  kind: CategoryHistoryKind
  description: string
  changedBy: string | null
}
export interface IDeliveryCategoryItem {
  id?: string
  name: string
  referenceKind: ReferenceKind
  referenceFields?: IReferenceField[]
  state: LifeState
  policyId: string | null
  kindValueIds: string[]
  serialNumbers: string[]
}

export interface IModulockerInstallation {
  serialNumber: string
  installationPoint: string | null
}

export interface IPreRegisterUnits {
  categoryId: string
  parentKindValueId: string
  units: { values: string[] }[]
  state: LifeState
  reason: string
}

export interface IDeliveryCategoryFormValues {
  name: string
  referenceKind: ReferenceKind
  referenceFields: { label: string; kind: ReferenceFieldKind; stripLeadingZeros: boolean; prefix: string }[]
  policyId: string
  lifeState: LifeState
}

export interface ICondoPolicyFormValues {
  name: string
  lifeState: LifeState
  rules: IPolicyRules
}

export interface IPreRegisterUnitsFormValues {
  parentId: string
  text: string
  unitState: LifeState
  reason: string
}

