/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo, useState } from 'react'
import { IconSettings } from '@tabler/icons-react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { DraftSettingsForm, DraftSettingsFormSkeleton } from '@/components/common'
import { Button } from '@/components/form'
import { useLoginStore } from '@/store'
import type { KeyValue } from '@/types/common'
import {
  useServicesGetVoltsDeviceById,
  useServicesVoltsDevicesSettings
} from '../services'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const header = childHeader(commonHeaders.voltstation.devices, {
  title: 'DraftSettings',
  goBack: '/voltstation/devices',
  Icon: <IconSettings size={26} />,
  extraCrumbs: ['DraftSettings']
})

const VoltstationDevicesDraftSettings = () => {
  const { deviceId: paramDeviceId } = useParams<{ deviceId: string }>()
  const deviceId = paramDeviceId ?? ''
  const navigate = useNavigate()

  const listPath = useOriginPath('/voltstation/devices')

  const { currentAccount } = useLoginStore()
  const isBackoffice = currentAccount?.type === 'backoffice'

  const { deviceData, loadingDevice } = useServicesGetVoltsDeviceById(deviceId)
  const {
    postDevicesWriteSettings,
    loadingWriteSettings,
    getDevicesForcedSettings,
    loadingForcedSettings
  } = useServicesVoltsDevicesSettings()

  // Settings lidas diretamente no dispositivo — quando presentes, sobrescrevem
  // as persistidas exibidas por padrão.
  const [forcedSettings, setForcedSettings] = useState<Record<string, any>>()

  const serialNumber = deviceData?.serialNumber ?? ''

  const settings = useMemo<Record<string, any>>(
    () => forcedSettings ?? deviceData?.settings ?? {},
    [forcedSettings, deviceData]
  )

  const list = useMemo<KeyValue[]>(
    () => Object.entries(settings).map(([key, value]) => ({ key, value })),
    [settings]
  )

  const initialValues = useMemo(() => ({ ...settings }), [settings])

  const handleReadFromDevice = () => {
    if (!serialNumber) return

    toast
      .promise(getDevicesForcedSettings(serialNumber), {
        loading: 'Lendo no dispositivo...',
        success: 'DraftSettings lido com sucesso!',
        error: 'Falha ao ler o DraftSettings no dispositivo.'
      })
      .then((res) => {
        const forced = res?.settings ?? (res as any)?.data?.settings
        if (forced) setForcedSettings(forced)
      })
  }

  const handleSubmit = (values: Record<string, any>) => {
    if (!serialNumber) return

    const settings = Object.fromEntries(
      Object.entries(values).filter(
        ([key, value]) => !key.startsWith('undefined') && value !== undefined
      )
    )

    toast
      .promise(postDevicesWriteSettings({ serialNumber, settings }), {
        loading: 'Enviando...',
        success: 'DraftSettings atualizado com sucesso!',
        error: 'Falha ao atualizar o DraftSettings.'
      })
      .then(() => navigate(listPath))
  }

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        {loadingDevice ? (
          <DraftSettingsFormSkeleton />
        ) : (
          <>
            {isBackoffice && (
              <div className="flex justify-end mb-4">
                <Button
                  label="Ler no Dispositivo"
                  variant="outline"
                  onClick={handleReadFromDevice}
                  disabled={loadingForcedSettings}
                />
              </div>
            )}

            <DraftSettingsForm
              initialValues={initialValues}
              list={list}
              formSubmit={handleSubmit}
              confirmLabel="Salvar"
              loading={loadingWriteSettings || loadingForcedSettings}
            />
          </>
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export default VoltstationDevicesDraftSettings
