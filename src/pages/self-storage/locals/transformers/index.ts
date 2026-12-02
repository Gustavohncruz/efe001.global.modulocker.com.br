import type {
  LocalDetail,
  LocalFormValues,
  LocalModulocker,
  LocalPayload,
  LocalResponse,
  OwnerModulockerItem,
  OwnerOperationItem,
} from '../types'

export interface SelectOption {
  label: string
  value: string
}

/* -------------------------------------------------------------------------- */
/*  Empresa (owner)                                                           */
/* -------------------------------------------------------------------------- */

/** Quebra a string "id_nome" do campo de empresa em { ownerId, ownerName }. */
export const parseOwner = (
  owner?: string
): { ownerId: string; ownerName: string } => {
  if (!owner) return { ownerId: '', ownerName: '' }
  const idx = owner.indexOf('_')
  if (idx === -1) return { ownerId: owner, ownerName: '' }
  return { ownerId: owner.slice(0, idx), ownerName: owner.slice(idx + 1) }
}

/** Monta o valor "id_nome" do campo de empresa a partir de id + nome. */
export const formatOwnerValue = (id?: string, name?: string): string =>
  id && name ? `${id}_${name}` : ''

/** Converte a lista de empresas em opções do Select ("id_nome"). */
export const toOwnerOptions = (
  owners?: { id: string; name: string }[]
): SelectOption[] =>
  owners?.map(({ id, name }) => ({
    label: name,
    value: formatOwnerValue(id, name),
  })) ?? []

/* -------------------------------------------------------------------------- */
/*  Endereço (CEP)                                                            */
/* -------------------------------------------------------------------------- */

export const ADDRESS_CEP_FIELDS = [
  'street',
  'neighborhood',
  'city',
  'uf',
] as const

export type AddressField = (typeof ADDRESS_CEP_FIELDS)[number]

/** Extrai do retorno do CEP apenas os campos de endereço preenchidos. */
export const getCepFilledFields = (
  info?: Partial<Record<AddressField, string>> | null
): Partial<Record<AddressField, string>> => {
  const filled: Partial<Record<AddressField, string>> = {}
  if (!info) return filled
  ADDRESS_CEP_FIELDS.forEach((field) => {
    if (info[field]) filled[field] = info[field]
  })
  return filled
}

/* -------------------------------------------------------------------------- */
/*  Modulockers (vínculo no formulário)                                       */
/* -------------------------------------------------------------------------- */

export interface ModulockerRow {
  modulocker: string
  description: string
  operation: string
}

export const EMPTY_MODULOCKER_ROW: ModulockerRow = {
  modulocker: '',
  description: '',
  operation: '',
}

/** Opções de operação para o Select. */
export const toOperationOptions = (
  operations: OwnerOperationItem[]
): SelectOption[] =>
  operations.map(({ id, name }) => ({ label: name, value: id }))

/** Modulockers ainda não vinculados, formatados como opções do Select. */
export const toAvailableModulockerOptions = (
  modulockerOptions: OwnerModulockerItem[],
  selected: LocalModulocker[]
): SelectOption[] =>
  modulockerOptions
    .filter((opt) => !selected.some(({ mlId }) => mlId === opt.id))
    .map((opt) => ({
      label: opt.serialNumber
        ? `${opt.serialNumber} - ${opt.description}`
        : opt.description,
      value: opt.id,
    }))

/** Valida a linha de inclusão de modulocker; retorna os erros por campo. */
export const validateModulockerRow = (
  row: ModulockerRow
): Partial<ModulockerRow> => {
  const errors: Partial<ModulockerRow> = {}
  if (!row.modulocker) errors.modulocker = 'Campo obrigatório'
  if (!row.description.trim()) errors.description = 'Campo obrigatório'
  if (!row.operation) errors.operation = 'Campo obrigatório'
  return errors
}

/** Monta um modulocker vinculado a partir da linha e das listas da empresa. */
export const buildLocalModulocker = (
  row: ModulockerRow,
  modulockerOptions: OwnerModulockerItem[],
  operations: OwnerOperationItem[]
): LocalModulocker => {
  const modulocker = modulockerOptions.find((opt) => opt.id === row.modulocker)
  const operation = operations.find((opt) => opt.id === row.operation)
  return {
    mlId: row.modulocker,
    modulocker: modulocker?.description ?? '',
    serialNumber: modulocker?.serialNumber ?? '',
    useElginPayment: modulocker?.useElginPayment ?? false,
    description: row.description.trim(),
    operationId: row.operation,
    operation: operation?.name ?? '',
  }
}

/* -------------------------------------------------------------------------- */
/*  Conversão response <-> formulário / payload                               */
/* -------------------------------------------------------------------------- */

/** Valores iniciais do formulário a partir do detalhe (ou vazios na inclusão). */
export const toLocalFormValues = (
  local?: LocalDetail,
  disabledFields: LocalFormValues['disabledFields'] = {}
): LocalFormValues => ({
  name: local?.name ?? '',
  owner: formatOwnerValue(local?.ownerId, local?.ownerName),
  zipcode: local?.address?.zipcode ?? '',
  street: local?.address?.street ?? '',
  number: local?.address?.number ?? '',
  complement: local?.address?.complement ?? '',
  neighborhood: local?.address?.neighborhood ?? '',
  city: local?.address?.city ?? '',
  uf: local?.address?.uf ?? '',
  maxConcurrentReservations: local?.maxConcurrentReservations ?? 0,
  modulockers: local?.modulockers ?? [],
  disabledFields,
})

/** Monta o payload de local a partir dos valores do formulário. */
export const toLocalPayload = (
  values: LocalFormValues,
  current?: LocalDetail
): LocalPayload => {
  const { ownerId, ownerName } = parseOwner(values.owner)
  return {
    id: current?.id ?? undefined,
    name: values.name,
    ownerId: ownerId || undefined,
    ownerName: ownerName || undefined,
    address: {
      id: current?.addressId ?? undefined,
      zipcode: values.zipcode,
      street: values.street,
      number: String(values.number),
      complement: values.complement,
      neighborhood: values.neighborhood,
      city: values.city,
      uf: values.uf,
    },
    addressInfo: '',
    maxConcurrentReservations: values.maxConcurrentReservations || 0,
    modulockers: values.modulockers ?? [],
  }
}

/* -------------------------------------------------------------------------- */
/*  Listagem                                                                  */
/* -------------------------------------------------------------------------- */

/** Rótulo do status do local. */
export const formatLocalStatus = (state?: string): string =>
  state === 'active' ? 'Ativo' : 'Inativo'

/** Locais selecionados (a partir dos ids marcados). */
export const getSelectedLocals = (
  list: LocalResponse[],
  selectedIds: string[]
): LocalResponse[] => list.filter((local) => selectedIds.includes(local.id))

/**
 * Regra do legado (`SelectedItems`): a ação em lote só é oferecida quando
 * **todos** os selecionados estão no mesmo estado — com seleção mista o
 * usuário confirmaria uma ação sobre menos registros do que marcou.
 */
export const areAllLocalsInState = (
  selected: LocalResponse[],
  state: string
): boolean =>
  selected.length > 0 && selected.every((local) => local.state === state)
