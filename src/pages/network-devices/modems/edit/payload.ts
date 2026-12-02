import type {
  ICreateModemPayload,
  IModem,
  IUpdateModemPayload
} from '../../types'

export type EditModemValues = ICreateModemPayload & { model: string }

/** Campo esvaziado vai como `null`: ausente, o backend manteria o valor antigo. */
const orNull = (value?: string) => value?.trim() || null

/**
 * @param values o formulário da edição
 * @param modem o cadastro como foi carregado
 * @returns o corpo do `PUT`; a APN e a credencial só vão quando mudam, porque alterá-las
 *   manda o aparelho rebuscar as settings, e o aviso espera a resposta dele
 */
export const toUpdatePayload = (
  values: EditModemValues,
  modem?: Pick<IModem, 'apn' | 'apnUser'>
): IUpdateModemPayload => {
  const { hasApnCredentials, site_id, apn_user, apn_password, ...fields } =
    values

  const apn = orNull(fields.apn)
  const credentials = !!apn && !!hasApnCredentials
  const user = apn_user?.trim()

  return {
    description: fields.description?.trim(),
    model: fields.model,
    site_id: site_id || null,
    operator: orNull(fields.operator),
    line: orNull(fields.line),
    ...(apn !== (modem?.apn || null) ? { apn } : {}),
    ...(credentials
      ? {
          ...(user !== modem?.apnUser ? { apn_user: user } : {}),
          ...(apn_password ? { apn_password } : {})
        }
      : modem?.apnUser
        ? { apn_user: null }
        : {})
  }
}
