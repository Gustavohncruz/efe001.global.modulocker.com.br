import type {
  ILegacyMaintenanceAddressPatch,
  ILegacyMaintenanceDeliveryPatch,
  ILegacyMaintenanceModulocker,
  ILegacyMaintenanceModulockerPatch
} from '@/pages/legacy/types'

export interface MaintenanceComplement {
  typeId: number
  name: string
  originalId: number | null
}

export interface MaintenanceDraft {
  owner: { cnpj: string }
  address: {
    street: string
    number: string
    district: string
    zipCode: string
    cityId: string
  }
  modulocker: {
    condoDescription: string
    integratorId: string
    description: string
    statusId: string
    automaticApprove: boolean
    serialNumber: string
    cahtaValidityMinutes: string
    allowHandicap: boolean
    protobufferId: string
  }
  delivery: {
    deliverer: string
    regularDeliveryMode: string
    viewQrCode: boolean
  }
  complements: MaintenanceComplement[]
  boxes: { tag: number; parameterId: string }[]
}

export type MaintenanceArea = keyof MaintenanceDraft

export const cloneDraft = (draft: MaintenanceDraft): MaintenanceDraft =>
  JSON.parse(JSON.stringify(draft))

const text = (value?: string | number | null) =>
  value === null || value === undefined ? '' : String(value)

const digits = (value: string) => value.replace(/\D/g, '')

const toInt = (value: string) => (value === '' ? undefined : Number(value))

const definedEntries = <T extends object>(entries: [string, unknown][]) => {
  const kept = entries.filter(([, value]) => value !== undefined)
  return kept.length ? (Object.fromEntries(kept) as T) : null
}

export const sortedModules = (data: ILegacyMaintenanceModulocker) =>
  [...(data.modules ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

export const toDraft = (
  data: ILegacyMaintenanceModulocker
): MaintenanceDraft => ({
  owner: { cnpj: text(data.owner?.cnpj) },
  address: {
    street: text(data.address?.street),
    number: text(data.address?.number),
    district: text(data.address?.district),
    zipCode: text(data.address?.zipCode),
    cityId: text(data.address?.city?.id)
  },
  modulocker: {
    condoDescription: text(data.condo?.description),
    integratorId: text(data.condo?.integrator?.id),
    description: text(data.description),
    statusId: text(data.status?.id),
    automaticApprove: !!data.automaticApprove,
    serialNumber: text(data.serialNumber),
    cahtaValidityMinutes: text(data.cahtaValidityMinutes),
    allowHandicap: !data.blockHandicap,
    protobufferId: text(data.protobuffer?.id)
  },
  delivery: {
    deliverer: text(data.deliverySettings?.deliverer?.value),
    regularDeliveryMode: text(
      data.deliverySettings?.regularDeliveryMode?.value
    ),
    viewQrCode: !!data.deliverySettings?.viewQrCode
  },
  complements: [...(data.complementTypes ?? [])]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((type) => ({
      typeId: Number(type.id),
      name: text(type.name),
      originalId: Number(type.id)
    })),
  boxes: sortedModules(data).flatMap((module) =>
    (module.boxes ?? []).map((box) => ({
      tag: box.tag,
      parameterId: text(box.parameter?.id)
    }))
  )
})

const changed = <T extends Record<string, string | boolean>>(
  base: T,
  next: T
) =>
  (Object.keys(next) as (keyof T)[]).filter(
    (key) => String(base[key]) !== String(next[key])
  )

/**
 * @param base o endereço como veio do banco
 * @param next o endereço do formulário; CEP comparado só pelos dígitos
 * @returns os campos alterados no formato do `PATCH /address`, ou `null`
 */
export const addressChanges = (
  base: MaintenanceDraft['address'],
  next: MaintenanceDraft['address']
): ILegacyMaintenanceAddressPatch | null => {
  const keys = changed(
    { ...base, zipCode: digits(base.zipCode) },
    { ...next, zipCode: digits(String(next.zipCode)) }
  )
  return definedEntries<ILegacyMaintenanceAddressPatch>(
    keys.map((key): [string, unknown] => {
      const value = String(next[key])
      if (key === 'cityId') return [key, toInt(value)]
      if (key === 'zipCode') return [key, digits(value)]
      return [key, value]
    })
  )
}

export const ownerPatch = (base: MaintenanceDraft, next: MaintenanceDraft) =>
  digits(base.owner.cnpj) === digits(next.owner.cnpj)
    ? null
    : { cnpj: digits(next.owner.cnpj) }

export const addressPatch = (base: MaintenanceDraft, next: MaintenanceDraft) =>
  addressChanges(base.address, next.address)

const MODULOCKER_INTS = [
  'statusId',
  'cahtaValidityMinutes',
  'protobufferId'
] as const

export const modulockerPatch = (
  base: MaintenanceDraft,
  next: MaintenanceDraft
): ILegacyMaintenanceModulockerPatch | null => {
  const keys = changed(base.modulocker, next.modulocker)
  return definedEntries<ILegacyMaintenanceModulockerPatch>(
    keys.map((key): [string, unknown] => {
      const value = next.modulocker[key]
      if (key === 'allowHandicap') return ['blockHandicap', !value]
      if (key === 'automaticApprove') return [key, !!value]
      if (key === 'integratorId')
        return [key, value === '' ? null : Number(value)]
      if ((MODULOCKER_INTS as readonly string[]).includes(key))
        return [key, toInt(String(value))]
      return [key, value]
    })
  )
}

export const deliveryPatch = (
  base: MaintenanceDraft,
  next: MaintenanceDraft
): ILegacyMaintenanceDeliveryPatch | null => {
  const keys = changed(base.delivery, next.delivery)
  return definedEntries<ILegacyMaintenanceDeliveryPatch>(
    keys.map((key): [string, unknown] => {
      const value = next.delivery[key]
      return [key, key === 'viewQrCode' ? !!value : toInt(String(value))]
    })
  )
}

export const complementOperations = (
  base: MaintenanceDraft,
  next: MaintenanceDraft
) => {
  const kept = new Set(next.complements.map((item) => item.originalId))
  const removed = base.complements
    .filter((item) => !kept.has(item.typeId))
    .map((item) => item.typeId)
  const added = next.complements.filter((item) => item.originalId === null)
  const expected = [
    ...base.complements
      .filter((item) => !removed.includes(item.typeId))
      .map((item) => item.typeId),
    ...added.map((item) => item.typeId)
  ]
  const finalOrder = next.complements.map((item) => item.typeId)
  const reorder = finalOrder.some((typeId, index) => typeId !== expected[index])
  return { removed, added, order: reorder ? finalOrder : null }
}

export const boxChanges = (base: MaintenanceDraft, next: MaintenanceDraft) =>
  next.boxes
    .filter(
      (box) =>
        box.parameterId !== '' &&
        base.boxes.find((item) => item.tag === box.tag)?.parameterId !==
          box.parameterId
    )
    .map((box) => ({ tag: box.tag, parameterId: Number(box.parameterId) }))

export const isDirty = (base: MaintenanceDraft, next: MaintenanceDraft) => {
  const complements = complementOperations(base, next)
  return (
    !!ownerPatch(base, next) ||
    !!addressPatch(base, next) ||
    !!modulockerPatch(base, next) ||
    !!deliveryPatch(base, next) ||
    !!(
      complements.removed.length ||
      complements.added.length ||
      complements.order
    ) ||
    boxChanges(base, next).length > 0
  )
}
