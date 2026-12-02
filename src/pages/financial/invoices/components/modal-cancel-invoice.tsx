import { Form, Formik } from 'formik'
import * as Yup from 'yup'
import toast from 'react-hot-toast'
import { ModalContainer } from '@/components/common'
import { Input } from '@/components/form'
import { MESSAGES } from '@/constants/messages'
import { useInvoiceActions } from '../services'
import type { IInvoiceResponse } from '../../types'

const schema = Yup.object().shape({
  justification: Yup.string().required(MESSAGES.validation.required)
})

interface ModalCancelInvoiceProps {
  open: boolean
  invoice: IInvoiceResponse
  onClose: () => void
  onConfirm: () => void
}

const ModalCancelInvoice = ({
  open,
  invoice,
  onClose,
  onConfirm
}: ModalCancelInvoiceProps) => {
  const { delInvoice, loadingAction } = useInvoiceActions()

  return (
    <Formik
      initialValues={{ justification: '' }}
      validationSchema={schema}
      onSubmit={(values, { resetForm }) => {
        toast
          .promise(
            delInvoice({ id: invoice.id, justification: values.justification }),
            {
              loading: 'Cancelando...',
              success: 'Fatura cancelada com sucesso!',
              error: 'Não foi possível cancelar a fatura.'
            }
          )
          .then(() => {
            resetForm()
            onConfirm()
          })
      }}
    >
      {({ submitForm }) => (
        <ModalContainer
          title="Cancelar Fatura"
          open={open}
          onClose={onClose}
          onConfirm={submitForm}
          confirmText="Enviar"
          loading={loadingAction}
        >
          <Form className="flex flex-col gap-4">
            <Input
              name="justification"
              label="Motivo"
              rows={4}
              maxLength={200}
              required
            />
          </Form>
        </ModalContainer>
      )}
    </Formik>
  )
}

export { ModalCancelInvoice }
