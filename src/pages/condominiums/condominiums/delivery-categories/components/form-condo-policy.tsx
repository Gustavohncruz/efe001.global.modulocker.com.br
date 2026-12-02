import type { FC } from 'react'
import { IconListCheck, IconShieldCheck } from '@tabler/icons-react'
import { FormTitle, Input, Select } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { PolicyRulesFields } from '@/pages/condominiums/components'
import type { ICondoPolicyFormValues } from '../../../types'
import { condoPolicySchema } from '../schema'

const STATE_OPTIONS = [
  { value: 'active', label: 'Ativa' },
  { value: 'inactive', label: 'Inativa' }
]

interface FormCondoPolicyProps {
  initialValues: ICondoPolicyFormValues
  onSubmit: (values: ICondoPolicyFormValues) => void
  onCancel: () => void
  loading?: boolean
  isEdit?: boolean
}

const FormCondoPolicy: FC<FormCondoPolicyProps> = ({ initialValues, onSubmit, onCancel, loading, isEdit }) => (
  <FormWrapper<ICondoPolicyFormValues>
    initialValues={initialValues}
    validationSchema={condoPolicySchema}
    enableReinitialize
    onSubmit={onSubmit}
    onCancel={onCancel}
    loading={loading}
    confirmLabel={isEdit ? 'Salvar' : 'Adicionar'}
  >
    <FormTitle title="Dados da política" icon={<IconListCheck size={20} />} />
    <div className="grid grid-cols-12 gap-3">
      <div className="col-span-12 md:col-span-8">
        <Input name="name" label="Nome" required maxLength={120} placeholder="Ex.: RESIDENCIAL" />
      </div>
      {isEdit && (
        <div className="col-span-12 md:col-span-4">
          <Select name="lifeState" label="Situação" options={STATE_OPTIONS} />
        </div>
      )}
    </div>

    <FormTitle title="Permissões" icon={<IconShieldCheck size={20} />} />
    <PolicyRulesFields />
  </FormWrapper>
)

export { FormCondoPolicy }
