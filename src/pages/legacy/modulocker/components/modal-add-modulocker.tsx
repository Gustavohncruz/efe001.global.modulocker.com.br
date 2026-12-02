import { useMemo } from 'react'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { ModalContainer } from '@/components/common'
import { Input } from '@/components/form'
import { useServicesLegacyModulocker } from '../services'
import { MESSAGES } from '@/constants/messages'

// eslint-disable-next-line react-refresh/only-export-components
export const validationSchema = Yup.object().shape({
  mlSerialNumber: Yup.string().required(MESSAGES.validation.required),
})

interface ModalAddModulockerProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
}

const ModalAddModulocker = ({
  open,
  onClose,
  onConfirm,
}: ModalAddModulockerProps) => {
  const { postAddModulocker, loadingPostAddModulocker } =
    useServicesLegacyModulocker()

  const loading = useMemo(
    () => loadingPostAddModulocker,
    [loadingPostAddModulocker],
  )
  return (
    <Formik
      initialValues={{ mlSerialNumber: '' }}
      validationSchema={validationSchema}
      onSubmit={(values, { resetForm }) => {
        postAddModulocker(values)
          .then(() => {
            onConfirm()
          })
          .finally(() => resetForm())
      }}
    >
      {({ submitForm }) => (
        <ModalContainer
          title="Incluir Modulocker Legado"
          open={open}
          onClose={onClose}
          onConfirm={submitForm}
          confirmText="Enviar"
          loading={loading}
        >
          <Form>
            <Input
              name="mlSerialNumber"
              label="Número de Série"
              type="text"
              required
            />
          </Form>
        </ModalContainer>
      )}
    </Formik>
  )
}

export { ModalAddModulocker }
