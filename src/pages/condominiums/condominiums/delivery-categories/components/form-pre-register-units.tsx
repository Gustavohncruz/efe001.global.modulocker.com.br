import type { FC } from 'react'
import { useFormikContext } from 'formik'
import { IconHome } from '@tabler/icons-react'
import { InfoBanner } from '@/components/common'
import { FormTitle, Input, Select } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import type { IPreRegisterUnitsFormValues, IReferenceField } from '../../../types'
import { fieldLabel, parseUnits } from '../model/reference-model'
import { preRegisterUnitsSchema } from '../schema'

const STATE_OPTIONS = [
  { value: 'active', label: 'Ativas' },
  { value: 'inactive', label: 'Inativas' }
]

interface UnitsFieldsProps {
  parentLevel: string
  parentOptions: { value: string; label: string }[]
  fields: IReferenceField[]
  levels: string[]
}

const UnitsFields: FC<UnitsFieldsProps> = ({ parentLevel, parentOptions, fields, levels }) => {
  const { values } = useFormikContext<IPreRegisterUnitsFormValues>()
  const parsed = parseUnits(values.text, fields, levels)
  const invalid = parsed.filter((item) => item.error)
  const fieldNames = fields.map((_, i) => fieldLabel(fields, i, levels)).join(' / ')

  return (
    <>
      <FormTitle title="Unidades" icon={<IconHome size={20} />} />
      <Select name="parentId" label={`Onde ficam (${parentLevel})`} required searchable placeholder="Escolha…" options={parentOptions} />
      <Input
        name="text"
        label={fields.length > 1 ? `Unidades, uma por linha (${fieldNames})` : 'Unidades, uma por linha'}
        required
        rows={8}
        placeholder={fields.length > 1 ? '3 / 12\n3 / 14' : '1901\n1902'}
      />
      <Select name="unitState" label="Situação" options={STATE_OPTIONS} />
      <Input name="reason" label="Motivo" required maxLength={500} placeholder="Ex.: cadastro inicial do bloco" />
      {!parentOptions.length && (
        <InfoBanner variant="warning">Nenhum nó disponível: a navegação precisa estar nesta categoria ou fora de todas.</InfoBanner>
      )}
      {parsed.length > 0 && (
        <InfoBanner variant={invalid.length ? 'error' : 'info'}>
          {invalid.length
            ? `${invalid.length} fora do formato: ${invalid.slice(0, 3).map((item) => `${item.line} (${item.error})`).join('; ')}`
            : `${parsed.length} unidade(s): ${parsed.slice(0, 6).map((item) => item.reference).join(', ')}${parsed.length > 6 ? '…' : ''}`}
        </InfoBanner>
      )}
    </>
  )
}

interface FormPreRegisterUnitsProps extends UnitsFieldsProps {
  initialValues: IPreRegisterUnitsFormValues
  onSubmit: (values: IPreRegisterUnitsFormValues) => void
  onCancel: () => void
  loading?: boolean
}

const FormPreRegisterUnits: FC<FormPreRegisterUnitsProps> = ({ initialValues, onSubmit, onCancel, loading, ...fields }) => (
  <FormWrapper<IPreRegisterUnitsFormValues>
    initialValues={initialValues}
    validationSchema={preRegisterUnitsSchema}
    onSubmit={onSubmit}
    onCancel={onCancel}
    loading={loading}
    confirmLabel="Cadastrar"
  >
    <UnitsFields {...fields} />
  </FormWrapper>
)

export { FormPreRegisterUnits }
