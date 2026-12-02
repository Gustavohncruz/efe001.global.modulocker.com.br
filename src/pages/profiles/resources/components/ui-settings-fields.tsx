import { useFormikContext } from 'formik'
import { IconAdjustments } from '@tabler/icons-react'
import { FormTitle, Input, Select, Switch } from '@/components/form'
import {
  UI_SETTINGS_GROUPS,
  type UiSettingsField
} from '@/constants/ui-settings'
import type { IResourceFormValues } from '../../types'

/**
 * @param groupKey grupo do catálogo
 * @param field campo do grupo
 * @returns o campo de formulário do tipo declarado no catálogo
 */
const renderField = (groupKey: string, field: UiSettingsField) => {
  const name = `uiSettings.${groupKey}.${field.name}`

  switch (field.type) {
    case 'boolean':
      return <Switch key={name} name={name} label={field.label} />
    case 'number':
      return (
        <Input
          key={name}
          name={name}
          label={field.label}
          type="number"
          min={field.min}
          max={field.max}
          required
        />
      )
    case 'select':
      return (
        <Select
          key={name}
          name={name}
          label={field.label}
          options={field.options}
          required
        />
      )
    default:
      return <Input key={name} name={name} label={field.label} required />
  }
}

const UiSettingsFields = () => {
  const { values, setFieldValue } = useFormikContext<IResourceFormValues>()

  if (!UI_SETTINGS_GROUPS.length) return null

  const toggleGroup = (key: string, defaults: Record<string, unknown>) => {
    const next = { ...values.uiSettings }
    if (next[key]) delete next[key]
    else next[key] = { ...defaults } as IResourceFormValues['uiSettings'][string]
    setFieldValue('uiSettings', next)
  }

  return (
    <>
      <FormTitle title="Apresentação (uiSettings)" icon={<IconAdjustments size={20} />} />
      {UI_SETTINGS_GROUPS.map((group) => {
        const defined = !!values.uiSettings[group.key]

        return (
          <div key={group.key} className="flex flex-col gap-4">
            <Switch
              label={`${group.label} — definir neste resource`}
              checked={defined}
              onCheck={() => toggleGroup(group.key, group.defaults)}
            />
            {defined && group.fields.map((field) => renderField(group.key, field))}
          </div>
        )
      })}
    </>
  )
}

export { UiSettingsFields }
