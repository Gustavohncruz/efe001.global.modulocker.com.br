/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useFormik } from 'formik'
import toast from 'react-hot-toast'
import { InfoBanner } from '@/components/common'
import { Input, Select, Switch } from '@/components/form'
import {
  ContentWrapper,
  FormWrapper,
  PageContent
} from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { withFinishNotice } from '@/helpers/platform-notifications'
import { useOriginPath } from '@/hooks/useOriginPath'
import { useTheme } from '@/theme'
import type { IMlswSetting } from '../../types'
import { mlswSettingsValidationSchema } from '../schema'
import { useServicesGetMlswDetail, useServicesMlswSettings } from '../services'

const settingsHeader = childHeader(commonHeaders.mlsw.modulockers, {
  title: 'Settings',
  goBack: '/mlsw/modulockers'
})

const initialValueOf = (setting: IMlswSetting) =>
  setting.type === 'Boolean'
    ? setting.value === true || setting.value === 'true'
    : (setting.value ?? '')

/**
 * Settings locais do Modulocker SW (CONTRATO_MLSW §8.1).
 *
 * A grade é o catálogo do ews008, na ordem em que ele devolve: são as chaves
 * que o equipamento aceita gravar, e nascem com o Modulocker.
 *
 * Salvar não escreve no equipamento — grava no servidor e enfileira o envio,
 * que é retentável. Um parque itinerante passa boa parte do tempo fora do ar,
 * e dizer "gravado no equipamento" aqui seria mentir.
 *
 * Só o que foi mexido é enviado. Segredo vem mascarado da listagem, e reenviar
 * o campo intocado gravaria os asteriscos por cima da senha real.
 */
const MlswModulockersSettings = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const listPath = useOriginPath('/mlsw/modulockers')
  const { theme } = useTheme()

  const { mlswDetail, loadingDetail } = useServicesGetMlswDetail(id)

  const { settingsData, loadingSettings, saveSettings, savingSettings } =
    useServicesMlswSettings(id)

  const settings = useMemo(() => settingsData ?? [], [settingsData])

  const initialValues = useMemo<Record<string, any>>(
    () =>
      Object.fromEntries(
        settings.map((setting) => [setting.key, initialValueOf(setting)])
      ),
    [settings]
  )

  const validationSchema = useMemo(
    () => mlswSettingsValidationSchema(settings),
    [settings]
  )

  const formSubmit = (values: Record<string, any>) => {
    const edited = Object.fromEntries(
      settings
        .filter((setting) => values[setting.key] !== initialValues[setting.key])
        .map((setting) => [
          setting.key,
          setting.type === 'Number'
            ? Number(values[setting.key])
            : values[setting.key]
        ])
    )

    toast
      .promise(saveSettings(edited), {
        loading: 'Gravando...',
        success: withFinishNotice(
          'Settings gravadas; o envio ao equipamento foi enfileirado.'
        ),
        error: 'Não foi possível gravar as settings.'
      })
      .then(() => navigate(listPath))
  }

  const formik = useFormik({
    initialValues,
    validationSchema,
    enableReinitialize: true,
    onSubmit: formSubmit
  })

  const field = (setting: IMlswSetting) => {
    const locked = !!setting.lockedByVenue

    if (setting.type === 'Boolean')
      return (
        <Switch
          name={setting.key}
          label={setting.description}
          disabled={locked}
        />
      )

    if (setting.type === 'Enum')
      return (
        <Select
          name={setting.key}
          label={setting.description}
          options={setting.options ?? []}
          disabled={locked}
        />
      )

    return (
      <Input
        name={setting.key}
        label={setting.description}
        type={setting.type === 'Number' ? 'number' : 'text'}
        disabled={locked}
        rows={setting.key === 'documentValidatorScript' ? 8 : undefined}
        min={setting.min}
        max={setting.max}
        maxLength={setting.maxLength}
        placeholder={setting.isSecret ? 'Deixe como está para não alterar' : ''}
      />
    )
  }

  return (
    <ContentWrapper contentHeader={settingsHeader}>
      <PageContent>
        <FormWrapper
          formik={formik}
          onCancel={() => navigate(listPath)}
          confirmLabel="Salvar e enviar"
          confirmDisabled={!formik.dirty}
          loading={loadingDetail || loadingSettings || savingSettings}
        >
          <div className="flex flex-col">
            <span className="text-sm">{mlswDetail?.description}</span>
            <span
              className="font-mono text-xs"
              style={{ color: theme.text.opacity }}
            >
              {mlswDetail?.serialNumber}
            </span>
          </div>

          {mlswDetail && !mlswDetail.settingsSynched && (
            <InfoBanner>
              O equipamento ainda não confirmou estas settings. O envio se
              repete sozinho até ele responder.
            </InfoBanner>
          )}

          {settings.map((setting) => (
            <div key={setting.key} className="flex flex-col gap-1">
              {field(setting)}
              <span
                className="font-mono text-xs"
                style={{ color: theme.text.opacity }}
              >
                {setting.key}
                {setting.lockedByVenue &&
                  ` · definida pelo evento ${setting.lockedByVenue}`}
              </span>
            </div>
          ))}
        </FormWrapper>
      </PageContent>
    </ContentWrapper>
  )
}

export default MlswModulockersSettings
