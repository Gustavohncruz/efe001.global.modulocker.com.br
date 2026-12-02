import { useMemo } from 'react'
import toast from 'react-hot-toast'
import {
  DraftSettingsForm,
  DraftSettingsFormSkeleton,
  RefreshButton
} from '@/components/common'
import type { KeyValue } from '@/types/common'
import { useServicesDeviceSettings } from '../../services'

interface DraftSettingsProps {
  serialNumber: string
  onSaved?: () => void
}

const DraftSettings = ({ serialNumber, onSaved }: DraftSettingsProps) => {
  const {
    deviceSettings,
    getDeviceSettings,
    loadingDeviceSettings,
    refreshingDeviceSettings,
    writeDeviceSettings,
    loadingWriteDeviceSettings
  } = useServicesDeviceSettings(serialNumber)

  const list: KeyValue[] = useMemo(
    () =>
      Object.entries(deviceSettings ?? {})
        .map(([key, value]) => ({ key, value }))
        .sort((a, b) => a.key.localeCompare(b.key)),
    [deviceSettings]
  )

  const initialValues = useMemo(
    () => ({
      ...(deviceSettings ?? {}),
      newDSKey: undefined,
      newDSValue: undefined
    }),
    [deviceSettings]
  )

  const handleSubmit = (values: Record<string, unknown>) => {
    const { newDSKey, newDSValue, ...rest } = values
    const merged = newDSKey ? { ...rest, [String(newDSKey)]: newDSValue } : rest
    const settings = Object.fromEntries(
      Object.entries(merged).filter(([, value]) => value !== undefined)
    )

    toast
      .promise(writeDeviceSettings({ serialNumber, settings }), {
        loading: 'Salvando...',
        success: 'Configurações salvas com sucesso!',
        error: 'Erro ao salvar as configurações.'
      })
      .then(() => {
        getDeviceSettings()
        onSaved?.()
      })
      .catch(() => undefined)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-end">
        <RefreshButton
          onClick={getDeviceSettings}
          loading={loadingDeviceSettings || refreshingDeviceSettings}
        />
      </div>
      {loadingDeviceSettings ? (
        <DraftSettingsFormSkeleton />
      ) : (
        <DraftSettingsForm
          initialValues={initialValues}
          list={list}
          formSubmit={handleSubmit}
          confirmLabel="Salvar"
          loading={loadingWriteDeviceSettings}
          canAdd
        />
      )}
    </div>
  )
}

export { DraftSettings }
