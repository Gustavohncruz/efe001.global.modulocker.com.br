/* eslint-disable @typescript-eslint/no-explicit-any */

import { useCallback, useMemo, useState } from 'react'
import { IconDeviceDesktopCog, IconTerminal2 } from '@tabler/icons-react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  DraftSettingsForm,
  DraftSettingsFormSkeleton,
  filterSettings,
  FullScreenModal
} from '@/components/common'
import { Button, InputSearch } from '@/components/form'
import {
  changedDeviceSettings,
  toDeviceSettingsForm,
  validateDeviceSettings
} from '../../helpers'
import {
  useDeviceSettingsActions,
  useGetDeviceSettingsService
} from './services'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'
import { useLoginStore } from '@/store'
import { ReconcileButton, ReconcileStatus } from './components/reconcile'
import { Shell } from '../../commands/functionalities/shell'

const FORM_ID = 'device-settings-form'

const CondoModulockerSettings = () => {
  const { serialNumber } = useParams<{ serialNumber: string }>()
  const navigate = useNavigate()


  const listPath = useOriginPath('/condominiums/modulockers')

  const isBackoffice = useLoginStore().currentAccount?.type === 'backoffice'

  const { settings, loadingSettings, getDeviceSettings } =
    useGetDeviceSettingsService(serialNumber)
  const refreshSettings = useCallback(
    () => getDeviceSettings(),
    [getDeviceSettings]
  )
  const { putDeviceSettings, loadingPut } = useDeviceSettingsActions()

  const [search, setSearch] = useState('')
  const [values, setValues] = useState<Record<string, any>>({})
  const [shellOpen, setShellOpen] = useState(false)

  const { list, initialValues, settingByKey } = useMemo(
    () => toDeviceSettingsForm(settings),
    [settings]
  )

  const validate = useCallback(
    (formValues: Record<string, any>) =>
      validateDeviceSettings(settingByKey, formValues),
    [settingByKey]
  )

  const changedSettings = (formValues: Record<string, any>) =>
    changedDeviceSettings(settingByKey, formValues)

  const changedCount = changedSettings(values).length
  const visibleCount = filterSettings(list, search).length

  const handleSubmit = (formValues: Record<string, any>) => {
    if (!serialNumber) return

    const changed = changedSettings(formValues)

    if (!changed.length) return

    toast
      .promise(putDeviceSettings({ serialNumber, settings: changed }), {
        loading: 'Enviando...',
        success: 'Configurações atualizadas com sucesso!',
        error: 'Falha ao atualizar as configurações.'
      })
      .then(() => navigate(listPath))
  }

  const header = childHeader(commonHeaders.condominiums.modulockers, {
    title: `Configurações do Dispositivo ${serialNumber ?? ''}`.trim(),
    goBack: '/condominiums/modulockers',
    Icon: <IconDeviceDesktopCog size={26} />,
    extraCrumbs: [serialNumber ?? '', 'Configurações do Dispositivo']
  })

  const actions =
    isBackoffice && serialNumber ? (
      <>
        <Button
          label="Terminal"
          variant="outline"
          icon={<IconTerminal2 size={16} />}
          onClick={() => setShellOpen(true)}
        />
        <ReconcileButton serialNumber={serialNumber} onDone={refreshSettings} />
      </>
    ) : undefined

  const toolbar = (
    <div className="flex flex-col gap-2 w-full">
      <div className="flex items-center gap-3">
        <InputSearch
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filtrar por chave, código ou descrição"
          aria-label="Filtrar configurações"
        />
        {search.trim() && (
          <span className="text-xs whitespace-nowrap opacity-70">
            {visibleCount} de {list.length}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          {isBackoffice && serialNumber && (
            <ReconcileStatus serialNumber={serialNumber} />
          )}
        </div>
        <Button
          type="submit"
          form={FORM_ID}
          label={changedCount ? `Enviar (${changedCount})` : 'Enviar'}
          disabled={!changedCount || loadingPut || loadingSettings}
        />
      </div>
    </div>
  )

  return (
    <ContentWrapper contentHeader={{ ...header, actions, toolbar }}>
      <PageContent>
        {loadingSettings ? (
          <DraftSettingsFormSkeleton />
        ) : (
          <DraftSettingsForm
            initialValues={initialValues}
            list={list}
            formSubmit={handleSubmit}
            loading={loadingPut}
            search={search}
            formId={FORM_ID}
            hideSubmit
            onValuesChange={setValues}
            validate={validate}
          />
        )}
      </PageContent>
      {serialNumber && (
        <FullScreenModal
          open={shellOpen}
          title="Terminal"
          onClose={() => setShellOpen(false)}
        >
          <Shell serialNumber={serialNumber} />
        </FullScreenModal>
      )}
    </ContentWrapper>
  )
}

export default CondoModulockerSettings
