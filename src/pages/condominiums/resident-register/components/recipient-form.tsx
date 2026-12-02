import type { FC } from 'react'
import {
  IconArrowLeft,
  IconShoppingBag,
  IconWheelchair
} from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { Button, Input, Select } from '@/components/form'
import { SelectSheet } from '@/components/common'
import { upperCaseText } from '@/utils'
import { RESIDENT_REGISTER_TEXTS as T } from '../constants/texts'
import {
  isResidentValid,
  useRegisterInfo,
  type Resident,
  type UnitField
} from '../helpers'
import { ToggleRow } from './toggle-row'
import { AccessibleDeliveryOptions } from './accessible-delivery-options'

interface RecipientFormProps {
  layout: 'desktop' | 'mobile'
  resident: Resident
  isEditing: boolean
  onChange: (patch: Partial<Resident>) => void
  onCancel: () => void
  onSave: () => void
}

/** Renderiza um campo da unidade habitacional conforme o layout/tipo. */
const UnitFieldControl: FC<{
  layout: 'desktop' | 'mobile'
  field: UnitField
  value: string
  onChange: (value: string) => void
}> = ({ layout, field, value, onChange }) => {
  if (field.isText) {
    return (
      <Input
        name={field.id}
        label={field.label}
        value={value}
        onChange={(e) => onChange(upperCaseText(e.target.value))}
      />
    )
  }

  if (layout === 'mobile') {
    return (
      <SelectSheet
        value={value}
        options={field.options.map((o) => ({ value: o.value, title: o.label }))}
        onChange={onChange}
        sheetTitle={T.form.unit.sheetTitle(field.label)}
        placeholder={T.form.unit.sheetPlaceholder(field.label)}
      />
    )
  }

  return (
    <Select
      label={field.label}
      placeholder={T.form.unit.sheetPlaceholder(field.label)}
      options={field.options.map((o) => ({ value: o.value, label: o.label }))}
      value={value}
      onChange={onChange}
    />
  )
}

/** Formulário de um destinatário, compartilhado entre desktop e mobile. */
const RecipientForm: FC<RecipientFormProps> = ({
  layout,
  resident,
  isEditing,
  onChange,
  onCancel,
  onSave
}) => {
  const { theme } = useTheme()
  const { unitFields } = useRegisterInfo()
  const isMobile = layout === 'mobile'

  const setUnit = (fieldId: string, value: string) =>
    onChange({ unit: { ...resident.unit, [fieldId]: value } })

  const title = isEditing ? T.form.titleEdit : T.form.titleNew

  const fields = (
    <div className="flex flex-col gap-5">
      <Input
        name="name"
        label={T.form.name.label}
        placeholder={T.form.name.placeholder}
        value={resident.name}
        onChange={(e) => onChange({ name: upperCaseText(e.target.value) })}
      />

      <div>
        <p className="mb-2 text-sm font-bold" style={{ color: theme.text.primary }}>
          {T.form.unit.label}
        </p>
        <div
          className={
            isMobile
              ? 'flex flex-col gap-4 rounded-2xl border p-4'
              : 'grid grid-cols-1 gap-4 sm:grid-cols-2'
          }
          style={
            isMobile
              ? {
                  backgroundColor: theme.background.secondary,
                  borderColor: theme.border.secondary
                }
              : undefined
          }
        >
          {unitFields.map((field) => (
            <UnitFieldControl
              key={field.id}
              layout={layout}
              field={field}
              value={resident.unit[field.id] ?? ''}
              onChange={(value) => setUnit(field.id, value)}
            />
          ))}
        </div>
        {isMobile && (
          <p className="mt-2 text-xs" style={{ color: theme.text.opacity }}>
            {T.form.unit.mobileHint}
          </p>
        )}
      </div>

      <ToggleRow
        icon={<IconWheelchair size={22} />}
        iconColor={theme.decoration.main}
        title={T.form.accessibility.title}
        description={T.form.accessibility.description}
        checked={resident.pcd}
        onChange={(checked) => onChange({ pcd: checked })}
      />

      {resident.pcd && (
        <AccessibleDeliveryOptions
          value={resident.accessibleDelivery}
          onChange={(mode) => onChange({ accessibleDelivery: mode })}
        />
      )}

      <ToggleRow
        icon={<IconShoppingBag size={22} />}
        iconColor={theme.text.error ?? '#FB2C36'}
        title={T.form.ifood.title}
        description={T.form.ifood.description}
        checked={resident.ifood}
        onChange={(checked) => onChange({ ifood: checked })}
      />
    </div>
  )

  if (isMobile) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg border-none bg-transparent"
            style={{ color: theme.text.primary }}
          >
            <IconArrowLeft size={20} />
          </button>
          <p className="text-lg font-bold" style={{ color: theme.text.primary }}>
            {title}
          </p>
        </div>
        {fields}
        <Button
          label={T.form.actions.save}
          variant="primary"
          fullWidth
          disabled={!isResidentValid(resident, unitFields)}
          onClick={onSave}
        />
      </div>
    )
  }

  return (
    <div
      className="rounded-2xl border p-6"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      <p className="mb-6 text-lg font-bold" style={{ color: theme.text.primary }}>
        {title}
      </p>
      {fields}
      <div className="mt-6 flex justify-end gap-3">
        <Button
          label={T.form.actions.cancel}
          variant="outline"
          onClick={onCancel}
        />
        <Button
          label={T.form.actions.save}
          variant="primary"
          disabled={!isResidentValid(resident, unitFields)}
          onClick={onSave}
        />
      </div>
    </div>
  )
}

export { RecipientForm }
