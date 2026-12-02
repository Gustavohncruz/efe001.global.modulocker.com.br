import { useNavigate } from 'react-router-dom'
import { Input, InputMask } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { brPhoneMask } from '@/constants'
import type { IVoltsOwnerFormValues } from '../../types'
import { ownerFormSchema } from '../schema'
import { useOriginPath } from '@/hooks/useOriginPath'

interface FormOwnerProps {
  initialValues: IVoltsOwnerFormValues
  onSubmit: (values: IVoltsOwnerFormValues) => void
  confirmLabel?: string
  loading?: boolean
}

const FormOwner = ({
  initialValues,
  onSubmit,
  confirmLabel = 'Enviar',
  loading = false
}: FormOwnerProps) => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/voltstation/owners')

  return (
    <FormWrapper
      initialValues={initialValues}
      validationSchema={ownerFormSchema}
      enableReinitialize
      onSubmit={(values) => onSubmit(values as IVoltsOwnerFormValues)}
      onCancel={() => navigate(listPath)}
      confirmLabel={confirmLabel}
      loading={loading}
    >
      <Input
        name="name"
        label="Nome Completo"
        type="text"
        maxLength={150}
        required
      />
      <InputMask
        name="phone"
        label="Telefone"
        mask={brPhoneMask}
        type="tel"
        required
      />
    </FormWrapper>
  )
}

export { FormOwner }
