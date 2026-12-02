import type { FC } from 'react'
import { FormikProvider, useFormik } from 'formik'
import * as Yup from 'yup'
import { Modal } from '@/components/common'
import { Input, InputPhone } from '@/components/form'

interface TechnicalQRCodeProps {
  open: boolean
  onClose: () => void
  onConfirm: (data: { name: string; phone: string }) => void
}

const validationSchema = Yup.object().shape({
  name: Yup.string().required('Campo obrigatório'),
  phone: Yup.string()
    .required('Campo obrigatório')
    .test(
      'phone-digits',
      'Telefone incompleto',
      (value) => (value ?? '').replace(/\D/g, '').length >= 10
    )
})

const initialValues = { name: '', phone: '' }

const TechnicalQRCode: FC<TechnicalQRCodeProps> = ({
  open,
  onClose,
  onConfirm
}) => {
  const formik = useFormik({
    initialValues,
    enableReinitialize: true,
    validationSchema,
    onSubmit: ({ name, phone }) => {
      onConfirm({ name, phone: `55${phone.replace(/\D/g, '')}` })
      formik.resetForm()
      onClose()
    }
  })

  const handleClose = () => {
    formik.resetForm()
    onClose()
  }

  return (
    <Modal
      open={open}
      title="Gerar Credencial de Técnico"
      size="md"
      onClose={handleClose}
      onConfirm={formik.handleSubmit}
      confirmText="Gerar"
    >
      <FormikProvider value={formik}>
        <form className="flex flex-col gap-4">
          <Input name="name" label="Nome" required maxLength={150} />
          <InputPhone
            name="phone"
            label="Telefone"
            required
            placeholder="(00) 00000-0000"
          />
        </form>
      </FormikProvider>
    </Modal>
  )
}

export { TechnicalQRCode }
