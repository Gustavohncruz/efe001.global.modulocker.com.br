import { useState, type FC } from 'react'
import { FormikProvider, useFormik } from 'formik'
import { QRCodeCanvas } from 'qrcode.react'
import toast from 'react-hot-toast'
import { Modal, ModalContainer, Tooltip } from '@/components/common'
import { Button, Input, InputPhone, Select } from '@/components/form'
import { useTheme } from '@/theme'
import { useServicesAlarmCommand } from '../../services'
import {
  ALARM_COMMAND_CREDITS_MAX,
  ALARM_COMMAND_CREDITS_MIN,
  ALARM_COMMAND_HOURS_MIN,
  ALARM_COMMAND_MINUTES_MAX,
  ALARM_COMMAND_MINUTES_MIN,
  alarmCommandNeedsMinutes,
  alarmCommandRecipientSchema,
  alarmCommandSchema
} from '../../schema'
import type {
  AlarmCommandAction,
  IAlarmCommandForm,
  IAlarmCommandRecipient,
  IAlarmCommandResponse
} from '../../types'

const CANVAS_ID = 'alarm-command-qrcode-canvas'
const QUIET_ZONE = 25

const ACTION_OPTIONS: { value: AlarmCommandAction; label: string }[] = [
  { value: 'inhibit-siren', label: 'Inibir sirene' },
  { value: 'disable', label: 'Desarmar por tempo' },
  { value: 'rearm', label: 'Rearmar' },
  { value: 'status', label: 'Consultar status' }
]

const initialValues: IAlarmCommandForm = {
  action: 'inhibit-siren',
  minutes: 10,
  expiresIntervalHours: 1,
  credits: 1
}

const initialRecipient: IAlarmCommandRecipient = { name: '', phone: '' }

interface AlarmCommandProps {
  open: boolean
  onClose: () => void
  serialNumber: string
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

const AlarmCommand: FC<AlarmCommandProps> = ({ open, onClose, serialNumber }) => {
  const { theme } = useTheme()
  const [command, setCommand] = useState<IAlarmCommandResponse | null>(null)
  const [recipientOpen, setRecipientOpen] = useState(false)

  const {
    generateAlarmCommand,
    generatingAlarmCommand,
    sendAlarmCommandWhatsapp,
    sendingAlarmCommandWhatsapp
  } = useServicesAlarmCommand(serialNumber)

  const formik = useFormik<IAlarmCommandForm>({
    initialValues,
    validationSchema: alarmCommandSchema,
    onSubmit: async (values) => {
      setCommand(null)
      const result = await generateAlarmCommand(values)
      if (result?.ticket) setCommand(result)
    }
  })

  const recipientFormik = useFormik<IAlarmCommandRecipient>({
    initialValues: initialRecipient,
    validationSchema: alarmCommandRecipientSchema,
    onSubmit: ({ name, phone }) => {
      toast.promise(
        sendAlarmCommandWhatsapp(formik.values, {
          name,
          phone: `55${phone.replace(/\D/g, '')}`
        }),
        {
          loading: 'Enviando comando por WhatsApp…',
          success: 'Comando do alarme enviado por WhatsApp!',
          error: 'Falha ao enviar o comando por WhatsApp.'
        }
      )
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
    setRecipientOpen(true)
  }

  const closeRecipient = () => {
    recipientFormik.resetForm()
    setRecipientOpen(false)
  }

  const handleClose = () => {
    formik.resetForm()
    setCommand(null)
    onClose()
  }

  const busy = generatingAlarmCommand || sendingAlarmCommandWhatsapp

  return (
    <>
      <ModalContainer
        title="Comando do Alarme"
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
                name="action"
                label="Ação"
                required
                options={ACTION_OPTIONS}
                disabled={busy}
              />
              {alarmCommandNeedsMinutes(formik.values.action) && (
                <Input
                  name="minutes"
                  label="Minutos"
                  type="number"
                  required
                  min={ALARM_COMMAND_MINUTES_MIN}
                  max={ALARM_COMMAND_MINUTES_MAX}
                  disabled={busy}
                />
              )}
              <Input
                name="expiresIntervalHours"
                label="Validade (horas)"
                type="number"
                required
                min={ALARM_COMMAND_HOURS_MIN}
                disabled={busy}
              />
              <Input
                name="credits"
                label="Créditos"
                type="number"
                required
                min={ALARM_COMMAND_CREDITS_MIN}
                max={ALARM_COMMAND_CREDITS_MAX}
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

          {command && (
            <div className="flex flex-col items-center gap-2">
              <Tooltip text="Clique para copiar a imagem">
                <QRCodeCanvas
                  id={CANVAS_ID}
                  value={command.ticket}
                  size={300}
                  className="cursor-pointer p-6"
                  style={{ backgroundColor: '#ffffff' }}
                  onClick={copyQrCodeImage}
                />
              </Tooltip>
              <span className="text-sm" style={{ color: theme.text.secondary }}>
                Expira em {new Date(command.expiresAt).toLocaleString('pt-BR')}
              </span>
            </div>
          )}
        </div>
      </ModalContainer>

      <Modal
        open={recipientOpen}
        title="Enviar Comando por WhatsApp"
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

export { AlarmCommand }
