import type { FC } from 'react'
import { IconWorldSearch } from '@tabler/icons-react'
import {
  BottomSheet,
  EmptyState,
  JsonViewer,
  StatusBadge
} from '@/components/common'
import { useTheme } from '@/theme'
import { dataHora, httpTone, numero } from '../helpers'
import { useServicesGetNotificationDetail } from '../services'

interface TracePanelProps {
  uuid?: string
  onClose: () => void
}

/**
 * Rastro completo de uma notificação: o registro em tbl_008 e todas as
 * tentativas de callback em tbl_011, na ordem em que aconteceram, com os corpos
 * de requisição e resposta de cada uma.
 *
 * O estado do WhatsApp aparece como está gravado (`whatsAppCounter`,
 * `whatsAppResult`, `whatsAppSenderRunning`) — a interpretação canônica desses
 * três campos vive em wppStatusSql, no backend, e é o que classifica a linha na
 * lista; aqui eles são mostrados crus, para conferência.
 */
const TracePanel: FC<TracePanelProps> = ({ uuid, onClose }) => {
  const { theme } = useTheme()

  const { notification, attempts, loadingNotification } =
    useServicesGetNotificationDetail(uuid)

  return (
    <BottomSheet
      open={!!uuid}
      onClose={onClose}
      size="full"
      title="Rastro da chamada"
      subtitle={uuid}
      icon={<IconWorldSearch size={20} />}
    >
      {loadingNotification && (
        <div className="flex flex-col gap-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="rounded-lg animate-pulse"
              style={{ height: 64, backgroundColor: theme.border.secondary }}
            />
          ))}
        </div>
      )}

      {!loadingNotification && !notification && (
        <EmptyState message="Notificação não encontrada." />
      )}

      {!loadingNotification && notification && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <span
              className="text-[13px] font-medium"
              style={{ color: theme.text.primary }}
            >
              {notification.condoname || '—'} · {notification.username || '—'}
            </span>
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              {notification.operation} · box {numero(notification.box)} · criada
              em {dataHora(notification.timestamp)}
            </span>
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              parceiro: {notification.integratorName || '—'}
            </span>

            <div className="mt-1 flex flex-row flex-wrap gap-1">
              <StatusBadge tone={notification.sended ? 'success' : 'error'}>
                {notification.sended ? 'entregue' : 'não entregue'}
              </StatusBadge>

              {notification.errorOnSend && (
                <StatusBadge tone="error">erro no envio</StatusBadge>
              )}

              <StatusBadge
                tone={
                  notification.whatsAppResult === true
                    ? 'success'
                    : notification.whatsAppSenderRunning
                      ? 'warning'
                      : 'error'
                }
              >
                WhatsApp: counter {numero(notification.whatsAppCounter)} ·
                result {String(notification.whatsAppResult)} · running{' '}
                {String(notification.whatsAppSenderRunning)}
              </StatusBadge>
            </div>
          </div>

          <div
            className="h-px w-full"
            style={{ backgroundColor: theme.border.secondary }}
          />

          <span
            className="text-xs font-semibold uppercase tracking-wide"
            style={{ color: theme.text.opacity }}
          >
            Tentativas ({attempts.length})
          </span>

          {!attempts.length && (
            <span className="text-[13px]" style={{ color: theme.text.opacity }}>
              Nenhuma tentativa registrada — o callback nunca chegou a ser
              disparado.
            </span>
          )}

          {attempts.map((attempt, index) => (
            <div
              key={attempt.id}
              className="flex flex-col gap-2 rounded-xl border p-3"
              style={{
                backgroundColor: theme.background.primary,
                borderColor: theme.border.secondary
              }}
            >
              <div className="flex flex-row flex-wrap items-center justify-between gap-2">
                <span
                  className="text-xs font-medium"
                  style={{ color: theme.text.primary }}
                >
                  tentativa {index + 1} · {dataHora(attempt.timestamp)}
                </span>
                <StatusBadge tone={httpTone(attempt.resCode)}>
                  {attempt.resCode || 'sem resposta'}
                </StatusBadge>
              </div>

              <span
                className="text-[11px] font-mono break-all"
                style={{ color: theme.text.opacity }}
              >
                {attempt.url}
              </span>

              <JsonViewer
                title="requisição"
                data={JSON.stringify(attempt.reqBody ?? null)}
              />
              <JsonViewer
                title="resposta"
                data={JSON.stringify(attempt.resBody ?? null)}
              />
            </div>
          ))}
        </div>
      )}
    </BottomSheet>
  )
}

export { TracePanel }
