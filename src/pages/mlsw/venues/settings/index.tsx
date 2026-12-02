/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useFormik } from 'formik'
import toast from 'react-hot-toast'
import { InfoBanner } from '@/components/common'
import { Button, Input, Select, Switch } from '@/components/form'
import { Label } from '@/components/form/label'
import {
  ContentWrapper,
  FormWrapper,
  PageContent
} from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { withFinishNotice } from '@/helpers/platform-notifications'
import { useOriginPath } from '@/hooks/useOriginPath'
import { useTheme } from '@/theme'
import { mlswSettingsValidationSchema } from '../../modulockers/schema'
import type {
  IMlswSetting,
  IMlswValidatorTestResult,
  IMlswVenueSetting
} from '../../types'
import { useServicesVenueOverview, useServicesVenueSettings } from '../services'

const settingsHeader = childHeader(commonHeaders.mlsw.venues, {
  title: 'Settings da instalação',
  goBack: '/mlsw/locais'
})

const SCRIPT_KEY = 'documentValidatorScript'

const initialValueOf = (setting: IMlswVenueSetting) =>
  setting.type === 'Boolean'
    ? setting.value === true || setting.value === 'true'
    : (setting.value ?? '')

const ERROR_LABEL: Record<string, string> = {
  exception: 'Exceção',
  timeout: 'Tempo estourado',
  not_boolean: 'Não devolveu true/false'
}

/**
 * Settings da instalação (venue): o que vale para todos os equipamentos do
 * evento — nome e quantidade de dígitos do documento e o script que o valida.
 *
 * Salvar grava no servidor, em cada equipamento que está no evento agora, e
 * enfileira o envio. Enquanto estiverem aqui, esses equipamentos não editam
 * estas chaves na página de settings deles.
 *
 * A área de teste roda o script do formulário, não o gravado: é para ver o
 * resultado antes de salvar.
 */
const MlswVenueSettings = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const listPath = useOriginPath('/mlsw/locais')
  const { theme } = useTheme()

  const { overviewData, loadingOverview } = useServicesVenueOverview(id)

  const {
    settingsData,
    loadingSettings,
    saveSettings,
    savingSettings,
    testValidator,
    testingValidator
  } = useServicesVenueSettings(id)

  const settings = useMemo(() => settingsData ?? [], [settingsData])

  const [testInputs, setTestInputs] = useState('')
  const [testResults, setTestResults] = useState<IMlswValidatorTestResult[]>([])

  const initialValues = useMemo<Record<string, any>>(
    () =>
      Object.fromEntries(
        settings.map((setting) => [setting.key, initialValueOf(setting)])
      ),
    [settings]
  )

  const validationSchema = useMemo(
    () => mlswSettingsValidationSchema(settings as IMlswSetting[]),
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
          'Settings gravadas; o envio aos equipamentos do evento foi enfileirado.'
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

  const handleTest = () => {
    const inputs = testInputs
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    if (!inputs.length) {
      toast.error('Informe ao menos um documento de exemplo.')
      return
    }

    testValidator({
      script: String(formik.values[SCRIPT_KEY] ?? ''),
      inputs,
      digits: Number(formik.values.documentDigits) || undefined,
      documentName: String(formik.values.documentName ?? '')
    })
      .then(setTestResults)
      .catch(() => toast.error('Não foi possível testar o script.'))
  }

  const field = (setting: IMlswVenueSetting) => {
    if (setting.type === 'Boolean')
      return <Switch name={setting.key} label={setting.description} />

    if (setting.type === 'Enum')
      return (
        <Select
          name={setting.key}
          label={setting.description}
          options={setting.options ?? []}
        />
      )

    if (setting.key === SCRIPT_KEY)
      return (
        <Input
          name={setting.key}
          label={setting.description}
          rows={14}
          maxLength={setting.maxLength}
          className="font-mono"
          placeholder={'function validate(input, ctx) {\n  return true\n}'}
        />
      )

    return (
      <Input
        name={setting.key}
        label={setting.description}
        type={setting.type === 'Number' ? 'number' : 'text'}
        min={setting.min}
        max={setting.max}
        maxLength={setting.maxLength}
      />
    )
  }

  const devicesNow = overviewData?.metrics?.devicesNow ?? 0

  return (
    <ContentWrapper contentHeader={settingsHeader}>
      <PageContent>
        <FormWrapper
          formik={formik}
          onCancel={() => navigate(listPath)}
          confirmLabel="Salvar e enviar"
          confirmDisabled={!formik.dirty}
          loading={loadingOverview || loadingSettings || savingSettings}
        >
          <div className="flex flex-col">
            <span className="text-sm font-semibold uppercase">
              {overviewData?.venue?.name}
            </span>
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              {devicesNow === 1
                ? '1 equipamento no evento agora'
                : `${devicesNow} equipamentos no evento agora`}
            </span>
          </div>

          <InfoBanner>
            Estas settings valem para todos os equipamentos do evento. Ao
            salvar, cada um recebe os valores, e enquanto estiver aqui eles não
            se editam nas settings do equipamento.
          </InfoBanner>

          {settings.map((setting) => (
            <div key={setting.key} className="flex flex-col gap-1">
              {field(setting)}
              <span
                className="font-mono text-xs"
                style={{ color: theme.text.opacity }}
              >
                {setting.key}
              </span>
            </div>
          ))}

          <div
            className="flex flex-col gap-3 rounded-md border p-4"
            style={{ borderColor: theme.border.secondary }}
          >
            <span className="text-sm font-semibold">Testar o script</span>

            <span className="text-xs" style={{ color: theme.text.opacity }}>
              O script define validate(input, ctx) e devolve true ou false; ctx
              traz digits, documentName e operation. Erro, tempo acima de 200 ms
              ou retorno que não é booleano recusam a reserva. Use só JavaScript
              padrão: no tablet o motor é outro.
            </span>

            <div className="flex flex-col">
              <Label label="Documentos de exemplo, um por linha" />
              <textarea
                aria-label="Documentos de exemplo"
                className="w-full rounded-md border px-3 py-2 font-mono text-sm outline-none"
                style={{
                  borderColor: theme.border.secondary,
                  color: theme.text.primary,
                  backgroundColor: 'transparent'
                }}
                rows={4}
                value={testInputs}
                onChange={(event) => setTestInputs(event.target.value)}
              />
            </div>

            <div>
              <Button
                label="Testar"
                variant="outline"
                type="button"
                onClick={handleTest}
                disabled={testingValidator}
              />
            </div>

            {testResults.length > 0 && (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr style={{ color: theme.text.opacity }}>
                    <th className="py-1">Documento</th>
                    <th className="py-1">Resultado</th>
                    <th className="py-1">print_debug</th>
                    <th className="py-1">Tempo</th>
                  </tr>
                </thead>
                <tbody>
                  {testResults.map((result, index) => (
                    <tr
                      key={`${result.input}-${index}`}
                      className="border-t align-top"
                      style={{ borderColor: theme.border.secondary }}
                    >
                      <td className="py-1 font-mono">{result.input}</td>
                      <td className="py-1">
                        {result.errorKind ? (
                          <span style={{ color: theme.text.error }}>
                            Recusado — {ERROR_LABEL[result.errorKind]}
                            {result.errorMessage
                              ? `: ${result.errorMessage}`
                              : ''}
                          </span>
                        ) : result.accepted ? (
                          'Aceito'
                        ) : (
                          'Recusado'
                        )}
                      </td>
                      <td className="py-1 font-mono text-xs">
                        {result.debug.map((line, lineIndex) => (
                          <div key={lineIndex}>{line}</div>
                        ))}
                      </td>
                      <td className="py-1">{result.ms} ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </FormWrapper>
      </PageContent>
    </ContentWrapper>
  )
}

export default MlswVenueSettings
