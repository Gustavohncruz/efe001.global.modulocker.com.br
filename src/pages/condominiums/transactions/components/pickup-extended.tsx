import { useMemo, useState, type FC } from 'react'
import { FormikProvider, useFormik } from 'formik'
import { QRCodeCanvas } from 'qrcode.react'
import toast from 'react-hot-toast'
import { Modal, ModalContainer, Tooltip } from '@/components/common'
import { Button, Input, InputPhone, Select } from '@/components/form'
import { useTheme } from '@/theme'
import { fixNameCase, formatPhone } from '@/utils'
import type {
  IPickupExtendedForm,
  IPickupExtendedRecipient,
  IPickupExtendedResponse,
  ITransactionsResponse
} from '../../types'
import {
  PICKUP_EXTENDED_HOURS_MIN,
  pickupExtendedRecipientSchema,
  pickupExtendedSchema
} from '../schema'
import { useServicesPickupExtended } from '../services'

const CANVAS_ID = 'pickup-extended-qrcode-canvas'
const QUIET_ZONE = 25

interface PickupExtendedProps {
  open: boolean
  onClose: () => void
  data: ITransactionsResponse
}

const copyQrCodeImage = () => {
  const canvas = document.getElementById(CANVAS_ID) as HTMLCanvasElement | null
  if (!canvas) return

  const bordered = document.createElement('canvas')
  bordered.width = canvas.width + QUIET_ZONE * 2
  bordered.height = canvas.height + QUIET_ZONE * 2

  const ctx = bordered.getContext('2d')
  if (!ctx) return

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, bordered.width, bordered.height)
  ctx.drawImage(canvas, QUIET_ZONE, QUIET_ZONE)

  bordered.toBlob((blob) => {
    if (!blob) return
    navigator.clipboard
      .write([new ClipboardItem({ 'image/png': blob })])
      .then(() => toast.success('QR Code copiado!'))
      .catch(() => toast.error('Erro ao copiar o QR Code.'))
  })
}

/**
 * @param phone telefone vindo da API, normalmente com o DDI 55
 * @returns só os dígitos locais (DDD + número), para preencher o campo com máscara
 */
const toLocalPhone = (phone?: string) => {
  const digits = (phone ?? '').replace(/\D/g, '')

  return digits.length > 11 && digits.startsWith('55')
    ? digits.slice(2)
    : digits
}

const PickupExtended: FC<PickupExtendedProps> = ({ open, onClose, data }) => {
  const { theme } = useTheme()
  const [ticket, setTicket] = useState<IPickupExtendedResponse | null>(null)
  const [recipientOpen, setRecipientOpen] = useState(false)

  const residents = useMemo(() => data.residents ?? [], [data.residents])

  const {
    generatePickupExtended,
    generatingPickupExtended,
    sendPickupExtendedWhatsapp,
    sendingPickupExtendedWhatsapp
  } = useServicesPickupExtended(data.id)

  const residentOptions = useMemo(
    () =>
      residents.map(({ name, phone }, index) => ({
        value: String(index),
        label: fixNameCase(name),
        description: phone ? formatPhone(phone) : 'Sem telefone'
      })),
    [residents]
  )

  const formik = useFormik<IPickupExtendedForm>({
    initialValues: {
      residentIndex: residents.length ? '0' : '',
      expiresIntervalHours: 1
    },
    validationSchema: pickupExtendedSchema,
    onSubmit: async ({ residentIndex, expiresIntervalHours }) => {
      setTicket(null)
      const result = await generatePickupExtended(
        Number(expiresIntervalHours),
        residents[Number(residentIndex)]?.phone
      )
      if (result?.ticket) setTicket(result)
    }
  })

  const recipientFormik = useFormik<IPickupExtendedRecipient>({
    initialValues: { name: '', phone: '' },
    validationSchema: pickupExtendedRecipientSchema,
    onSubmit: (recipient) => {
      toast
        .promise(
          sendPickupExtendedWhatsapp(
            Number(formik.values.expiresIntervalHours),
            recipient
          ),
          {
            loading: 'Enviando QR de retirada por WhatsApp…',
            success: 'QR de retirada enviado por WhatsApp!',
            error: 'Falha ao enviar o QR de retirada por WhatsApp.'
          }
        )
        .catch(() => undefined)
      recipientFormik.resetForm()
      setRecipientOpen(false)
    }
  })

  const openRecipient = async () => {
    const errors = await formik.validateForm()
    if (Object.keys(errors).length) {
      formik.setTouched(
        Object.fromEntries(Object.keys(errors).map((key) => [key, true])),
        false
      )
      return
    }

    const resident = residents[Number(formik.values.residentIndex)]
    recipientFormik.resetForm({
      values: {
        name: resident ? fixNameCase(resident.name) : '',
        phone: toLocalPhone(resident?.phone)
      }
    })
    setRecipientOpen(true)
  }

  const closeRecipient = () => {
    recipientFormik.resetForm()
    setRecipientOpen(false)
  }

  const handleClose = () => {
    formik.resetForm()
    setTicket(null)
    onClose()
  }

  const busy = generatingPickupExtended || sendingPickupExtendedWhatsapp

  return (
    <>
      <ModalContainer
        title="Retirar expirado"
        open={open}
        size="lg"
        onClose={handleClose}
        loading={busy}
      >
        <div className="flex flex-col gap-6">
          <FormikProvider value={formik}>
            <form
              className="flex flex-col gap-4"
              onSubmit={(event) => event.preventDefault()}
            >
              <Select
                name="residentIndex"
                label="Destinatário"
                required
                options={residentOptions}
                disabled={busy}
              />
              <Input
                name="expiresIntervalHours"
                label="Validade (horas)"
                type="number"
                required
                min={PICKUP_EXTENDED_HOURS_MIN}
                disabled={busy}
              />
            </form>
          </FormikProvider>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button
              label="Enviar por WhatsApp"
              variant="outline"
              onClick={() => void openRecipient()}
              disabled={busy}
            />
            <Button
              label="Gerar QR"
              variant="primary"
              onClick={() => formik.handleSubmit()}
              disabled={busy}
            />
          </div>

          {ticket && (
            <div className="flex flex-col items-center gap-2">
              <Tooltip text="Clique para copiar a imagem">
                <QRCodeCanvas
                  id={CANVAS_ID}
                  value={ticket.ticket}
                  size={300}
                  className="cursor-pointer p-6"
                  style={{ backgroundColor: '#ffffff' }}
                  onClick={copyQrCodeImage}
                />
              </Tooltip>
              <span className="text-sm" style={{ color: theme.text.secondary }}>
                Expira em {new Date(ticket.expiresAt).toLocaleString('pt-BR')}
              </span>
            </div>
          )}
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

export { PickupExtended }
