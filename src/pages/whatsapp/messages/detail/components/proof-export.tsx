import { useRef, useState, type FC, type ReactNode } from 'react'
import dayjs from 'dayjs'
import { toBlob } from 'html-to-image'
import toast from 'react-hot-toast'
import { ModalContainer } from '@/components/common'
import { formatPhone } from '@/utils'
import type { IWppMessageDetail, IWppTrailAttempt } from '../../../types'
import {
  errorText,
  formatterLabel,
  internalStatusLabel,
  messageStatus,
  sourceLabel
} from '../../components'
import { buildTrailTimeline } from './timeline-events'

const SHEET_WIDTH = 820

const sheet = {
  text: '#0F172A',
  muted: '#64748B',
  border: '#CBD5E1',
  head: '#F1F5F9',
  success: '#15803D',
  error: '#B91C1C',
  warning: '#B45309',
  brand: '#FF6500'
}

const toneColor: Record<string, string> = {
  default: sheet.muted,
  primary: sheet.brand,
  success: sheet.success,
  warning: sheet.warning,
  error: sheet.error
}

const formatDateTime = (value?: string | null) =>
  value ? dayjs(value).format('DD/MM/YYYY HH:mm:ss') : '—'

const Cell: FC<{
  label: string
  children: ReactNode
  span?: number
  valueColor?: string
}> = ({ label, children, span = 3, valueColor }) => (
  <div
    className="border-r border-b px-3 py-2"
    style={{
      borderColor: sheet.border,
      gridColumn: `span ${span} / span ${span}`
    }}
  >
    <div
      className="text-[10px] font-semibold tracking-wide uppercase"
      style={{ color: sheet.muted }}
    >
      {label}
    </div>
    <div
      className="mt-0.5 text-[13px] font-medium break-words"
      style={{ color: valueColor ?? sheet.text }}
    >
      {children}
    </div>
  </div>
)

const Grid: FC<{ children: ReactNode }> = ({ children }) => (
  <div
    className="grid grid-cols-12 border-t border-l"
    style={{ borderColor: sheet.border }}
  >
    {children}
  </div>
)

const SheetSection: FC<{ title: string; children: ReactNode }> = ({
  title,
  children
}) => (
  <div className="mt-5">
    <div
      className="mb-2 text-[11px] font-bold tracking-wider uppercase"
      style={{ color: sheet.muted }}
    >
      {title}
    </div>
    {children}
  </div>
)

const HeadCell: FC<{ children: ReactNode; span: number }> = ({
  children,
  span
}) => (
  <div
    className="border-r border-b px-3 py-1.5 text-[10px] font-bold tracking-wide uppercase"
    style={{
      borderColor: sheet.border,
      backgroundColor: sheet.head,
      color: sheet.muted,
      gridColumn: `span ${span} / span ${span}`
    }}
  >
    {children}
  </div>
)

const BodyCell: FC<{
  children: ReactNode
  span: number
  color?: string
}> = ({ children, span, color }) => (
  <div
    className="border-r border-b px-3 py-1.5 text-[12px] break-words"
    style={{
      borderColor: sheet.border,
      color: color ?? sheet.text,
      gridColumn: `span ${span} / span ${span}`
    }}
  >
    {children}
  </div>
)

const AttemptRows = ({ trail }: { trail: IWppTrailAttempt[] }) => (
  <>
    <HeadCell span={1}>Nº</HeadCell>
    <HeadCell span={2}>Aceite</HeadCell>
    <HeadCell span={2}>Situação</HeadCell>
    <HeadCell span={2}>Criada</HeadCell>
    <HeadCell span={2}>Entregue</HeadCell>
    <HeadCell span={2}>Lida</HeadCell>
    <HeadCell span={1}>Hooks</HeadCell>

    {trail.map((attempt) => {
      const status = messageStatus({
        effectiveStatus: attempt.effectiveStatus ?? undefined,
        internalStatus: attempt.acceptedByTwilio ? 'SENT' : 'SEND_ERROR'
      })
      const erro = errorText(attempt.errorCode, attempt.errorFamily)

      return (
        <div
          key={attempt.attemptNumber}
          className="col-span-12 grid grid-cols-12"
        >
          <BodyCell span={1}>{attempt.attemptNumber}</BodyCell>
          <BodyCell
            span={2}
            color={attempt.acceptedByTwilio ? sheet.success : sheet.error}
          >
            {attempt.acceptedByTwilio ? 'Aceita' : 'Rejeitada'}
          </BodyCell>
          <BodyCell span={2} color={toneColor[status.tone]}>
            {status.label}
          </BodyCell>
          <BodyCell span={2}>{formatDateTime(attempt.createdAt)}</BodyCell>
          <BodyCell span={2}>{formatDateTime(attempt.deliveredAt)}</BodyCell>
          <BodyCell span={2}>{formatDateTime(attempt.readAt)}</BodyCell>
          <BodyCell span={1}>{attempt.hookCount}</BodyCell>

          {attempt.twilioSid && (
            <BodyCell span={erro ? 6 : 12}>
              SID Twilio: {attempt.twilioSid}
              {attempt.from && ` · saída ${formatPhone(attempt.from)}`}
            </BodyCell>
          )}
          {erro && (
            <BodyCell span={attempt.twilioSid ? 6 : 12} color={sheet.error}>
              {erro}
              {attempt.errorDescription && ` — ${attempt.errorDescription}`}
            </BodyCell>
          )}
        </div>
      )
    })}
  </>
)

/**
 * @param message mensagem completa do read-model wpp-insights
 * @returns folha do comprovante em fundo branco, independente do tema da app
 */
const ProofSheet: FC<{ message: IWppMessageDetail }> = ({ message }) => {
  const status = messageStatus(message)
  const events = buildTrailTimeline(message.trail)
  const erro = errorText(message.lastErrorCode, message.lastErrorFamily)

  return (
    <div
      className="px-7 py-6"
      style={{
        width: SHEET_WIDTH,
        backgroundColor: '#FFFFFF',
        color: sheet.text,
        fontFamily:
          'Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
      }}
    >
      <div
        className="flex items-start justify-between gap-4 border-b pb-4"
        style={{ borderColor: sheet.border }}
      >
        <div>
          <div className="text-lg font-bold">
            Comprovante de envio de mensagem
          </div>
          <div className="text-[12px]" style={{ color: sheet.muted }}>
            WhatsApp · Modulocker
          </div>
        </div>
        <div className="text-right text-[11px]" style={{ color: sheet.muted }}>
          <div>Emitido em</div>
          <div className="font-semibold" style={{ color: sheet.text }}>
            {dayjs().format('DD/MM/YYYY HH:mm:ss')}
          </div>
        </div>
      </div>

      <SheetSection title="Dados da mensagem">
        <Grid>
          <Cell label="Destinatário" span={4}>
            {formatPhone(message.to)}
            <span
              className="ml-2 text-[11px] font-normal"
              style={{ color: sheet.muted }}
            >
              {message.senderFrom
                ? `via ${formatPhone(message.senderFrom)}`
                : 'sem número de saída'}
            </span>
          </Cell>
          <Cell label="Tipo" span={5}>
            {formatterLabel(message.formatter)}
            <span
              className="ml-2 text-[11px] font-normal"
              style={{ color: sheet.muted }}
            >
              {message.templateId ?? 'sem template'}
            </span>
          </Cell>
          <Cell label="Status" span={3} valueColor={toneColor[status.tone]}>
            {status.label}
          </Cell>

          <Cell label="Tentativas" span={3}>
            {message.attemptCount}
            {message.resent && (
              <span
                className="ml-2 text-[11px] font-normal"
                style={{ color: sheet.muted }}
              >
                com reenvio
              </span>
            )}
          </Cell>
          <Cell label="Origem" span={3}>
            {sourceLabel(message.source)}
            <span
              className="ml-2 text-[11px] font-normal"
              style={{ color: sheet.muted }}
            >
              {internalStatusLabel(message.internalStatus)}
            </span>
          </Cell>
          <Cell label="Enviada em" span={3}>
            {formatDateTime(message.messageCreatedAt)}
          </Cell>
          <Cell label="Entregue em" span={3}>
            {formatDateTime(message.deliveredAt)}
          </Cell>

          <Cell label="Lida em" span={3}>
            {formatDateTime(message.readAt)}
          </Cell>
          <Cell label="ID da mensagem" span={9}>
            <span className="font-mono text-[12px]">{message.messageId}</span>
          </Cell>

          {(erro || message.errorDescription) && (
            <Cell label="Erro" span={12} valueColor={sheet.error}>
              {[erro, message.errorDescription].filter(Boolean).join(' — ')}
            </Cell>
          )}
        </Grid>
      </SheetSection>

      <SheetSection title={`Linha do tempo do envio (${events.length})`}>
        <Grid>
          <HeadCell span={3}>Data e hora</HeadCell>
          <HeadCell span={4}>Evento</HeadCell>
          <HeadCell span={2}>Tentativa</HeadCell>
          <HeadCell span={3}>Detalhe</HeadCell>

          {events.length ? (
            events.map((event) => (
              <div key={event.key} className="col-span-12 grid grid-cols-12">
                <BodyCell span={3}>{formatDateTime(event.at)}</BodyCell>
                <BodyCell
                  span={4}
                  color={event.tone === 'error' ? sheet.error : sheet.text}
                >
                  {event.title}
                </BodyCell>
                <BodyCell span={2}>{event.attempt}</BodyCell>
                <BodyCell span={3} color={sheet.muted}>
                  {event.description ?? '—'}
                </BodyCell>
              </div>
            ))
          ) : (
            <BodyCell span={12} color={sheet.muted}>
              Sem histórico disponível
            </BodyCell>
          )}
        </Grid>
      </SheetSection>

      <SheetSection title={`Tentativas (${message.trail?.length ?? 0})`}>
        <Grid>
          {message.trail?.length ? (
            <AttemptRows trail={message.trail} />
          ) : (
            <BodyCell span={12} color={sheet.muted}>
              Nenhuma tentativa registrada
            </BodyCell>
          )}
        </Grid>
      </SheetSection>

      <div
        className="mt-5 border-t pt-3 text-[10px]"
        style={{ borderColor: sheet.border, color: sheet.muted }}
      >
        Documento gerado automaticamente pela plataforma Modulocker a partir dos
        registros de envio e dos callbacks recebidos da Twilio.
      </div>
    </div>
  )
}

interface ProofExportModalProps {
  message: IWppMessageDetail
  open: boolean
  onClose: () => void
}

const ProofExportModal: FC<ProofExportModalProps> = ({
  message,
  open,
  onClose
}) => {
  const sheetRef = useRef<HTMLDivElement>(null)
  const [copying, setCopying] = useState(false)

  const copyAsPng = async () => {
    if (!sheetRef.current) return

    setCopying(true)
    try {
      const blob = await toBlob(sheetRef.current, {
        backgroundColor: '#FFFFFF',
        pixelRatio: 2,
        width: SHEET_WIDTH
      })
      if (!blob) throw new Error('empty blob')
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob })
      ])
      toast.success('Comprovante copiado como imagem!')
    } catch {
      toast.error('Não foi possível copiar o comprovante')
    } finally {
      setCopying(false)
    }
  }

  return (
    <ModalContainer
      title="Comprovante de envio"
      open={open}
      size="noSize"
      onClose={onClose}
      closeText="Fechar"
      onConfirm={copyAsPng}
      confirmText="Copiar como PNG"
      loading={copying}
    >
      <div className="max-h-[70vh] overflow-auto">
        <div ref={sheetRef} className="w-fit">
          <ProofSheet message={message} />
        </div>
      </div>
    </ModalContainer>
  )
}

export { ProofExportModal }
