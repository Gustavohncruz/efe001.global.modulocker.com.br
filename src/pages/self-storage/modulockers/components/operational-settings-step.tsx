/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import toast from 'react-hot-toast'
import { DraftSettingsForm } from '@/components/common'
import {
  getModulockerSettings,
  getModulockerSettingsInitialValues
} from '../transformers'
import { useModulockerEditService } from '../services'
import type { IModulockerManage, IModulockerResponse } from '../../types'

interface OperationalSettingsStepProps {
  /** Modulocker carregado, usado para popular os parâmetros. */
  modulocker?: IModulockerResponse
  /** Dados acumulados das etapas anteriores (empresa, descrição, template). */
  data: IModulockerManage
  onBack: () => void
  onSuccess: () => void
}

/**
 * Etapa 3 da edição: parâmetros operacionais (draft settings) do modulocker.
 * Reaproveita o editor genérico {@link DraftSettingsForm}.
 */
const OperationalSettingsStep = ({
  modulocker,
  data,
  onBack,
  onSuccess
}: OperationalSettingsStepProps) => {
  const { putModulocker, savingModulocker } = useModulockerEditService()

  const list = useMemo(() => getModulockerSettings(modulocker), [modulocker])
  const initialValues = useMemo(
    () => getModulockerSettingsInitialValues(modulocker),
    [modulocker]
  )

  const handleSubmit = (values: Record<string, any>) => {
    const { newDSKey, newDSValue, ...rest } = values
    const merged = newDSKey ? { ...rest, [newDSKey]: newDSValue } : rest

    const settings = Object.entries(merged)
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => ({ key, value }))

    toast
      .promise(putModulocker({ ...data, settings }), {
        loading: 'Salvando...',
        success: 'Parâmetros operacionais salvos com sucesso!',
        error: 'Erro ao salvar os parâmetros operacionais.'
      })
      .then(() => onSuccess())
  }

  return (
    <DraftSettingsForm
      initialValues={initialValues}
      list={list}
      formSubmit={handleSubmit}
      onBack={onBack}
      confirmLabel="Salvar"
      loading={savingModulocker}
      canAdd
    />
  )
}

export { OperationalSettingsStep }
