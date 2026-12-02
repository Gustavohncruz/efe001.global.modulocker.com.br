/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useState, type FC } from 'react'
import { Formik, Form, useField, useFormikContext } from 'formik'
import { IconMinus, IconPlus } from '@tabler/icons-react'
import { Button, Input, Switch } from '@/components/form'
import { useTheme } from '@/theme'
import { IconButton } from '../icon-button'
import { JsonViewer } from '../json-viewer'
import { filterSettings, type SettingItem } from './filter'

const fieldClassName =
  'w-full rounded-md border px-3 py-2 text-sm outline-none border-slate-300 focus:border-[#FF6500] focus:ring-1 focus:ring-[#FF6500] transition duration-300'

interface DraftSettingsFormProps {
  initialValues: { [key: string]: any }
  formSubmit: (values: { [key: string]: any }) => void
  list: SettingItem[]
  canAdd?: boolean
  confirmLabel?: string
  onBack?: () => void
  loading?: boolean
  /** Mostra só as linhas que correspondem; as outras continuam no envio. */
  search?: string
  /** Id do formulário, para um botão de envio fora dele (`form={formId}`). */
  formId?: string
  /** Esconde o botão de envio do rodapé, quando o envio fica fora do formulário. */
  hideSubmit?: boolean
  onValuesChange?: (values: { [key: string]: any }) => void
  validate?: (values: { [key: string]: any }) => { [key: string]: string }
}


const ValuesObserver: FC<{
  onChange: (values: { [key: string]: any }) => void
}> = ({ onChange }) => {
  const { values } = useFormikContext<{ [key: string]: any }>()
  useEffect(() => onChange(values), [values, onChange])
  return null
}

const InlineRadio: FC<{
  name: string
  options: string[]
  disabled?: boolean
}> = ({ name, options, disabled = false }) => {
  const [field, , helpers] = useField(name)
  const { theme } = useTheme()

  return (
    <div className="flex items-center gap-4">
      {options.map((opt) => {
        const isSelected = String(field.value) === opt
        return (
          <label
            key={opt}
            className={`flex items-center gap-1.5 ${
              disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
            }`}
          >
            <input
              type="radio"
              name={name}
              value={opt}
              checked={isSelected}
              disabled={disabled}
              onChange={() => helpers.setValue(opt)}
              className="sr-only"
            />
            <div
              className={`flex h-4 w-4 items-center justify-center rounded-full border transition-colors ${
                isSelected
                  ? 'border-[#FF6500] bg-[#FF6500]'
                  : 'border-slate-300 bg-white'
              }`}
            >
              {isSelected && (
                <div className="h-1.5 w-1.5 rounded-full bg-white" />
              )}
            </div>
            <span className="text-sm" style={{ color: theme.text.primary }}>
              {opt}
            </span>
          </label>
        )
      })}
    </div>
  )
}

/** Editor de valores em lista (array): editar, incluir e remover itens. */
const ListField: FC<{ name: string; disabled?: boolean }> = ({
  name,
  disabled = false,
}) => {
  const [field, , helpers] = useField(name)
  const { theme } = useTheme()
  const [newItem, setNewItem] = useState('')

  const list: any[] = Array.isArray(field.value) ? field.value : []

  const toText = (value: any) =>
    typeof value === 'object' && value !== null
      ? JSON.stringify(value)
      : String(value)

  const handleEdit = (index: number, value: string) => {
    helpers.setValue(list.map((item, i) => (i === index ? value : item)))
  }

  const handleRemove = (index: number) => {
    helpers.setValue(list.filter((_, i) => i !== index))
  }

  const handleAdd = () => {
    if (newItem.trim() === '') return
    helpers.setValue([...list, newItem])
    setNewItem('')
  }

  return (
    <div className="flex flex-col gap-2 w-full">
      {list.map((value, index) => (
        <div key={index} className="flex items-center gap-2">
          <input
            value={toText(value)}
            onChange={(e) => handleEdit(index, e.target.value)}
            disabled={disabled}
            className={fieldClassName}
            style={{ color: theme.text.primary }}
          />
          {!disabled && (
            <IconButton onClick={() => handleRemove(index)}>
              <IconMinus size={16} />
            </IconButton>
          )}
        </div>
      ))}

      {!disabled && (
        <div className="flex items-center gap-2">
          <input
            value={newItem}
            placeholder="Adicionar item"
            onChange={(e) => setNewItem(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleAdd()
              }
            }}
            className={fieldClassName}
            style={{ color: theme.text.primary }}
          />
          <IconButton onClick={handleAdd}>
            <IconPlus size={16} />
          </IconButton>
        </div>
      )}
    </div>
  )
}

const SettingRow: FC<{
  item: SettingItem
  bg: string
}> = ({ item, bg }) => {
  const { theme } = useTheme()

  const isBool =
    item.type === 'bool' ||
    item.type === 'boolean' ||
    typeof item.value === 'boolean' ||
    item.value === 'true' ||
    item.value === 'false'
  const isEnum =
    item.type === 'enum' &&
    Array.isArray(item.enumValues) &&
    item.enumValues.length > 0
  const isArray = Array.isArray(item.value)
  const isObject =
    !isArray && typeof item.value === 'object' && item.value !== null
  const disabled = item.readOnly === true

  const Attribute = (
    <div className="flex flex-col gap-0.5">
      <span
        className="text-xs font-bold uppercase tracking-wide"
        style={{ color: theme.text.primary }}
      >
        {item.label ?? item.key}
      </span>
      {item.description && (
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {item.description}
        </span>
      )}
    </div>
  )

  if (item.rows) {
    return (
      <div
        className="flex flex-col gap-2 py-3 px-4"
        style={{ backgroundColor: bg }}
      >
        {Attribute}
        <Input
          name={item.key}
          rows={item.rows}
          className="font-mono"
          disabled={disabled}
        />
      </div>
    )
  }

  // Lista (array): editor com incluir/editar/remover itens.
  if (isArray) {
    return (
      <div
        className="flex items-start gap-4 py-3 px-4"
        style={{ backgroundColor: bg }}
      >
        <div className="w-1/4 pt-2">{Attribute}</div>
        <div className="flex-1">
          <ListField name={item.key} disabled={disabled} />
        </div>
      </div>
    )
  }

  // Objeto: exibido como JSON somente leitura.
  if (isObject) {
    return (
      <div
        className="flex flex-col gap-2 py-3 px-4"
        style={{ backgroundColor: bg }}
      >
        {Attribute}
        <JsonViewer data={JSON.stringify(item.value)} />
      </div>
    )
  }

  return (
    <div
      className="flex items-center py-3 px-4"
      style={{ backgroundColor: bg }}
    >
      <div className="w-1/2">{Attribute}</div>

      <div className="w-1/2 flex justify-end">
        {isBool ? (
          <Switch name={item.key} disabled={disabled} />
        ) : isEnum ? (
          <InlineRadio
            name={item.key}
            options={item.enumValues!}
            disabled={disabled}
          />
        ) : (
          <Input name={item.key} className="text-right" disabled={disabled} />
        )}
      </div>
    </div>
  )
}

const SettingRows: FC<{ settings: SettingItem[]; search: string }> = ({
  settings,
  search,
}) => {
  const { theme } = useTheme()
  const { errors, touched } = useFormikContext<{ [key: string]: any }>()

  const matches = new Set(filterSettings(settings, search))
  const visibleSettings = settings.filter(
    (item) => matches.has(item) || (errors[item.key] && touched[item.key])
  )

  const rowBg = (index: number) =>
    index % 2 === 0 ? theme.background.secondary : theme.background.primary

  return (
    <>
      {visibleSettings.map((item, index) => (
        <SettingRow key={item.key} item={item} bg={rowBg(index)} />
      ))}

      {search.trim() && !visibleSettings.length && (
        <div
          className="py-6 px-4 text-sm text-center"
          style={{ color: theme.text.opacity }}
        >
          Nenhuma configuração com &quot;{search.trim()}&quot;.
        </div>
      )}
    </>
  )
}

const NewSettingRow: FC = () => {
  const { theme } = useTheme()
  const [keyField] = useField('newDSKey')
  const [valueField] = useField('newDSValue')

  return (
    <div
      className="flex items-center py-3 px-4 gap-4"
      style={{ backgroundColor: theme.background.secondary }}
    >
      <div className="w-1/2">
        <input
          {...keyField}
          placeholder="Chave"
          className="w-full rounded-md border px-3 py-2 text-sm outline-none border-slate-300 focus:border-[#FF6500] focus:ring-1 focus:ring-[#FF6500] transition duration-300"
          style={{ color: theme.text.primary }}
        />
      </div>
      <div className="w-1/2">
        <input
          {...valueField}
          placeholder="Valor"
          className="w-full rounded-md border px-3 py-2 text-sm outline-none border-slate-300 focus:border-[#FF6500] focus:ring-1 focus:ring-[#FF6500] transition duration-300"
          style={{ color: theme.text.primary }}
        />
      </div>
    </div>
  )
}

const DraftSettingsForm: FC<DraftSettingsFormProps> = ({
  initialValues,
  formSubmit,
  list,
  canAdd = false,
  confirmLabel = 'Enviar',
  onBack,
  loading = false,
  search = '',
  formId,
  hideSubmit = false,
  onValuesChange,
  validate,
}) => {
  const [addNew, setAddNew] = useState(false)
  const { theme } = useTheme()

  const settings = list

  const parsedInitialValues = { ...initialValues }
  for (const item of settings) {
    const itemIsBool =
      item.type === 'bool' ||
      item.type === 'boolean' ||
      typeof item.value === 'boolean' ||
      item.value === 'true' ||
      item.value === 'false'

    if (itemIsBool && item.key in parsedInitialValues) {
      const v = parsedInitialValues[item.key]
      parsedInitialValues[item.key] =
        v === true || v === 'true' || v === '1' || v === 1
    }
  }

  return (
    <Formik
      initialValues={parsedInitialValues}
      onSubmit={formSubmit}
      validate={validate}
      enableReinitialize
    >
      <Form id={formId}>
        {onValuesChange && <ValuesObserver onChange={onValuesChange} />}
        <div
          className="border rounded-lg overflow-hidden"
          style={{ borderColor: theme.border.secondary }}
        >
          {/* Header */}
          <div
            className="flex items-center py-2 px-4"
            style={{ backgroundColor: theme.background.primary }}
          >
            <div
              className="w-1/2 text-xs font-bold uppercase tracking-wider"
              style={{ color: theme.text.opacity }}
            >
              Atributo
            </div>
            <div
              className="w-1/2 text-xs font-bold uppercase tracking-wider text-right"
              style={{ color: theme.text.opacity }}
            >
              Valor
            </div>
          </div>

          <SettingRows settings={settings} search={search} />

          {/* New row */}
          {addNew && <NewSettingRow />}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between mt-4 gap-3">
          <div className="flex items-center gap-3">
            {onBack && (
              <Button
                type="button"
                label="Voltar"
                onClick={onBack}
                variant="outline"
                disabled={loading}
              />
            )}
            {canAdd && (
              <Button
                type="button"
                label={addNew ? 'Cancelar' : '+ Incluir'}
                onClick={() => setAddNew(!addNew)}
                variant="outline"
                disabled={loading}
              />
            )}
          </div>
          {!hideSubmit && (
            <Button type="submit" label={confirmLabel} disabled={loading} />
          )}
        </div>
      </Form>
    </Formik>
  )
}

const DraftSettingsFormSkeleton: FC<{ rows?: number }> = ({ rows = 8 }) => {
  const { theme } = useTheme()

  const rowBg = (index: number) =>
    index % 2 === 0 ? theme.background.secondary : theme.background.primary

  return (
    <div
      className="border rounded-lg overflow-hidden animate-pulse"
      style={{ borderColor: theme.border.secondary }}
    >
      {/* Header */}
      <div
        className="flex items-center py-2 px-4"
        style={{ backgroundColor: theme.background.primary }}
      >
        <div
          className="h-3 w-20 rounded"
          style={{ backgroundColor: theme.border.secondary }}
        />
        <div
          className="h-3 w-14 rounded ml-auto"
          style={{ backgroundColor: theme.border.secondary }}
        />
      </div>

      {/* Rows */}
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center py-3 px-4"
          style={{ backgroundColor: rowBg(i) }}
        >
          <div className="w-1/2 flex flex-col gap-1">
            <div
              className="h-3 rounded"
              style={{
                backgroundColor: theme.border.secondary,
                width: `${30 + ((i * 17) % 25)}%`,
              }}
            />
            <div
              className="h-2.5 rounded"
              style={{
                backgroundColor: theme.border.secondary,
                opacity: 0.5,
                width: `${40 + ((i * 13) % 30)}%`,
              }}
            />
          </div>
          <div className="w-1/2 flex justify-end">
            <div
              className="h-8 rounded-md border"
              style={{
                borderColor: theme.border.secondary,
                backgroundColor: theme.background.secondary,
                width: `${40 + ((i * 19) % 35)}%`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

export { DraftSettingsForm, DraftSettingsFormSkeleton }
