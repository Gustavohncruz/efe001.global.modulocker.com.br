import type { FC } from 'react'
import toast from 'react-hot-toast'
import * as Yup from 'yup'
import { Input } from '@/components/form'
import { ModalContainer } from '@/components/common'
import { FormWrapper } from '@/components/wrappers-view'
import { MESSAGES } from '@/constants/messages'
import type { EmulatorKind } from '../../types'
import { useServicesCreateEmulatorInstance } from '../services'

const NAME_MAX_LENGTH = 60

const instanceSchema = Yup.object().shape({
  name: Yup.string()
    .trim()
    .max(NAME_MAX_LENGTH)
    .required(MESSAGES.validation.required)
})

interface ModalCreateInstanceProps {
  kind: EmulatorKind
  open: boolean
  onClose: () => void
  onCreated: () => void
}

/**
 * @param kind produto da instância criada
 * @param open controla a exibição
 * @param onClose fecha o modal
 * @param onCreated recarrega a lista depois de criar
 */
const ModalCreateInstance: FC<ModalCreateInstanceProps> = ({
  kind,
  open,
  onClose,
  onCreated
}) => {
  const { createInstance, creatingInstance } =
    useServicesCreateEmulatorInstance()

  const formSubmit = (values: { name: string }) => {
    toast
      .promise(createInstance({ data: { name: values.name.trim(), kind } }), {
        loading: 'Criando...',
        success: 'Instância criada. Ela leva alguns segundos para subir.',
        error: 'Não foi possível criar a instância.'
      })
      .then(() => {
        onCreated()
        onClose()
      })
  }

  return (
    <ModalContainer open={open} onClose={onClose} title="Nova instância">
      <FormWrapper
        initialValues={{ name: '' }}
        validationSchema={instanceSchema}
        onSubmit={formSubmit}
        onCancel={onClose}
        confirmLabel="Criar"
        loading={creatingInstance}
        enableReinitialize
      >
        <Input
          name="name"
          label="Nome"
          required
          placeholder="Como a instância será identificada na lista"
        />
      </FormWrapper>
    </ModalContainer>
  )
}

export { ModalCreateInstance }
