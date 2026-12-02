import { useEffect, useMemo, useRef, useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { QRCodeCanvas } from 'qrcode.react'
import { IconBrandWhatsapp, IconCopy, IconQrcode } from '@tabler/icons-react'
import { IconButton } from '@/components/common'
import { useTheme, withAlpha } from '@/theme'
import { formatPhone } from '@/utils'
import { useLoginStore } from '@/store'
import type {
  ITransactionPhoneMessageResponse,
  ITransactionResidents
} from '../../../types'
import { useWhatsappMessage } from '../../services'
import { TransactionMessagesSkeleton } from './skeletons'
import { getTwilioErrorMessage } from '../../constants/twilio-error-codes'

const MSG_STATUS: Record<string, string> = {
  read: 'Lida',
  delivered: 'Entregue',
  sent: 'Enviada',
  undelivered: 'Não entregue'
}

interface StatusStyle {
  bg: string
  fg: string
}

type MessageItem = {
  resident: ITransactionResidents
  message?: ITransactionPhoneMessageResponse
}

const MessageCard: FC<{
  resident: ITransactionResidents
  message: ITransactionPhoneMessageResponse
  onCopy: (value?: string) => void
}> = ({ resident, message, onCopy }) => {
  const { theme } = useTheme()
  const isBackoffice = useLoginStore().currentAccount?.type === 'backoffice'

  const qrWrapperRef = useRef<HTMLDivElement>(null)

  const getStatusStyle = (status?: string): StatusStyle => {
    switch (status) {
      case 'delivered':
      case 'read':
        return {
          bg: withAlpha(theme.text.success, 0.12),
          fg: theme.text.success ?? theme.text.primary
        }
      case 'sent':
        return {
          bg: withAlpha(theme.text.warning, 0.12),
          fg: theme.text.warning ?? theme.text.primary
        }
      case 'undelivered':
        return {
          bg: withAlpha(theme.text.error, 0.12),
          fg: theme.text.error ?? theme.text.primary
        }
      default:
        return { bg: withAlpha(theme.text.opacity, 0.12), fg: theme.text.opacity ?? theme.text.primary }
    }
  }

  const residentLabel = useMemo(() => {
    const name = (message?.args?.name ?? resident?.name ?? '-').toUpperCase()
    const phone = message?.to ?? resident?.phone ?? ''
    return phone ? `${name} - ${formatPhone(phone)}` : name
  }, [resident, message])

  const statusStyle = useMemo(
    () => getStatusStyle(message?.sentStatus),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [message?.sentStatus, theme]
  )

  const sortedHookSteps = useMemo(
    () =>
      [...(message?.hookSteps ?? [])].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [message?.hookSteps]
  )

  const qrValue = resident?.qrCodes?.[0]?.qrcode ?? message?.args?.qrcodeData ?? ''
  const password =
    message?.args?.password ?? resident?.whatsappMessage?.args?.password ?? ''

  const handleCopyQrCode = async () => {
    const canvas = qrWrapperRef.current?.querySelector('canvas')
    if (!canvas) return
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/png')
      )
      if (!blob) throw new Error('toBlob failed')
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      toast.success('QR Code copiado!')
    } catch {
      toast.error('Não foi possível copiar o QR Code')
    }
  }

  const formatFullDate = (date: string) => {
    const parsed = new Date(date)
    if (Number.isNaN(parsed.getTime())) return date
    return parsed.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  return (
    <div
      className="rounded-xl border p-3 text-left"
      style={{ borderColor: theme.border.secondary }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <IconBrandWhatsapp size={20} style={{ color: theme.text.opacity }} />
          <div className="flex flex-col">
            <span
              className="text-xs font-semibold"
              style={{ color: theme.text.opacity }}
            >
              {residentLabel}
            </span>
            <span
              className="text-[0.65rem]"
              style={{ color: theme.text.opacity }}
            >
              {message?.contentVariables?.modulocker?.toUpperCase() ?? '-'}
            </span>
          </div>
        </div>
        <span
          className="rounded px-1.5 py-0.5 text-[0.65rem] whitespace-nowrap"
          style={{ backgroundColor: statusStyle.bg, color: statusStyle.fg }}
        >
          {MSG_STATUS[message?.sentStatus] ?? 'Desconhecido'}
        </span>
      </div>

      <div className="mt-3 flex items-start justify-start gap-3">
        {qrValue && isBackoffice && (
          <>
            <div
              className="inline-flex shrink-0 cursor-pointer flex-col items-center overflow-hidden rounded-md border transition-colors"
              style={{ borderColor: theme.border.secondary }}
              onClick={handleCopyQrCode}
            >
              <QRCodeCanvas
                value={qrValue}
                size={90}
                bgColor="#ffffff"
                fgColor="#000000"
                level="M"
                marginSize={4}
              />
              <span
                className="text-[0.65rem] font-medium"
                style={{ color: theme.text.opacity }}
              >
                COPIAR
              </span>
            </div>
            <div ref={qrWrapperRef} className="hidden" aria-hidden>
              <QRCodeCanvas
                value={qrValue}
                size={400}
                bgColor="#ffffff"
                fgColor="#000000"
                level="M"
                marginSize={4}
              />
            </div>
          </>
        )}
        <div className="flex w-full flex-1 flex-col gap-3">
          <div
            className="min-h-20 overflow-y-auto rounded-md border p-2.5 text-left"
            style={{
              borderColor: theme.border.secondary,
              backgroundColor: theme.background.primary
            }}
          >
            <span className="text-sm" style={{ color: theme.text.opacity }}>
              {message?.solvedMessage ?? '-'}
            </span>
          </div>
          {password && (
            <div
              className="flex items-center justify-between gap-2 rounded-md border p-2.5"
              style={{
                borderColor: theme.border.secondary,
                backgroundColor: theme.background.primary
              }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="text-sm font-semibold"
                  style={{ color: theme.text.opacity }}
                >
                  SENHA
                </span>
                <span
                  className="text-base font-semibold"
                  style={{ color: theme.text.primary }}
                >
                  {isBackoffice ? password : '******'}
                </span>
              </div>
              {isBackoffice && (
                <IconButton onClick={() => onCopy(password)}>
                  <IconCopy size={16} />
                </IconButton>
              )}
            </div>
          )}
        </div>
      </div>

      {sortedHookSteps.length > 0 && (
        <div className="mt-3 flex flex-col gap-1">
          <span
            className="text-xs font-semibold uppercase tracking-wide"
            style={{ color: theme.text.opacity }}
          >
            Histórico de status
          </span>
          <div className="flex flex-col gap-1">
            {sortedHookSteps.map((step) => {
              const stepStyle = getStatusStyle(step.toStatus)
              const errorCode = step.twilioPayload?.ErrorCode
              const hasErrorCode =
                errorCode !== undefined &&
                errorCode !== null &&
                String(errorCode).trim() !== '' &&
                String(errorCode).trim() !== '0'
              const errorMessage = hasErrorCode
                ? getTwilioErrorMessage(errorCode)
                : null
              return (
                <div
                  key={step.id}
                  className="flex items-center justify-between rounded-md border px-2.5 py-1.5"
                  style={{
                    borderColor: theme.border.secondary,
                    backgroundColor: theme.background.secondary
                  }}
                >
                  <div className="flex flex-col items-start gap-0.5">
                    <span
                      className="text-xs"
                      style={{ color: theme.text.opacity }}
                    >
                      {formatFullDate(step.createdAt)}
                    </span>
                    {hasErrorCode && (
                      <span
                        className="text-xs font-medium"
                        style={{ color: theme.text.error }}
                      >
                        <span className="font-bold">{errorCode}</span>
                        {errorMessage ? ` — ${errorMessage}` : ''}
                      </span>
                    )}
                  </div>
                  <span
                    className="shrink-0 rounded px-1.5 py-0.5 text-[0.65rem] whitespace-nowrap"
                    style={{ backgroundColor: stepStyle.bg, color: stepStyle.fg }}
                  >
                    {MSG_STATUS[step.toStatus] ?? step.toStatus}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

const QrCodeCard: FC<{
  resident: ITransactionResidents
  onCopy: (value?: string) => void
}> = ({ resident, onCopy }) => {
  const { theme } = useTheme()
  const isBackoffice = useLoginStore().currentAccount?.type === 'backoffice'

  const qrWrapperRef = useRef<HTMLDivElement>(null)

  const residentLabel = useMemo(() => {
    const name = (resident?.name ?? '-').toUpperCase()
    const phone = resident?.phone ?? ''
    return phone ? `${name} - ${formatPhone(phone)}` : name
  }, [resident])

  const qrValue = resident?.qrCodes?.[0]?.qrcode ?? ''
  const code = resident?.code ?? ''

  const handleCopyQrCode = async () => {
    const canvas = qrWrapperRef.current?.querySelector('canvas')
    if (!canvas) return
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/png')
      )
      if (!blob) throw new Error('toBlob failed')
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      toast.success('QR Code copiado!')
    } catch {
      toast.error('Não foi possível copiar o QR Code')
    }
  }

  return (
    <div
      className="rounded-xl border p-3 text-left"
      style={{ borderColor: theme.border.secondary }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <IconQrcode size={20} style={{ color: theme.text.opacity }} />
          <div className="flex flex-col">
            <span
              className="text-xs font-semibold"
              style={{ color: theme.text.opacity }}
            >
              {residentLabel}
            </span>
            <span
              className="text-[0.65rem]"
              style={{ color: theme.text.opacity }}
            >
              Sem mensagem enviada
            </span>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-start justify-start gap-3">
        {qrValue && isBackoffice && (
          <>
            <div
              className="inline-flex shrink-0 cursor-pointer flex-col items-center overflow-hidden rounded-md border transition-colors"
              style={{ borderColor: theme.border.secondary }}
              onClick={handleCopyQrCode}
            >
              <QRCodeCanvas
                value={qrValue}
                size={90}
                bgColor="#ffffff"
                fgColor="#000000"
                level="M"
                marginSize={4}
              />
              <span
                className="text-[0.65rem] font-medium"
                style={{ color: theme.text.opacity }}
              >
                COPIAR
              </span>
            </div>
            <div ref={qrWrapperRef} className="hidden" aria-hidden>
              <QRCodeCanvas
                value={qrValue}
                size={400}
                bgColor="#ffffff"
                fgColor="#000000"
                level="M"
                marginSize={4}
              />
            </div>
          </>
        )}
        <div className="flex w-full flex-1 flex-col gap-3">
          {code && (
            <div
              className="flex items-center justify-between gap-2 rounded-md border p-2.5"
              style={{
                borderColor: theme.border.secondary,
                backgroundColor: theme.background.primary
              }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="text-sm font-semibold"
                  style={{ color: theme.text.opacity }}
                >
                  CÓDIGO
                </span>
                <span
                  className="text-base font-semibold"
                  style={{ color: theme.text.primary }}
                >
                  {isBackoffice ? code : '******'}
                </span>
              </div>
              {isBackoffice && (
                <IconButton onClick={() => onCopy(code)}>
                  <IconCopy size={16} />
                </IconButton>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

interface TransactionMessageProps {
  data: ITransactionResidents[]
  onLoadingChange?: (loading: boolean) => void
}

const TransactionMessage: FC<TransactionMessageProps> = ({
  data,
  onLoadingChange
}) => {
  const [items, setItems] = useState<MessageItem[]>([])
  const [loading, setLoading] = useState(Boolean(data?.length))

  const { getWhatsappMessage } = useWhatsappMessage()

  const onLoadingChangeRef = useRef(onLoadingChange)
  onLoadingChangeRef.current = onLoadingChange

  useEffect(() => {
    let cancelled = false

    const updateLoading = (value: boolean) => {
      setLoading(value)
      onLoadingChangeRef.current?.(value)
    }

    const load = async () => {
      if (!data?.length) {
        setItems([])
        updateLoading(false)
        return
      }
      updateLoading(true)
      const results: MessageItem[] = []
      for (const resident of data) {
        const id = resident?.whatsappMessage?.id
        if (id) {
          try {
            const message = await getWhatsappMessage(id)
            if (cancelled) return
            if (message) results.push({ resident, message })
          } catch {
            if (cancelled) return
          }
          continue
        }
        // Destinatário sem mensagem WhatsApp, mas com QR Code / código de
        // retirada: ainda deve aparecer no painel.
        if (resident?.qrCodes?.length) {
          results.push({ resident })
        }
      }
      if (!cancelled) {
        setItems(results)
        updateLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  const handleCopy = (value?: string) => {
    if (!value) return
    navigator.clipboard
      .writeText(value)
      .then(() => toast.success('Copiado!'))
      .catch(() => toast.error('Falha ao copiar'))
  }

  if (loading) {
    return <TransactionMessagesSkeleton lineCount={data?.length || 1} />
  }

  if (!items.length) {
    return (
      <div className="flex h-full items-center justify-center">
        <span className="text-sm">Nenhuma mensagem enviada</span>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {items.map(({ resident, message }) =>
        message ? (
          <MessageCard
            key={message.id}
            resident={resident}
            message={message}
            onCopy={handleCopy}
          />
        ) : (
          <QrCodeCard key={resident.id} resident={resident} onCopy={handleCopy} />
        )
      )}
    </div>
  )
}

export { TransactionMessage }
