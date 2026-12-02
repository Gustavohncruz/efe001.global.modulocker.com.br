import { useNavigate } from 'react-router-dom'
import { Input } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { modulockerStepSchema } from '../schema'
import type { ModulockerFormValues } from '../../types'
import { SelectMlGroup } from './select-mlgroup'
import { useOriginPath } from '@/hooks/useOriginPath'

const LIST_PATH = '/condominiums/modulockers'

interface ModulockerStepProps {
  initialValues: ModulockerFormValues
  onSubmit: (values: ModulockerFormValues) => void
  confirmLabel?: string
  loading?: boolean
}

/** Etapa de dados do modulocker: empresa + descrição. */
const ModulockerStep = ({
  initialValues,
  onSubmit,
  confirmLabel = 'Próximo',
  loading = false
}: ModulockerStepProps) => {
  const navigate = useNavigate()

  const listPath = useOriginPath(LIST_PATH)

  return (
    <FormWrapper<ModulockerFormValues>
      initialValues={initialValues}
      validationSchema={modulockerStepSchema}
      enableReinitialize
      onCancel={() => navigate(listPath)}
      onSubmit={onSubmit}
      confirmLabel={confirmLabel}
      loading={loading}
    >
      <SelectMlGroup name="ownerId" required />
      <Input
        name="description"
        label="Descrição"
        type="text"
        maxLength={150}
        required
      />
    </FormWrapper>
  )
}

export { ModulockerStep }
