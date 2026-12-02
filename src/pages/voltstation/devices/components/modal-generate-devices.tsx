import { Form, Formik } from 'formik'
import toast from 'react-hot-toast'
import { ModalContainer } from '@/components/common'
import { Input } from '@/components/form'
import { generateDevicesSchema as validationSchema } from '../schema'
import { useServicesVoltsDevicesActions } from '../services'

interface ModalGenerateDevicesProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
}

const ModalGenerateDevices = ({
  open,
  onClose,
  onConfirm
}: ModalGenerateDevicesProps) => {
  const { postDevicesGenerate, loadingGenerate } =
    useServicesVoltsDevicesActions()

  return (
    <Formik
      initialValues={{ quantity: 1 }}
      validationSchema={validationSchema}
      onSubmit={(values, { resetForm }) => {
        toast.promise(
          postDevicesGenerate({ quantity: Number(values.quantity) }).then(
            () => {
              resetForm()
              onConfirm()
            }
          ),
          {
            loading: 'Gerando dispositivos...',
            success: 'Dispositivos gerados com sucesso!'
          }
        )
      }}
    >
      {({ submitForm }) => (
        <ModalContainer
          title="Gerar Dispositivos"
          open={open}
          onClose={onClose}
          onConfirm={submitForm}
          confirmText="Gerar"
          loading={loadingGenerate}
        >
          <Form className="flex flex-col gap-4">
            <Input name="quantity" label="Quantidade" type="number" required />
          </Form>
        </ModalContainer>
      )}
    </Formik>
  )
}

export { ModalGenerateDevices }
