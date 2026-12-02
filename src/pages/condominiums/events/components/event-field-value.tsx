import { type FC } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { ProgressBar } from '@/components/common'
import { useTheme } from '@/theme'
import type { EventField } from '../services/args-formatter'

interface Props {
  field: EventField
  /** Tamanho do QR quando o campo é um código. */
  qrSize?: number
}

/**
 * Renderiza o valor de um campo de evento conforme seu `kind`:
 * texto, código QR (imagem), barra de progresso ou JSON.
 */
export const EventFieldValue: FC<Props> = ({ field, qrSize = 132 }) => {
  const { theme } = useTheme()

  if (field.kind === 'qr' && field.raw) {
    return (
      <div
        className="inline-flex flex-col gap-2 rounded-lg border bg-white p-3"
        style={{ borderColor: theme.border.secondary }}
      >
        <QRCodeCanvas value={String(field.raw)} size={qrSize} marginSize={2} />
        <span
          className="font-mono text-[11px] break-all"
          style={{ color: theme.text.opacity, maxWidth: qrSize }}
        >
          {field.value}
        </span>
      </div>
    )
  }

  if (field.kind === 'progress') {
    const pct = Math.max(0, Math.min(100, Number(field.raw)))
    return (
      <div className="w-full">
        <span
          className="text-sm font-semibold"
          style={{ color: theme.text.primary }}
        >
          {field.value}
        </span>
        <ProgressBar
          value={Number.isFinite(pct) ? pct : 0}
          className="mt-1"
          height={6}
        />
      </div>
    )
  }

  if (field.kind === 'json') {
    return (
      <pre
        className="m-0 overflow-x-auto rounded-lg p-3 font-mono text-xs whitespace-pre-wrap"
        style={{
          backgroundColor: theme.background.primary,
          color: theme.text.primary
        }}
      >
        {(() => {
          try {
            return JSON.stringify(field.raw, null, 2)
          } catch {
            return field.value
          }
        })()}
      </pre>
    )
  }

  return (
    <span
      className={`text-sm font-semibold break-words ${field.mono ? 'font-mono' : ''}`}
      style={{ color: theme.text.primary }}
    >
      {field.value}
    </span>
  )
}
