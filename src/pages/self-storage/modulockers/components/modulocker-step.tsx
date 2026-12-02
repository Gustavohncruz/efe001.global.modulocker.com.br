import { useNavigate } from 'react-router-dom'
import { Input } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { SelectOwners } from '@/pages/self-storage/components'
import { modulockerStepSchema } from '../schema'
import type { ModulockerFormValues } from '../../types'
import { useOriginPath } from '@/hooks/useOriginPath'

interface ModulockerStepProps {
  initialValues: ModulockerFormValues
  onSubmit: (values: ModulockerFormValues) => void
}

/** Etapa 1 do wizard: empresa + descrição do modulocker. */
const ModulockerStep = ({ initialValues, onSubmit }: ModulockerStepProps) => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/guarda-volumes/modulockers')

  return (
    <FormWrapper<ModulockerFormValues>
      initialValues={initialValues}
      validationSchema={modulockerStepSchema}
      enableReinitialize
      onCancel={() => navigate(listPath)}
      onSubmit={onSubmit}
      confirmLabel="Próximo"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
        <div className="sm:col-span-12">
          <SelectOwners name="ownerId" required />
        </div>
        <div className="col-span-12">
          <Input
            name="description"
            label="Descrição"
            type="text"
            maxLength={150}
            required
          />
        </div>
      </div>
    </FormWrapper>
  )
}

export { ModulockerStep }
