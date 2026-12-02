import { useMemo, type FC } from 'react'
import { FieldArray, useFormikContext } from 'formik'
import { IconCategory, IconHash, IconPlus, IconTrash } from '@tabler/icons-react'
import { IconButton, IconTextButton, InfoBanner } from '@/components/common'
import { FormTitle, Input, Select, Switch } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { useTheme } from '@/theme'
import type { BoardTree } from '@/pages/condominiums/helpers'
import type { IDeliveryCategoryFormValues } from '../../../types'
import { categoryLeaves, fieldLabel, referenceProblems, toReferenceFields } from '../model/reference-model'
import { deliveryCategorySchema } from '../schema'

const REFERENCE_OPTIONS = [
  { value: 'ABERTA', label: 'Aberta — aceita qualquer referência válida' },
  { value: 'FECHADA', label: 'Fechada — só unidades cadastradas' }
]

const STATE_OPTIONS = [
  { value: 'active', label: 'Ativa' },
  { value: 'inactive', label: 'Inativa' }
]

const KIND_OPTIONS = [
  { value: 'NUMERICO', label: 'Numérico' },
  { value: 'ALFANUMERICO', label: 'Alfanumérico' }
]

const EMPTY_FIELD = { label: '', kind: 'ALFANUMERICO' as const, stripLeadingZeros: false, prefix: '' }

interface CategoryFieldsProps {
  isEdit: boolean
  wasActive: boolean
  policyOptions: { value: string; label: string }[]
  levels: string[]
  tree: BoardTree
  kindValueIds: string[]
}

const CategoryFields: FC<CategoryFieldsProps> = ({ isEdit, wasActive, policyOptions, levels, tree, kindValueIds }) => {
  const { theme } = useTheme()
  const { values, setFieldValue } = useFormikContext<IDeliveryCategoryFormValues>()
  const fields = useMemo(() => toReferenceFields(values.referenceFields), [values.referenceFields])
  const leaves = useMemo(
    () => (kindValueIds.length && levels.length ? categoryLeaves(tree, kindValueIds, fields, levels) : []),
    [tree, kindValueIds, fields, levels]
  )
  const problems = referenceProblems(leaves)
  const examples = leaves.filter((leaf) => leaf.reference).slice(0, 4)

  return (
    <>
      <FormTitle title="Dados da categoria" icon={<IconCategory size={20} />} />
      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-12">
          <Input name="name" label="Nome" required maxLength={120} placeholder="Ex.: TORRE A APARTAMENTOS" />
        </div>
        <div className="col-span-12 md:col-span-6">
          <Select name="referenceKind" label="Referência" options={REFERENCE_OPTIONS} />
        </div>
        <div className="col-span-12 md:col-span-6">
          <Select name="policyId" label="Política" options={policyOptions} placeholder="Sem política" />
        </div>
        {isEdit && (
          <div className="col-span-12 md:col-span-6">
            <Select name="lifeState" label="Situação" options={STATE_OPTIONS} />
          </div>
        )}
      </div>
      {policyOptions.length <= 1 && (
        <InfoBanner variant="warning">O condomínio ainda não tem política: crie uma na aba Parâmetros.</InfoBanner>
      )}
      {policyOptions.length > 1 && !values.policyId && values.lifeState === 'active' && (
        <InfoBanner variant="warning">Categoria sem política não aceita novas associações nem conclui as pendentes.</InfoBanner>
      )}
      {isEdit && wasActive && values.lifeState === 'inactive' && (
        <InfoBanner variant="warning">Inativar tira da categoria as unidades e os modulockers dela.</InfoBanner>
      )}

      <FormTitle title="Formato da referência" icon={<IconHash size={20} />} />
      <FieldArray name="referenceFields">
        {({ remove, unshift }) => (
          <div className="grid grid-cols-12 items-end gap-3">
            {values.referenceFields.map((field, index) => (
              <div key={index} className="col-span-12 grid grid-cols-12 items-end gap-3">
                <div className="col-span-12 md:col-span-4">
                  <Input name={`referenceFields.${index}.label`} label="Rótulo" placeholder={fieldLabel(fields, index, levels)} />
                </div>
                <div className="col-span-6 md:col-span-3">
                  <Select
                    name={`referenceFields.${index}.kind`}
                    label="Tipo"
                    options={KIND_OPTIONS}
                    onChange={(value) => value !== 'NUMERICO' && setFieldValue(`referenceFields.${index}.stripLeadingZeros`, false)}
                  />
                </div>
                <div className="col-span-6 md:col-span-2">
                  <Input name={`referenceFields.${index}.prefix`} label="Prefixo" placeholder="Ex.: Q" maxLength={10} />
                </div>
                <div className="col-span-10 md:col-span-2 pb-2">
                  <Switch
                    name={`referenceFields.${index}.stripLeadingZeros`}
                    label="Sem zeros à esquerda"
                    disabled={field.kind !== 'NUMERICO'}
                  />
                </div>
                <div className="col-span-2 md:col-span-1 flex justify-end pb-1">
                  {values.referenceFields.length > 1 && (
                    <IconButton aria-label={`Remover o campo ${index + 1}`} onClick={() => remove(index)}>
                      <IconTrash size={18} color={theme.text.error} />
                    </IconButton>
                  )}
                </div>
              </div>
            ))}
            {values.referenceFields.length < Math.min(5, levels.length) && (
              <div className="col-span-12">
                <IconTextButton
                  icon={<IconPlus size={16} />}
                  label="Incluir o nível acima como campo"
                  onClick={() => unshift(EMPTY_FIELD)}
                />
              </div>
            )}
          </div>
        )}
      </FieldArray>
      <InfoBanner variant="info">
        Os campos são os últimos níveis da árvore ({levels.join(' › ') || '-'}). Com unidades na categoria, só muda o
        que não altera a referência delas, como o rótulo.
        {examples.length > 0 && ` Exemplos: ${examples.map((leaf) => `${leaf.path} → ${leaf.reference}`).join(' · ')}`}
      </InfoBanner>
      {problems.length > 0 && (
        <InfoBanner variant="error">
          {problems.slice(0, 5).join('; ')}
          {problems.length > 5 && ` e mais ${problems.length - 5}`}
        </InfoBanner>
      )}
    </>
  )
}

interface FormDeliveryCategoryProps extends CategoryFieldsProps {
  initialValues: IDeliveryCategoryFormValues
  onSubmit: (values: IDeliveryCategoryFormValues) => void
  onCancel: () => void
  loading?: boolean
}

const FormDeliveryCategory: FC<FormDeliveryCategoryProps> = ({ initialValues, onSubmit, onCancel, loading, ...fields }) => (
  <FormWrapper<IDeliveryCategoryFormValues>
    initialValues={initialValues}
    validationSchema={deliveryCategorySchema}
    enableReinitialize
    onSubmit={onSubmit}
    onCancel={onCancel}
    loading={loading}
    confirmLabel={fields.isEdit ? 'Salvar' : 'Adicionar'}
  >
    <CategoryFields {...fields} />
  </FormWrapper>
)

export { FormDeliveryCategory }
