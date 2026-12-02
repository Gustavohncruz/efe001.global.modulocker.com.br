/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useMemo, useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { useTheme } from '@/theme'
import {
  DraftSettingsForm,
  DraftSettingsFormSkeleton,
  RefreshButton
} from '@/components/common'
import type { KeyValue } from '@/types/common'
import { useServicesVoltsDraftSettings } from '../services'

const DraftSettingsView: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const { theme } = useTheme()
  const {
    postDevicesWriteSettings,
    loadingWriteSettings,
    getDevicesForcedSettings,
    loadingForcedSettings
  } = useServicesVoltsDraftSettings()

  const [settings, setSettings] = useState<Record<string, any>>({})

  const handleRead = () => {
    if (!serialNumber) return

    getDevicesForcedSettings(serialNumber).then((res) => {
      const forced = res?.settings ?? (res as any)?.data?.settings
      setSettings(forced ?? {})
    })
  }

  useEffect(() => {
    handleRead()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialNumber])

  const list = useMemo<KeyValue[]>(
    () => Object.entries(settings).map(([key, value]) => ({ key, value })),
    [settings]
  )

  const initialValues = useMemo(() => ({ ...settings }), [settings])

  const handleSubmit = (values: Record<string, any>) => {
    if (!serialNumber) return

    const payload = Object.fromEntries(
      Object.entries(values).filter(
        ([key, value]) => !key.startsWith('undefined') && value !== undefined
      )
    )

    toast.promise(
      postDevicesWriteSettings({ serialNumber, settings: payload }),
      {
        loading: 'Enviando...',
        success: 'DraftSettings enviado com sucesso!',
        error: 'Falha ao enviar o DraftSettings.'
      }
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3
          className="text-lg font-semibold"
          style={{ color: theme.text.primary }}
        >
          DraftSettings
        </h3>
        <RefreshButton
          onClick={handleRead}
          loading={loadingForcedSettings}
          refreshOff={!serialNumber}
        />
      </div>

      {loadingForcedSettings ? (
        <DraftSettingsFormSkeleton />
      ) : (
        <DraftSettingsForm
          initialValues={initialValues}
          list={list}
          formSubmit={handleSubmit}
          confirmLabel="Enviar"
          loading={loadingWriteSettings}
        />
      )}
    </div>
  )
}

export { DraftSettingsView }
