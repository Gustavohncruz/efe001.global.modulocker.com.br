/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import { toSearchBody } from '@/services/mlsw/to-search-body'
import type {
  ILegacyPendingDecidePayload,
  ILegacyPendingUser,
  IResidentApprovalItem,
  ILegacyUserRow,
  IResidentListItem,
  ILegacyUserDetails,
  ILegacyUserSearchResult,
  ILegacyUserUpdate
} from '@/pages/condominiums/types'
import type { CustomSWRConfiguration } from '@/types/common'

const BASE = '/condo-admin/users'

const STATE_BY_STATUS: Record<string, string> = {
  Active: '0',
  Blocked: '3',
  WaitingAgreement: '4'
}

const STATUS_BY_STATE: Record<number, string> = {
  0: 'Active',
  3: 'Blocked',
  4: 'WaitingAgreement'
}

const ATTRIBUTE_BY_RESIDENT: Record<string, string> = {
  residentCondoId: 'condoId',
  residentName: 'name',
  residentCreatedAt: 'updatedAt',
  unit: 'unit'
}

const ORDER_BY_RESIDENT: Record<string, string> = {
  residentName: 'name',
  residentCreatedAt: 'updatedAt',
  residentStatus: 'state'
}

export const LEGACY_ORDERABLE_ATTRIBUTES = new Set(
  Object.keys(ORDER_BY_RESIDENT)
)

/**
 * @param phone o que foi digitado no filtro, com ou sem DDI
 * @returns só dígitos, com o 55 na frente quando veio só DDD + número — o
 * ews027 compara o telefone por igualdade
 */
const legacyPhone = (phone: unknown) => {
  const digits = String(phone ?? '').replace(/\D/g, '')
  return digits.length === 10 || digits.length === 11 ? `55${digits}` : digits
}

/**
 * @param filters filtros ativos da tela de destinatários, no vocabulário da
 * plataforma nova
 * @returns os mesmos filtros no vocabulário do `condo-admin/users/search`; o
 * que o legado não conhece (complementos, status sem par) fica de fora
 */
export const toLegacyUserFilters = (filters: Record<string, any> = {}) => {
  const result: Record<string, any> = {}

  Object.entries(filters).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return

    const order = key.match(/^order\[(asc|desc)\]$/)
    if (order) {
      const attribute = ORDER_BY_RESIDENT[String(value)]
      if (attribute) result[key] = attribute
      return
    }

    const clause = key.match(/^([\w.]+)\[(\w+)\]$/)
    if (!clause) {
      result[key] = value
      return
    }

    const [, attribute, operator] = clause

    if (attribute === 'residentStatus') {
      const states = String(value)
        .split(',')
        .map((status) => STATE_BY_STATUS[status])
        .filter(Boolean)
      if (!states.length) return
      if (states.length === 1) result['state[eq]'] = states[0]
      else result['state[in]'] = states.join(',')
      return
    }

    if (attribute === 'residentPhone') {
      const phone = legacyPhone(value)
      if (phone) result['phone[eq]'] = phone
      return
    }

    const legacyAttribute = ATTRIBUTE_BY_RESIDENT[attribute]
    if (legacyAttribute) result[`${legacyAttribute}[${operator}]`] = value
  })

  return result
}

/**
 * @returns a linha no formato do card de destinatário; o `accountId` fica
 * vazio porque no legado não há grupo
 */
export const toResidentListItem = (row: ILegacyUserRow): IResidentListItem => ({
  id: row.id,
  createdAt: '',
  updatedAt: row.updatedAt,
  state: row.state === 0 ? 'active' : 'inactive',
  name: row.name,
  phone: row.phone,
  isHandicap: false,
  receiveOnlyOnHandiBoxes: false,
  isIfoodUser: false,
  legacySynched: false,
  accountId: '',
  condoId: row.condoId,
  condoName: row.condoDescription,
  status: STATUS_BY_STATE[row.state] ?? String(row.state),
  units: [],
  platform: 'legacy',
  unitText: row.unit,
  legacy: {
    state: row.state,
    modulocker: row.mcmDescription || row.mlSN,
    activated: row.activated
  }
})

/**
 * @param params filtros já no vocabulário do ews027 (`condoId`, `state`,
 * `name`, `phone`, `unit`, `updatedAt`)
 */
export const useSearchLegacyUsersService = (params: Record<string, any>) => {
  const { data, mutate, ...rest } = useMutate(`${BASE}/search`, 'POST')

  const searchLegacyUsers = async () =>
    (await mutate({ data: toSearchBody(params) })) as
      | ILegacyUserSearchResult
      | undefined

  return {
    data: data as ILegacyUserSearchResult,
    mutate: searchLegacyUsers,
    ...rest
  }
}

export const useGetLegacyUserDetailsService = (
  id?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/details/${id}` },
    undefined,
    { enabled: Boolean(id), ...options }
  )

  return { data: data as ILegacyUserDetails, ...rest }
}

export const usePatchLegacyUserService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'PATCH')

  const patchLegacyUser = async (id: string, data: ILegacyUserUpdate) =>
    (await mutate({ url: `${BASE}/${id}`, data })) as
      | ILegacyUserDetails
      | undefined

  return { mutate: patchLegacyUser, ...rest }
}

export const usePostLegacyUserSendService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'POST')

  const postLegacyUserSend = async (id: string) =>
    await mutate({ url: `${BASE}/${id}/send`, data: {} })

  return { mutate: postLegacyUserSend, ...rest }
}

/**
 * @param blocked vale para a conta inteira no legado, não só para `condoId`
 */
export const usePostLegacyUserBlockService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'POST')

  const postLegacyUserBlock = async (
    id: string,
    condoId: string,
    blocked: boolean
  ) =>
    await mutate({
      url: `${BASE}/${id}/${blocked ? 'block' : 'unblock'}`,
      data: { condoId }
    })

  return { mutate: postLegacyUserBlock, ...rest }
}

export const toLegacyApprovalItem = (
  user: ILegacyPendingUser
): IResidentApprovalItem => ({
  id: user.id,
  platform: 'legacy',
  name: user.name,
  phone: user.phone,
  unit: user.unit,
  waiting: user.state === 4,
  updatedAt: user.updatedAt,
  residents: []
})

export const useGetLegacyUsersPendingService = (
  condoId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/pending`, params: { condoId } },
    undefined,
    { enabled: Boolean(condoId), ...options }
  )

  return { data: data as ILegacyPendingUser[], ...rest }
}

/**
 * @param data `approve: false` apaga o usuário do legado, a conta inteira
 */
export const usePostLegacyUsersPendingDecideService = () => {
  const { mutate, ...rest } = useMutate(`${BASE}/pending/decide`, 'POST')

  const postLegacyPendingDecide = async (data: ILegacyPendingDecidePayload) =>
    await mutate({ data })

  return { mutate: postLegacyPendingDecide, ...rest }
}
