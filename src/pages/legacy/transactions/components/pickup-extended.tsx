import { useState, type FC } from 'react'
import { FormikProvider, useFormik } from 'formik'
import toast from 'react-hot-toast'
import * as Yup from 'yup'
import { Modal, ModalContainer } from '@/components/common'
import { Button, Input, InputPhone } from '@/components/form'
import { MESSAGES } from '@/constants/messages'
import { toWhatsappPhone } from '@/services/condominiums'
import { fixNameCase } from '@/utils'
import type {
  ILegacyPickupExtendedRecipient,
  ILegacyTransactionTicket,
  ILegacyTransactionsResponse
} from '../../types'
import { useLegacyTransactionsActions } from '../services'

interface LegacyPickupExtendedProps {
  open: boolean
  data: ILegacyTransactionsResponse
  onClose: () => void
  onTicket: (ticket: ILegacyTransactionTicket) => void
  onDone?: () => void
}

const recipientSchema = Yup.object({
  name: Yup.string().trim().required(MESSAGES.validation.required),
  phone: Yup.string()
    .required(MESSAGES.validation.required)
    .test(
      'phone-digits',
      'Telefone incompleto',
      (value) => (value ?? '').replace(/\D/g, '').length >= 10
    )
})

/**
 * @param phone telefone do legado, com ou sem o DDI 55
 * @returns só os dígitos locais (DDD + número), para preencher o campo com máscara
 */
const toLocalPhone = (phone?: string | null) => {
  const digits = (phone ?? '').replace(/\D/g, '')

  return digits.length > 11 && digits.startsWith('55')
    ? digits.slice(2)
    : digits
}

const LegacyPickupExtended: FC<LegacyPickupExtendedProps> = ({
  open,
  data,
  onClose,
  onTicket,
  onDone
}) => {
  const [recipientOpen, setRecipientOpen] = useState(false)

  const { pickupExtendedTransaction, pickupExtendedWhatsapp, loadingAction } =
    useLegacyTransactionsActions()

  const recipientFormik = useFormik<ILegacyPickupExtendedRecipient>({
    initialValues: { name: '', phone: '' },
    validationSchema: recipientSchema,
    onSubmit: ({ name, phone }) => {
      toast
        .promise(
          pickupExtendedWhatsapp(data.id, {
            name: name.trim(),
            phone: toWhatsappPhone(phone)
          }),
          {
            loading: 'Enviando QR de retirada por WhatsApp…',
            success: 'QR de retirada enviado por WhatsApp!',
            error: 'Falha ao enviar o QR de retirada por WhatsApp.'
          }
        )
        .then(() => onDone?.())
        .catch(() => undefined)
      closeRecipient()
      onClose()
    }
  })

  const generateQrCode = () => {
    onClose()

    toast
      .promise(pickupExtendedTransaction(data.id), {
        loading: 'Gerando QR Code...',
        success: 'QR Code gerado!',
        error: 'Falha ao gerar o QR Code.'
      })
      .then((response) => {
        if (response?.ticket) onTicket(response)
        onDone?.()
      })
      .catch(() => undefined)
  }

  const openRecipient = () => {
    recipientFormik.resetForm({
      values: {
        name: data.recipient?.name ? fixNameCase(data.recipient.name) : '',
        phone: toLocalPhone(data.recipient?.phone)
      }
    })
    setRecipientOpen(true)
  }

  const closeRecipient = () => {
    recipientFormik.resetForm()
    setRecipientOpen(false)
  }

  return (
    <>
      <ModalContainer
        title="Renovar e retirar"
        open={open}
        size="md"
        onClose={onClose}
        loading={loadingAction}
      >
        <div className="flex flex-col gap-6">
          <span className="text-sm">
            Libera a retirada da encomenda vencida no box {data.tag}. Exiba o QR
            Code na tela ou envie para o morador por WhatsApp.
          </span>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button
              label="Enviar por WhatsApp"
              variant="outline"
              onClick={openRecipient}
              disabled={loadingAction}
            />
            <Button
              label="Gerar QR"
              variant="primary"
              onClick={generateQrCode}
              disabled={loadingAction}
            />
          </div>
        </div>
      </ModalContainer>

      <Modal
        open={recipientOpen}
        title="Enviar Retirada por WhatsApp"
        size="md"
        onClose={closeRecipient}
        onConfirm={recipientFormik.handleSubmit}
        confirmText="Enviar"
      >
        <FormikProvider value={recipientFormik}>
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
    </>
  )
}

export { LegacyPickupExtended }
