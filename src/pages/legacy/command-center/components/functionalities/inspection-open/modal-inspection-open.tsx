import { useState } from 'react'
import { FormikProvider, useFormik } from 'formik'
import { QRCodeCanvas } from 'qrcode.react'
import toast from 'react-hot-toast'
import { ModalContainer, Tooltip } from '@/components/common'
import { Button, Input, InputPhone } from '@/components/form'
import { toWhatsappPhone } from '@/services/condominiums'
import { useTheme } from '@/theme'
import type {
  IInspectionOpenForm,
  IInspectionOpenPayload,
  IInspectionOpenResponse,
} from '../../../../types'
import { useServicesCommandCenter } from '../../../services'
import {
  INSPECTION_GUEST_NAME_MAX_LENGTH,
  INSPECTION_HOURS_MIN,
  INSPECTION_TAG_MIN,
  inspectionOpenSchema,
} from './schema'

const CANVAS_ID = 'legacy-inspection-open-qrcode-canvas'
const QUIET_ZONE = 25

const initialValues: IInspectionOpenForm = {
  guestName: '',
  guestPhone: '',
  tag: '',
  expiresIntervalHours: 1,
}

interface ModalInspectionOpenProps {
  open: boolean
  serialNumber: string
  onClose: () => void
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

const ModalInspectionOpen = ({
  open,
  serialNumber,
  onClose,
}: ModalInspectionOpenProps) => {
  const { theme } = useTheme()
  const [ticket, setTicket] = useState<IInspectionOpenResponse | null>(null)

  const {
    postInspectionOpen,
    postInspectionOpenWhatsapp,
    loadingInspectionOpen,
    loadingInspectionOpenWhatsapp,
  } = useServicesCommandCenter()

  const payloadOf = ({
    guestName,
    guestPhone,
    tag,
    expiresIntervalHours,
  }: IInspectionOpenForm): IInspectionOpenPayload => ({
    serialNumber,
    tag: Number(tag),
    expiresIntervalHours: Number(expiresIntervalHours),
    guest: { name: guestName.trim(), phone: toWhatsappPhone(guestPhone) },
  })

  const formik = useFormik<IInspectionOpenForm>({
    initialValues,
    validationSchema: inspectionOpenSchema,
    onSubmit: async (values) => {
      setTicket(null)
      const result = await postInspectionOpen(payloadOf(values))
      if (result?.ticket) setTicket(result)
    },
  })

  const sendWhatsapp = async () => {
    const errors = await formik.validateForm()
    if (Object.keys(errors).length) {
      formik.setTouched(
        Object.fromEntries(Object.keys(errors).map((key) => [key, true])),
        false,
      )
      return
    }

    const payload = payloadOf(formik.values)

    toast
      .promise(
        postInspectionOpenWhatsapp({
          ...payload,
          name: payload.guest.name,
          phone: payload.guest.phone,
        }),
        {
          loading: 'Enviando QR de inspeção por WhatsApp…',
          success: 'QR de inspeção enviado por WhatsApp!',
          error: 'Falha ao enviar o QR de inspeção por WhatsApp.',
        },
      )
      .catch(() => undefined)
  }

  const handleClose = () => {
    formik.resetForm()
    setTicket(null)
    onClose()
  }

  const busy = loadingInspectionOpen || loadingInspectionOpenWhatsapp

  return (
    <ModalContainer
      title="Abertura para inspeção"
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
            <Input
              name="guestName"
              label="Nome"
              required
              maxLength={INSPECTION_GUEST_NAME_MAX_LENGTH}
              disabled={busy}
            />
            <InputPhone
              name="guestPhone"
              label="Telefone"
              required
              placeholder="(00) 00000-0000"
              disabled={busy}
            />
            <Input
              name="tag"
              label="Box"
              type="number"
              required
              min={INSPECTION_TAG_MIN}
              disabled={busy}
            />
            <Input
              name="expiresIntervalHours"
              label="Validade (horas)"
              type="number"
              required
              min={INSPECTION_HOURS_MIN}
              disabled={busy}
            />
          </form>
        </FormikProvider>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button
            label="Enviar por WhatsApp"
            variant="outline"
            onClick={() => void sendWhatsapp()}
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
  )
}

export { ModalInspectionOpen }
