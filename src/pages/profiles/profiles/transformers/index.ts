import type { AccountType } from '@/types/common'
import type { IProfileBasicPayload, IProfileFormValues } from '../../types'

/**
 * @param values valores já validados pelo schema; `accountType` vazio não chega aqui
 * @returns os dados básicos que o `/profiles` aceita, sem os resources
 */
export const toProfilePayload = (
  values: IProfileFormValues
): IProfileBasicPayload => ({
  name: values.name.trim(),
  accountType: values.accountType as AccountType,
  description: values.description.trim()
})
