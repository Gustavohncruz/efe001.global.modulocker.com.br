import toast from 'react-hot-toast'
import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'
import { Input, Select } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { FuncContainerTitle } from '../view-components'
import { useServicesCommandCenter } from '../../services'

const validationSchema = Yup.object().shape({
  simCard: Yup.string()
    .test(
      'simCardValidate',
      MESSAGES.validation.required,
      (value) => value !== '55',
    )
    .min(12, MESSAGES.validation.min(12))
    .required(MESSAGES.validation.required),
  technology: Yup.string().required(MESSAGES.validation.required),
  carrier: Yup.string().required(MESSAGES.validation.required),
})

const CarrierDataViewer = ({ serialNumber }: { serialNumber: string }) => {
  const listTechnology = ['3G', '4G']
  const listCarrier = ['Claro', 'Tim', 'Vivo']

  const { putSimCard } = useServicesCommandCenter()
  return (
    <FuncContainerTitle title="Dados da Operadora">
      <FormWrapper
        initialValues={{
          simCard: '55',
          technology: '',
          carrier: '',
          serialNumber,
        }}
        onSubmit={(values) => {
          toast.promise(putSimCard(values), {
            loading: 'Enviando...',
            success: 'Dados da operadora atualizados com sucesso!',
            error: 'Erro ao atualizar dados da operadora.',
          })
        }}
        validationSchema={validationSchema}
        enableReinitialize
        confirmLabel="Enviar"
      >
        <Input name="simCard" label="Sim Card" type="text" required />
        <Select
          name="technology"
          label="Técnologia"
          options={listTechnology.map((tech) => ({
            label: tech,
            value: tech,
          }))}
          required
        />
        <Select
          name="carrier"
          label="Operadora"
          options={listCarrier.map((carrier) => ({
            label: carrier,
            value: carrier,
          }))}
          required
        />
      </FormWrapper>
    </FuncContainerTitle>
  )
}

export { CarrierDataViewer }
