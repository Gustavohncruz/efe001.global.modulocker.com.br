import { formatPhone } from '@/utils'
import { ADMIN_STATES } from '../../types'
import type { AdminFormValues, AdminInviteData, AdminResponse } from '../../types'

/** Rótulo do status do administrador. */
export const formatAdminStatus = (state?: string): string => {
  if (state === ADMIN_STATES.ACTIVE) return 'Ativo'
  if (state === ADMIN_STATES.LOCKED) return 'Bloqueado'
  return 'Inativo'
}

/** Telefone formatado para exibição. */
export const formatAdminPhone = (phone?: string): string =>
  phone ? formatPhone(phone) || '-' : '-'

/** Rótulo do perfil exibido na listagem. */
export const formatAdminProfile = (type?: string): string =>
  type ? type.toUpperCase() : '-'

/** Remove o DDI 55 do telefone, retornando apenas os dígitos locais. */
const stripCountryCode = (phone?: string): string => {
  const digits = (phone ?? '').replace(/\D/g, '')
  return digits.startsWith('55') && (digits.length === 12 || digits.length === 13)
    ? digits.slice(2)
    : digits
}

/** Valores do formulário a partir do detalhe (ou vazios na inclusão). */
export const toAdminFormValues = (admin?: AdminResponse): AdminFormValues => ({
  owner: admin?.accounts?.[0]?.ownerId ?? '',
  name: admin?.name ?? '',
  profile: admin?.accounts?.[0]?.profileId ?? '',
  phone: stripCountryCode(admin?.phone),
  email: admin?.email ?? '',
})

/** Payload do convite a partir dos valores do formulário. */
export const toAdminInvitePayload = (
  values: AdminFormValues
): AdminInviteData => ({
  owner: values.owner || undefined,
  name: values.name,
  phone: `55${values.phone.replace(/\D/g, '')}`,
  profile: values.profile,
  email: values.email || undefined,
})
