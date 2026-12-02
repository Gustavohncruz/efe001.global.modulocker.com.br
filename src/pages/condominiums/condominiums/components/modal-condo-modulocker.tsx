import type { FC } from 'react'
import { Form, Formik } from 'formik'
import * as Yup from 'yup'
import { ModalContainer } from '@/components/common'
import { Input } from '@/components/form'
import { MESSAGES } from '@/constants/messages'

const linkSchema = Yup.object().shape({
  value: Yup.string()
    .trim()
    .matches(/^[0-9a-fA-F]+$/, 'Número de série inválido')
    .required(MESSAGES.validation.required)
})

const editSchema = Yup.object().shape({
  value: Yup.string().trim().max(100).required(MESSAGES.validation.required)
})

interface ModalCondoModulockerProps {
  open: boolean
  mode: 'link' | 'edit'
  initialValue?: string
  loading?: boolean
  onClose: () => void
  onConfirm: (value: string) => void
}

const ModalCondoModulocker: FC<ModalCondoModulockerProps> = ({
  open,
  mode,
  initialValue = '',
  loading,
  onClose,
  onConfirm
}) => {
  const isLink = mode === 'link'

  return (
    <Formik
      initialValues={{ value: initialValue }}
      validationSchema={isLink ? linkSchema : editSchema}
      enableReinitialize
      onSubmit={({ value }) => onConfirm(value.trim().toUpperCase())}
    >
      {({ submitForm, resetForm }) => (
        <ModalContainer
          title={isLink ? 'Vincular Modulocker' : 'Editar Modulocker'}
          open={open}
          size="sm"
          onClose={() => {
            resetForm()
            onClose()
          }}
          onConfirm={submitForm}
          confirmText={isLink ? 'Vincular' : 'Salvar'}
          loading={loading}
        >
          <Form>
            <Input
              name="value"
              label={isLink ? 'Número de Série' : 'Descrição'}
              type="text"
              maxLength={100}
              required
            />
          </Form>
        </ModalContainer>
      )}
    </Formik>
  )
}

export { ModalCondoModulocker }
