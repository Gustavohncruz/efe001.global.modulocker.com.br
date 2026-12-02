import type { FC } from 'react'
import { FormikProvider, useFormik } from 'formik'
import * as Yup from 'yup'
import toast from 'react-hot-toast'
import { IconPhone } from '@tabler/icons-react'
import { InfoBanner, Modal } from '@/components/common'
import { InputPhone } from '@/components/form'
import { MESSAGES } from '@/constants/messages'
import { phoneValidate } from '@/utils'
import { useServicesResidentPhone } from '../services'

const phoneSchema = Yup.object().shape({
  phone: Yup.string()
    .required(MESSAGES.validation.required)
    .test('is-valid-phone', MESSAGES.validation.phone, (value) =>
      value ? phoneValidate(value) : false
    )
})

interface ModalChangePhoneProps {
  open: boolean
  accountId: string
  condoId: string
  condoCount: number
  onClose: () => void
  onChanged: () => void
}

const ModalChangePhone: FC<ModalChangePhoneProps> = ({
  open,
  accountId,
  condoId,
  condoCount,
  onClose,
  onChanged
}) => {
  const { changeResidentPhone, loadingPhone } = useServicesResidentPhone()

  const formik = useFormik({
    initialValues: { phone: '' },
    validationSchema: phoneSchema,
    onSubmit: ({ phone }) =>
      toast
        .promise(
          changeResidentPhone(accountId, {
            phone: `55${phone.replace(/\D/g, '')}`,
            condoId
          }),
          {
            loading: 'Trocando o telefone...',
            success: 'Telefone trocado com sucesso!',
            error: 'Falha ao trocar o telefone.'
          }
        )
        .then(() => {
          formik.resetForm()
          onChanged()
          onClose()
        })
  })

  const handleClose = () => {
    formik.resetForm()
    onClose()
  }

  return (
    <Modal
      open={open}
      title="Trocar telefone"
      Icon={<IconPhone size={22} />}
      confirmText="Trocar"
      onClose={handleClose}
      onConfirm={formik.submitForm}
      loading={loadingPhone}
    >
      <FormikProvider value={formik}>
        <div className="flex flex-col gap-4">
          <InfoBanner variant="warning">
            {`Muda o telefone em todos os ${condoCount} condomínio${condoCount === 1 ? '' : 's'} desta conta e no legado.`}
          </InfoBanner>
          <InputPhone name="phone" label="Novo telefone" required />
        </div>
      </FormikProvider>
    </Modal>
  )
}

export { ModalChangePhone }
