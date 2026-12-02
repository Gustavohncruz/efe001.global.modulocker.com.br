import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Input, Select } from '@/components/form'
import {
  ContentWrapper,
  FormWrapper,
  PageContent
} from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useGetSets } from '@/services/template'
import { useTheme } from '@/theme'
import type { ISetsResponse } from '@/pages/template/types'
import type { ICreateMlswPayload } from '../../types'
import { mlswFormValidationSchema } from '../schema'
import { useServicesCreateMlsw } from '../services'
import { useOriginPath } from '@/hooks/useOriginPath'

const addHeader = childHeader(commonHeaders.mlsw.modulockers, {
  title: 'Novo Modulocker SW',
  goBack: '/mlsw/modulockers'
})

/**
 * Cadastro de um Modulocker SW.
 *
 * **O serial não é pedido aqui**: ele nasce no banco, por trigger. Ele é o
 * usuário MQTT e a chave do equipamento em todo o trace, e um dígito digitado
 * errado só apareceria em campo, com o equipamento sem conectar. Gravou, o
 * serial vai no toast e a tela volta para a listagem, que é onde estão o
 * equipamento novo e o código de provisionamento.
 */
const MlswModulockersAdd = () => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/mlsw/modulockers')
  const { theme } = useTheme()

  const { data: { data: sets } = {}, isLoading: loadingSets } = useGetSets()

  const { createMlsw, creatingMlsw } = useServicesCreateMlsw()

  const templateOptions = useMemo(
    () =>
      ((sets ?? []) as unknown as ISetsResponse[]).map((set) => ({
        value: set.id,
        label: set.description || set.code,
        description: set.code
      })),
    [sets]
  )

  const initialValues: ICreateMlswPayload = { description: '', templateId: '' }

  const formSubmit = (values: ICreateMlswPayload) => {
    const payload: ICreateMlswPayload = {
      description: values.description.trim(),
      ...(values.templateId ? { templateId: values.templateId } : {})
    }

    toast
      .promise(createMlsw(payload), {
        loading: 'Salvando...',
        // O serial vai no toast porque é o que o técnico anota.
        success: (mlsw) =>
          `Modulocker SW ${mlsw?.serialNumber ?? ''} cadastrado!`.replace(
            '  ',
            ' '
          ),
        error: 'Não foi possível cadastrar o equipamento.'
      })
      .then(() => navigate(listPath))
  }

  return (
    <ContentWrapper contentHeader={addHeader}>
      <PageContent>
        <FormWrapper
          initialValues={initialValues}
          validationSchema={mlswFormValidationSchema}
          onSubmit={formSubmit}
          onCancel={() => navigate(listPath)}
          confirmLabel="Cadastrar"
          loading={creatingMlsw || loadingSets}
        >
          <Input
            name="description"
            label="Nome do equipamento"
            required
            placeholder="Como ele é chamado na operação"
          />

          <Select
            name="templateId"
            label="Template de boxes"
            placeholder="Associar depois"
            searchable
            options={templateOptions}
            loading={loadingSets}
          />

          <span className="text-sm" style={{ color: theme.text.opacity }}>
            O número de série é gerado pelo sistema no cadastro, no formato
            MLSW-000000.
          </span>
        </FormWrapper>
      </PageContent>
    </ContentWrapper>
  )
}

export default MlswModulockersAdd
