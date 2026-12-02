import { createContext, useContext } from 'react'
import { formatPhone } from '@/utils'
import { RESIDENT_REGISTER_TEXTS as T } from '../constants/texts'
import type {
  IResidentInfo,
  IResidentInfoResident,
  IResidentPayload
} from '@/pages/condominiums/types'

// ---------------------------------------------------------------------------
// Modelo de UI e tipos auxiliares
// ---------------------------------------------------------------------------

export type WppAccountKind = IResidentInfo['wppAccount']['kind']

export type DeliveryMode = 'preferential' | 'exclusive'

export interface Resident {
  // Identidade local (chave de lista, edição, remoção). Sempre presente,
  // gerada no cliente para quem ainda não existe no back.
  id: string
  // Id do destinatário no back, presente só em quem veio do response — é o
  // que vai no payload para o back atualizar em vez de criar.
  savedId?: string
  name: string
  // Unidade habitacional dinâmica: fieldId (kindId) -> valor preenchido
  // (id da opção nos campos de lista, texto livre nos campos do tipo text).
  unit: Record<string, string>
  pcd: boolean
  accessibleDelivery: DeliveryMode
  ifood: boolean
}

// Opção de um campo de lista. `label` é o que o usuário vê e traz o nome do
// campo junto (ex.: "Bloco A"); `raw` é o valor puro da opção (ex.: "A"), que é
// o que o back grava e devolve — e portanto o que vai no payload.
export interface UnitOption {
  value: string
  label: string
  raw: string
}

// Campo da unidade habitacional, montado a partir do buildingInfo. Quando
// `isText`, mostra um campo de texto; caso contrário, uma lista de `options`.
export interface UnitField {
  id: string
  label: string
  isText: boolean
  options: UnitOption[]
}

export interface RegisterInfo {
  // Id do cadastro no back, quando o response já traz um.
  id: string
  // Tipo da conta de WhatsApp: 'Phone' já é um número; 'WppAccount' exige que o
  // usuário informe um telefone antes de cadastrar destinatários.
  wppKind: WppAccountKind
  phone: string
  // Telefone da conta sem formatação, usado no payload quando kind === 'Phone'.
  accountPhone: string
  condoName: string
  condoAddress: string
  // Campos da unidade habitacional, dinâmicos conforme o buildingInfo.
  unitFields: UnitField[]
}

const EMPTY_REGISTER_INFO: RegisterInfo = {
  id: '',
  wppKind: 'Phone',
  phone: '',
  accountPhone: '',
  condoName: '',
  condoAddress: '',
  unitFields: []
}

// ---------------------------------------------------------------------------
// Contexto com os dados do cadastro (vindos do useGetInfo): telefone,
// condomínio e as opções de Bloco/Torre. Fica disponível para todos os
// componentes (cabeçalho, formulário e cartões) sem prop drilling.
// ---------------------------------------------------------------------------

const RegisterInfoContext = createContext<RegisterInfo>(EMPTY_REGISTER_INFO)

export const RegisterInfoProvider = RegisterInfoContext.Provider

export const useRegisterInfo = () => useContext(RegisterInfoContext)

// ---------------------------------------------------------------------------
// Utilitários
// ---------------------------------------------------------------------------

// Acrescenta opacidade (0..1) a uma cor hexadecimal (#RRGGBB) — usado nas
// badges/etiquetas tingidas dos cartões.
export const alpha = (hex: string, opacity: number) => {
  const value = Math.round(Math.min(Math.max(opacity, 0), 1) * 255)
  const suffix = value.toString(16).padStart(2, '0')
  return `${hex}${suffix}`
}

const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`

export const createResident = (): Resident => ({
  id: newId(),
  name: '',
  unit: {},
  pcd: false,
  accessibleDelivery: 'preferential',
  ifood: false
})

export const labelFor = (options: UnitOption[], value: string) =>
  options.find((o) => o.value === value)?.label ?? ''

// Valor puro da opção selecionada — o que o back espera receber, sem o nome do
// campo que o `label` acrescenta só para exibição.
const rawFor = (options: UnitOption[], value: string) =>
  options.find((o) => o.value === value)?.raw ?? ''

// Inverso do rawFor: o back grava/devolve o valor puro da opção (ex.: "102") e
// a UI precisa do id correspondente. Campos de texto usam o valor como veio.
const unitValueId = (field: UnitField, value: string) =>
  field.isText
    ? value
    : (field.options.find((o) => o.raw === value)?.value ?? '')

// Rótulo de um valor da unidade: o texto em si (campos text) ou o label da
// opção selecionada (campos de lista).
const unitValueLabel = (field: UnitField, value: string) =>
  field.isText ? value : labelFor(field.options, value)

// Resumo da unidade: "Bloco A · Torre 2 · Apt 34".
export const unitSummary = (resident: Resident, unitFields: UnitField[]) =>
  unitFields
    .map((field) => unitValueLabel(field, resident.unit[field.id] ?? ''))
    .filter(Boolean)
    .join(' · ')

export const deliveryLabel = (mode: DeliveryMode) =>
  mode === 'exclusive'
    ? T.recipientCard.deliveryExclusive
    : T.recipientCard.deliveryPreferential

// Um destinatário é válido quando tem nome e todos os campos da unidade
// habitacional preenchidos.
export const isResidentValid = (resident: Resident, unitFields: UnitField[]) =>
  resident.name.trim().length > 0 &&
  unitFields.every(
    (field) => (resident.unit[field.id] ?? '').trim().length > 0
  )

// Considera válido quando o telefone tem ao menos DDD + número (>= 10 dígitos).
export const isPhoneValid = (value: string) =>
  value.replace(/\D/g, '').length >= 10

// ---------------------------------------------------------------------------
// Mapeamentos response → UI
// ---------------------------------------------------------------------------

// Monta o RegisterInfo do contexto a partir do response do useGetInfo.
export const buildRegisterInfo = (info?: IResidentInfo): RegisterInfo => ({
  id: info?.id ?? '',
  wppKind: info?.wppAccount?.kind ?? 'Phone',
  // Quando a conta de WhatsApp é do tipo Phone, o `value` é um número e precisa
  // ser formatado; nos demais casos usamos o valor como veio.
  phone:
    info?.wppAccount?.kind === 'Phone'
      ? formatPhone(info?.wppAccount?.value ?? '')
      : (info?.wppAccount?.value ?? ''),
  accountPhone:
    info?.wppAccount?.kind === 'Phone' ? (info?.wppAccount?.value ?? '') : '',
  condoName: info?.condo?.name ?? '',
  condoAddress: info?.condo?.address ?? '',
  // Cada campo do buildingInfo vira um campo da unidade: texto quando
  // `type === 'text'`, senão uma lista com as opções (`values`).
  unitFields: (info?.buildingInfo ?? []).map((field) => ({
    id: field.id,
    label: field.value,
    isText: field.type === 'text',
    // O rótulo exibido junta o nome do campo com o valor da opção ("Bloco A");
    // `raw` guarda o valor puro para o payload e para casar com o back.
    options: (field.values ?? []).map((v) => ({
      value: v.id,
      label: `${field.value} ${v.value}`,
      raw: v.value
    }))
  }))
})

// Mapeia um destinatário vindo do serviço para o modelo de UI. Precisa dos
// unitFields porque o back devolve o rótulo da opção enquanto a UI trabalha com
// o id dela. O `accessibleDelivery` não existe no response: é derivado de
// receiveOnlyOnHandiBoxes.
export const toResident = (
  r: IResidentInfoResident,
  unitFields: UnitField[]
): Resident => ({
  id: r.id ?? newId(),
  savedId: r.id,
  name: r.name ?? '',
  unit: Object.fromEntries(
    (r.unit ?? [])
      .map((u) => {
        const field = unitFields?.find((f) => f.id === u.kindId)
        return [u.kindId, field ? unitValueId(field, u.value) : ''] as const
      })
      // Descarta o que não casou com o buildingInfo atual (campo ou opção
      // removida), para o usuário reescolher em vez de ver um valor inválido.
      .filter(([, value]) => value)
  ),
  pcd: Boolean(r.isHandi),
  accessibleDelivery: r.receiveOnlyOnHandiBoxes ? 'exclusive' : 'preferential',
  ifood: Boolean(r.isIfoodUser)
})

export const toResidents = (
  list: IResidentInfoResident[] | undefined,
  unitFields: UnitField[]
): Resident[] => (list ?? []).map((r) => toResident(r, unitFields))

// Absorve no estado da tela os ids gerados pelo back no envio. Quem já tinha
// `savedId` mantém o seu; os ids do response que ainda não pertencem a ninguém
// são distribuídos, na ordem, para os destinatários criados agora (que foram no
// payload sem id). A correlação é por sobra e não por índice para não trocar
// ids de lugar caso o back devolva a lista em outra ordem.
export const applySavedIds = (
  residents: Resident[],
  saved: IResidentInfoResident[] | undefined
): Resident[] => {
  const known = new Set(residents.map((r) => r.savedId).filter(Boolean))

  const unassigned = (saved ?? [])
    .map((r) => r.id)
    .filter((id): id is string => Boolean(id) && !known.has(id))

  let next = 0

  return residents.map((r) => {
    if (r.savedId) return r
    const savedId = unassigned[next]
    if (!savedId) return r
    next += 1
    return { ...r, savedId }
  })
}

// Retrato do que seria enviado ao back (destinatários + telefone incluído),
// usado para saber se o cadastro mudou desde o último estado gravado. A
// identidade local (`id`) fica de fora por não fazer parte do cadastro.
export const residentsSnapshot = (residents: Resident[], addedPhone: string) =>
  JSON.stringify({
    phone: addedPhone,
    residents: residents.map((r) => ({
      savedId: r.savedId,
      name: r.name,
      pcd: r.pcd,
      accessibleDelivery: r.accessibleDelivery,
      ifood: r.ifood,
      // A ordem em que os campos da unidade foram preenchidos muda a ordem das
      // chaves do objeto, mas não muda o cadastro: serializa ordenado para não
      // acusar alteração onde não houve.
      unit: Object.keys(r.unit)
        .sort()
        .map((fieldId) => [fieldId, r.unit[fieldId]])
    }))
  })

// Normaliza um telefone para o formato E.164 exigido pelo back
// (+5511999990000). Números com até 11 dígitos são tratados como nacionais (BR)
// e ganham o DDI 55.
const toE164 = (value: string) => {
  const digits = value.replace(/\D/g, '')
  if (!digits) return ''
  const withCountry = digits.length >= 12 ? digits : `55${digits}`
  return `+${withCountry}`
}

// Monta o payload (IResidentPayload) enviado no PUT do cadastro. `phone` já deve
// ser o número escolhido (conta do tipo Phone ou o informado pelo usuário) e é
// normalizado para E.164. Os ids (do cadastro e de cada destinatário) só entram
// quando existem — quem foi criado agora na tela vai sem id, para o back criar
// em vez de atualizar.
export const buildResidentPayload = (
  id: string,
  phone: string,
  residents: Resident[],
  unitFields: UnitField[]
): IResidentPayload => ({
  ...(id && { id }),
  phone: toE164(phone),
  residents: residents.map((r) => ({
    ...(r.savedId && { id: r.savedId }),
    name: r.name.trim(),
    unit: unitFields
      .map((field) => {
        const selected = (r.unit[field.id] ?? '').trim()
        // Campos de lista guardam o id da opção; o back espera o valor puro dela
        // (sem o nome do campo que o rótulo exibido acrescenta).
        const value = field.isText ? selected : rawFor(field.options, selected)
        return { kindId: field.id, value }
      })
      .filter((u) => u.kindId && u.value),
    isHandi: r.pcd,
    // "Como entregar as encomendas?": preferencial => false, exclusivo => true.
    receiveOnlyOnHandiBoxes: r.accessibleDelivery === 'exclusive',
    isIfoodUser: r.ifood
  }))
})
