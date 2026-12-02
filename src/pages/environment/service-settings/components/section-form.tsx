/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo, type FC } from 'react'
import toast from 'react-hot-toast'
import { DraftSettingsForm } from '@/components/common'
import type {
  IServiceSettingsField,
  IServiceSettingsSection
} from '../../types'
import { useServicesPutServiceSettings } from '../services'

interface ServiceSettingsSectionFormProps {
  service: string
  section: IServiceSettingsSection
  onSaved: () => void
}

const JSON_ROWS = 10

/**
 * @returns o valor como o formulário edita: JSON vira texto indentado e vazio vira ''
 */
const toFormValue = (field: IServiceSettingsField, value: unknown) => {
  if (field.type === 'json') return JSON.stringify(value ?? null, null, 2)
  if (field.type === 'boolean') return value === true
  return value ?? ''
}

/**
 * @returns o valor no tipo que o serviço valida; lança quando o JSON não é válido
 */
const fromFormValue = (field: IServiceSettingsField, value: any) => {
  if (field.type === 'json') {
    try {
      return JSON.parse(value)
    } catch {
      throw new Error(`${field.label}: JSON inválido`)
    }
  }
  if (field.type === 'number') return value === '' ? null : Number(value)
  return value
}

export const ServiceSettingsSectionForm: FC<ServiceSettingsSectionFormProps> = ({
  service,
  section,
  onSaved
}) => {
  const { putServiceSettings, loadingPut } = useServicesPutServiceSettings()

  const list = useMemo(
    () =>
      section.fields.map((field) => ({
        key: field.key,
        label: field.label,
        value: toFormValue(field, section.values[field.key]),
        description: [
          field.description,
          field.secret ? 'Segredo: aparece mascarado; troque o valor inteiro para alterar' : undefined
        ]
          .filter(Boolean)
          .join(' · '),
        type: field.type,
        enumValues: field.enumValues,
        rows: field.type === 'json' ? JSON_ROWS : undefined
      })),
    [section]
  )

  const initialValues = useMemo(
    () => Object.fromEntries(list.map((item) => [item.key, item.value])),
    [list]
  )

  const handleSubmit = (values: Record<string, any>) => {
    let changed: Record<string, unknown>

    try {
      changed = Object.fromEntries(
        section.fields
          .filter((field) => values[field.key] !== initialValues[field.key])
          .map((field) => [field.key, fromFormValue(field, values[field.key])])
      )
    } catch (error: any) {
      toast.error(error.message)
      return
    }

    if (!Object.keys(changed).length) return

    toast
      .promise(putServiceSettings({ service, section: section.key, values: changed }), {
        loading: 'Enviando...',
        success: `${section.label}: parâmetros atualizados em todas as réplicas`,
        error: `Falha ao atualizar ${section.label}.`
      })
      .then(onSaved)
  }

  return (
    <DraftSettingsForm
      initialValues={initialValues}
      list={list}
      formSubmit={handleSubmit}
      confirmLabel="Salvar"
      loading={loadingPut}
    />
  )
}
