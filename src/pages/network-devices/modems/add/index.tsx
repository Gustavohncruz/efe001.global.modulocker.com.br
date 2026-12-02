import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Input, Select } from '@/components/form'
import {
  ContentWrapper,
  FormWrapper,
  PageContent
} from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import type { ICreateModemPayload, IModem } from '../../types'
import { modemFormValidationSchema } from '../schema'
import {
  useServicesCreateModem,
  useServicesInstallationSites
} from '../services'
import { ApnFields, SettingsCodeCard, operatorOptions } from '../components'
import { useOriginPath } from '@/hooks/useOriginPath'

const addHeader = childHeader(commonHeaders.networkDevices.modems, {
  title: 'Novo modem',
  goBack: '/network-devices/modems'
})

/**
 * Cadastro de um modem CPE.
 *
 * Nem a série, nem o nome da rede, nem a senha do Wi-Fi são pedidos aqui: os
 * três nascem no backend. A senha, em especial, era sorteada pela ferramenta de
 * bancada e não voltava para a plataforma — quem precisasse dela depois não
 * tinha onde olhar.
 *
 * Gravou, a tela mostra série, rede e código de fabricação, que é o que o
 * operador leva para a bancada.
 */
const NetworkDevicesModemsAdd = () => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/network-devices/modems')
  const { theme } = useTheme()

  const { createModem, creatingModem } = useServicesCreateModem()
  const { sites, loadingSites } = useServicesInstallationSites()

  const siteOptions = sites.map((site) => ({
    value: site.id,
    label: site.name,
    description: site.address ?? undefined
  }))

  const [created, setCreated] = useState<IModem>()

  const initialValues: ICreateModemPayload = {
    description: '',
    site_id: '',
    operator: '',
    apn: '',
    hasApnCredentials: false,
    apn_user: '',
    apn_password: '',
    line: ''
  }

  const formSubmit = (values: ICreateModemPayload) => {
    const { hasApnCredentials, ...fields } = values

    const payload = Object.fromEntries(
      Object.entries({
        ...fields,
        description: fields.description?.trim(),
        // Credencial só viaja quando o operador marcou que a APN a exige: um par
        // vazio sobrescreveria o que já estivesse gravado.
        apn_user: hasApnCredentials ? fields.apn_user : undefined,
        apn_password: hasApnCredentials ? fields.apn_password : undefined
      }).filter(([, value]) => value !== '' && value !== undefined)
    ) as unknown as ICreateModemPayload

    toast
      .promise(createModem({ data: payload }), {
        loading: 'Salvando...',
        success: (modem: IModem) =>
          `Modem ${modem?.serialNumber ?? ''} cadastrado!`.replace('  ', ' '),
        error: 'Não foi possível cadastrar o modem.'
      })
      .then((modem) => setCreated(modem as IModem))
  }

  if (created)
    return (
      <ContentWrapper contentHeader={addHeader}>
        <PageContent>
          <SettingsCodeCard
            modemId={created.id}
            serialNumber={created.serialNumber}
            ssid={created.ssid}
            onDone={() => navigate(listPath)}
          />
        </PageContent>
      </ContentWrapper>
    )

  return (
    <ContentWrapper contentHeader={addHeader}>
      <PageContent>
        <FormWrapper
          initialValues={initialValues}
          validationSchema={modemFormValidationSchema}
          onSubmit={formSubmit}
          onCancel={() => navigate(listPath)}
          confirmLabel="Cadastrar"
          loading={creatingModem}
        >
          <Input
            name="description"
            label="Descrição"
            required
            placeholder="Como o equipamento é chamado na operação"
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

          <ApnFields />

          <Input
            name="line"
            label="Linha"
            placeholder="Número do chip, se souber"
          />

          <span className="text-sm" style={{ color: theme.text.opacity }}>
            O número de série, o nome da rede Wi-Fi e a senha dela são gerados
            no cadastro. O código de fabricação, que o operador digita na
            bancada, aparece na tela seguinte.
          </span>
        </FormWrapper>
      </PageContent>
    </ContentWrapper>
  )
}

export default NetworkDevicesModemsAdd
