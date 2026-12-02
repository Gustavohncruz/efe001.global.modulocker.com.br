import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Input, Select } from '@/components/form'
import { SkeletonCard } from '@/components/common'
import {
  ContentWrapper,
  FormWrapper,
  PageContent
} from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'
import { modemEditValidationSchema } from '../schema'
import {
  useServicesInstallationSites,
  useServicesModem,
  useServicesModemModels,
  useServicesUpdateModem
} from '../services'
import { ApnFields, operatorOptions } from '../components'
import { toUpdatePayload, type EditModemValues } from './payload'

const editHeader = childHeader(commonHeaders.networkDevices.modems, {
  title: 'Editar modem',
  goBack: '/network-devices/modems'
})


const NetworkDevicesModemsEdit = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const listPath = useOriginPath('/network-devices/modems')

  const { modem, loadingModem } = useServicesModem(id, !!id)
  const { updateModem, updatingModem } = useServicesUpdateModem(id)
  const { models, loadingModels } = useServicesModemModels()
  const { sites, loadingSites } = useServicesInstallationSites()

  const siteOptions = sites.map((site) => ({
    value: site.id,
    label: site.name,
    description: site.address ?? undefined
  }))

  const modelOptions = models.map((item) => ({
    value: item.model,
    label: item.model,
    description: item.ports.map((port) => port.label).join(', ')
  }))

  const initialValues = useMemo<EditModemValues>(
    () => ({
      description: modem?.description ?? '',
      model: modem?.model ?? '',
      site_id: modem?.siteId ?? '',
      operator: modem?.operator ?? '',
      apn: modem?.apn ?? '',
      hasApnCredentials: !!modem?.apnUser,
      apn_user: modem?.apnUser ?? '',
      apn_password: '',
      line: modem?.line ?? ''
    }),
    [modem]
  )

  const formSubmit = (values: EditModemValues) => {
    const payload = toUpdatePayload(values, modem)

    toast
      .promise(updateModem({ data: payload }), {
        loading: 'Salvando...',
        success: (result: { settingsAppliedNow?: boolean }) =>
          result?.settingsAppliedNow === false
            ? 'Modem atualizado. O aparelho está offline e vai aplicar a APN quando voltar.'
            : 'Modem atualizado!',
        error: 'Não foi possível salvar o modem.'
      })
      .then(() => navigate(listPath))
      .catch(() => undefined)
  }

  return (
    <ContentWrapper contentHeader={editHeader}>
      <PageContent>
        {loadingModem || !modem ? (
          <SkeletonCard mode="list" lineCount={6} />
        ) : (
          <FormWrapper
            initialValues={initialValues}
            validationSchema={modemEditValidationSchema}
            onSubmit={formSubmit}
            onCancel={() => navigate(listPath)}
            confirmLabel="Salvar"
            loading={updatingModem}
            enableReinitialize
          >
            <span className="font-mono text-sm opacity-70">
              {modem.serialNumber ?? '—'}
            </span>

            <Input
              name="description"
              label="Descrição"
              required
              placeholder="Como o equipamento é chamado na operação"
            />

            <Select
              name="model"
              label="Modelo"
              required
              options={modelOptions}
              placeholder="Selecione"
              loading={loadingModels}
            />

            <Select
              name="site_id"
              label="Local de instalação"
              options={siteOptions}
              placeholder="Selecione depois, se ainda não souber"
              loading={loadingSites}
            />

            <Select
              name="operator"
              label="Operadora"
              options={operatorOptions}
              placeholder="Selecione"
            />

            <Input
              name="apn"
              label="APN"
              placeholder="Deixe em branco para usar a padrão da operadora"
            />

            <ApnFields passwordPlaceholder="Deixe em branco para manter a atual" />

            <Input
              name="line"
              label="Linha"
              placeholder="Número do chip, se souber"
            />
          </FormWrapper>
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export default NetworkDevicesModemsEdit
