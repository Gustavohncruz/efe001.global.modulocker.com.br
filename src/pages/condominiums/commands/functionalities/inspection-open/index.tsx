import { useMemo, useState, type FC } from 'react'
import { FormikProvider, useFormik } from 'formik'
import { QRCodeCanvas } from 'qrcode.react'
import toast from 'react-hot-toast'
import {
  ModalContainer,
  Segmented,
  Tooltip,
  type SegOption
} from '@/components/common'
import { Button, Input, InputPhone, Select } from '@/components/form'
import { useTheme } from '@/theme'
import { formatPhone } from '@/utils'
import { useServicesInspectionOpen } from '../../services'
import {
  INSPECTION_GUEST_NAME_MAX_LENGTH,
  INSPECTION_OPEN_CREDITS_MAX,
  INSPECTION_OPEN_CREDITS_MIN,
  INSPECTION_OPEN_HOURS_MIN,
  inspectionOpenSchema
} from '../../schema'
import type {
  IInspectionOpenForm,
  IInspectionOpenRecipient,
  IInspectionOpenResponse,
  InspectionRecipientKind,
  InspectionUserKind
} from '../../types'
import { BoxPicker } from './box-picker'

const CANVAS_ID = 'inspection-open-qrcode-canvas'
const QUIET_ZONE = 25

const RECIPIENT_OPTIONS: SegOption<InspectionRecipientKind>[] = [
  { value: 'user', label: 'Usuário do sistema' },
  { value: 'guest', label: 'Pessoa externa' }
]

const USER_KIND_LABEL: Record<InspectionUserKind, string> = {
  backoffice: 'Backoffice',
  manager: 'Gestor'
}

const initialValues: IInspectionOpenForm = {
  recipientKind: 'user',
  userId: '',
  guestName: '',
  guestPhone: '',
  expiresIntervalHours: 1,
  credits: 1,
  tags: []
}

interface InspectionOpenProps {
  open: boolean
  onClose: () => void
  serialNumber: string
  condoId?: string
  initialTags?: number[]
  boxesSelectable: boolean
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

const InspectionOpen: FC<InspectionOpenProps> = ({
  open,
  onClose,
  serialNumber,
  condoId,
  initialTags,
  boxesSelectable
}) => {
  const { theme } = useTheme()
  const [ticket, setTicket] = useState<IInspectionOpenResponse | null>(null)

  const {
    users,
    modules,
    generateInspectionOpen,
    sendInspectionOpenWhatsapp,
    loadingUsers,
    loadingModules,
    generatingInspectionOpen,
    sendingInspectionOpenWhatsapp
  } = useServicesInspectionOpen(serialNumber, condoId, open, boxesSelectable)

  const validationSchema = useMemo(
    () => inspectionOpenSchema(boxesSelectable),
    [boxesSelectable]
  )

  const tagsOf = (values: IInspectionOpenForm) =>
    boxesSelectable ? values.tags : (initialTags ?? [])

  const formik = useFormik<IInspectionOpenForm>({
    initialValues,
    validationSchema,
    onSubmit: async (values) => {
      setTicket(null)
      const result = await generateInspectionOpen(values, tagsOf(values))
      if (result?.ticket) setTicket(result)
    }
  })

  const userOptions = useMemo(
    () =>
      users.map(({ id, name, phone, kind }) => ({
        value: id,
        label: name,
        description: `${USER_KIND_LABEL[kind]} · ${phone ? formatPhone(phone) : 'Sem telefone'}`
      })),
    [users]
  )

  const touchErrors = async () => {
    const errors = await formik.validateForm()
    if (!Object.keys(errors).length) return true

    formik.setTouched(
      Object.fromEntries(Object.keys(errors).map((key) => [key, true])),
      false
    )
    return false
  }

  const recipientOf = (
    values: IInspectionOpenForm
  ): IInspectionOpenRecipient | null => {
    if (values.recipientKind === 'guest') {
      return { name: values.guestName.trim(), phone: values.guestPhone }
    }

    const user = users.find(({ id }) => id === values.userId)
    return user?.phone ? { name: user.name, phone: user.phone } : null
  }

  const sendWhatsapp = async () => {
    if (!(await touchErrors())) return

    const recipient = recipientOf(formik.values)
    if (!recipient) {
      toast.error('O usuário escolhido não tem telefone cadastrado.')
      return
    }

    toast
      .promise(
        sendInspectionOpenWhatsapp(
          formik.values,
          tagsOf(formik.values),
          recipient
        ),
        {
          loading: 'Enviando QR de inspeção por WhatsApp…',
          success: 'QR de inspeção enviado por WhatsApp!',
          error: 'Falha ao enviar o QR de inspeção por WhatsApp.'
        }
      )
      .catch(() => undefined)
  }

  const toggleTag = (tag: number) => {
    const { tags } = formik.values
    formik.setFieldValue(
      'tags',
      tags.includes(tag) ? tags.filter((item) => item !== tag) : [...tags, tag]
    )
  }

  const handleClose = () => {
    formik.resetForm()
    setTicket(null)
    onClose()
  }

  const busy = generatingInspectionOpen || sendingInspectionOpenWhatsapp

  return (
    <ModalContainer
      title="Abertura para inspeção"
      open={open}
      size="2xl"
      onClose={handleClose}
      loading={busy}
    >
      <div className="flex flex-col gap-6">
        <FormikProvider value={formik}>
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => event.preventDefault()}
          >
            <Segmented
              value={formik.values.recipientKind}
              options={RECIPIENT_OPTIONS}
              onChange={(kind) => formik.setFieldValue('recipientKind', kind)}
            />

            {formik.values.recipientKind === 'user' ? (
              <Select
                name="userId"
                label="Usuário"
                required
                searchable
                options={userOptions}
                loading={loadingUsers}
                disabled={busy}
              />
            ) : (
              <>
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
              </>
            )}

            <Input
              name="expiresIntervalHours"
              label="Validade (horas)"
              type="number"
              required
              min={INSPECTION_OPEN_HOURS_MIN}
              disabled={busy}
            />
            <Input
              name="credits"
              label="Créditos"
              type="number"
              required
              min={INSPECTION_OPEN_CREDITS_MIN}
              max={INSPECTION_OPEN_CREDITS_MAX}
              disabled={busy}
            />

            {boxesSelectable ? (
              <BoxPicker
                modules={modules}
                loading={loadingModules}
                selected={formik.values.tags}
                onToggle={toggleTag}
                error={
                  formik.touched.tags && typeof formik.errors.tags === 'string'
                    ? formik.errors.tags
                    : undefined
                }
              />
            ) : (
              <span className="text-sm" style={{ color: theme.text.secondary }}>
                Boxes: {(initialTags ?? []).join(', ')}
              </span>
            )}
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

export { InspectionOpen }
