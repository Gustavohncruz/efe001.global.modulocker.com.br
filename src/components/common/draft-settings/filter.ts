import type { KeyValue } from '@/types/common'

export interface SettingItem extends KeyValue {
  description?: string
  type?: string
  enumValues?: string[]
  label?: string
  rows?: number
  readOnly?: boolean
}

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

/** Linhas que correspondem à busca, por chave, rótulo ou descrição, sem
 * diferenciar acento nem caixa. */
export const filterSettings = <T extends KeyValue>(list: T[], search = '') => {
  const term = normalize(search.trim())
  if (!term) return list
  return list.filter((item) => {
    const setting = item as unknown as SettingItem
    return [setting.key, setting.label, setting.description].some(
      (text) => text && normalize(text).includes(term)
    )
  })
}
