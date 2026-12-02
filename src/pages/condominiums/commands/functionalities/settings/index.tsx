/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useMemo, type FC } from 'react'
import toast from 'react-hot-toast'
import {
  useGetDeviceSettings,
  usePutDeviceSettings
} from '@/services/condominiums'
import { useTheme } from '@/theme'
import {
  DraftSettingsForm,
  DraftSettingsFormSkeleton
} from '@/components/common'
import { CommandPanel } from '../../components'
import {
  changedDeviceSettings,
  toDeviceSettingsForm,
  validateDeviceSettings
} from '@/pages/condominiums/helpers'

const Settings: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const { theme } = useTheme()
  const {
    data,
    isLoading,
    isValidating,
    mutate: refetch
  } = useGetDeviceSettings(serialNumber)
  const { mutate: putSettings, isLoading: saving } = usePutDeviceSettings()

  const { list, initialValues, settingByKey } = useMemo(
    () => toDeviceSettingsForm(data?.settings),
    [data]
  )

  const validate = useCallback(
    (values: Record<string, any>) =>
      validateDeviceSettings(settingByKey, values),
    [settingByKey]
  )

  const handleSave = (values: Record<string, any>) => {
    const changed = changedDeviceSettings(settingByKey, values)

    if (!changed.length) {
      toast.error('Nenhuma alteração para salvar.')
      return
    }

    putSettings({ serialNumber, settings: changed })
      .then(() => {
        toast.success('Configurações atualizadas com sucesso!')
        refetch()
      })
      .catch(() => undefined)
  }

  return (
    <CommandPanel
      title="Settings"
      loading={isLoading}
      refreshing={isValidating}
      onAction={() => refetch()}
    >
      {isLoading ? (
        <DraftSettingsFormSkeleton rows={6} />
      ) : !list.length ? (
        <div className="text-sm" style={{ color: theme.text.secondary }}>
          Nenhuma configuração disponível.
        </div>
      ) : (
        <DraftSettingsForm
          initialValues={initialValues}
          list={list}
          formSubmit={handleSave}
          validate={validate}
          loading={saving}
          confirmLabel="Salvar"
        />
      )}
    </CommandPanel>
  )
}

export { Settings }
