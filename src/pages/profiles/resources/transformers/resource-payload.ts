import { toUiSettingsPayload } from '@/helpers/ui-settings'
import type { IResourceFormValues, IResourcePayload } from '../../types'

/**
 * @param values valores do formulário; `parentId` vazio é resource sem pai
 * @returns o corpo que o `POST`/`PUT` de resources aceita
 */
export const toResourcePayload = (
  values: IResourceFormValues
): IResourcePayload => ({
  name: values.name.trim(),
  description: values.description.trim(),
  parentId: values.parentId || null,
  routes: values.routes,
  pages: values.pages,
  roles: values.roles,
  uiSettings: toUiSettingsPayload(values.uiSettings)
})
