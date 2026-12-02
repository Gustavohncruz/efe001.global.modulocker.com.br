import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useFormikContext } from 'formik'
import { FormWrapper } from '@/components/wrappers-view'
import { Input } from '@/components/form'
import { supportValidationSchema } from '../schema'
import type { ISiteVisitInitialValues } from '../types'
import type { SupportVariant } from '../variants'
import { SelectModulocker } from './select-modulocker'

interface FormSupportProps {
  variant: SupportVariant
  initialValues: ISiteVisitInitialValues
  submit: (values: ISiteVisitInitialValues) => void
  cancel: () => void
  loading?: boolean
}

const ModulockerSync = () => {
  const { values, setFieldValue } = useFormikContext<ISiteVisitInitialValues>()

  useEffect(() => {
    if (values.mlId && values.mlId.includes('/')) {
      const [, serialNumber, description] = values.mlId.split('/')
      setFieldValue('mlSerialNumber', serialNumber)
      setFieldValue('mlDescription', description)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.mlId])

  return null
}

const FormSupport = ({
  variant,
  initialValues,
  submit,
  cancel,
  loading = false
}: FormSupportProps) => {
  const { serialNumber } = useParams<{ serialNumber: string }>()

  const hasSerialNumber = Boolean(serialNumber)

  return (
    <FormWrapper<ISiteVisitInitialValues>
      initialValues={initialValues}
      validationSchema={supportValidationSchema}
      enableReinitialize
      onCancel={cancel}
      loading={loading}
      onSubmit={(values) => submit(values)}
    >
      <ModulockerSync />
      <SelectModulocker variant={variant} required disabled={hasSerialNumber} />
      <Input
        name="author"
        label="Responsável Técnico"
        type="text"
        maxLength={150}
        required
        disabled={hasSerialNumber}
      />
      <Input
        name="description"
        label="Descrição"
        rows={4}
        maxLength={1000}
        required
      />
    </FormWrapper>
  )
}

export { FormSupport }
