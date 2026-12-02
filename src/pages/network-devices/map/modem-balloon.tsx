import type { FC } from 'react'
import type { IInstallationSite, IModem } from '../types'
import {
  connectionLabel,
  formatBytes,
  formatDateTime,
  relativeFromNow
} from '../modems/components/status'

interface ModemBalloonProps {
  modem: IModem
  site?: IInstallationSite
  accuracyM?: number | null
  /** A cor do marcador, para o estado no balão bater com o ponto no mapa. */
  color: string
  onOpen: () => void
}

/**
 * O status rápido do modem no balão do mapa.
 *
 * Pequeno de propósito: tudo vem da lista que o mapa já carregou, sem
 * requisição ao abrir. O detalhe fica no painel, a um clique no número de série.
 */
const ModemBalloon: FC<ModemBalloonProps> = ({
  modem,
  site,
  accuracyM,
  color,
  onOpen
}) => {
  const { presence, mobile, usage } = modem
  const online = !!presence?.online
  const label = connectionLabel(presence).label.toLowerCase()

  const state =
    !online && presence?.lastKeepaliveAt
      ? `${label} ${relativeFromNow(presence.lastKeepaliveAt)}`
      : label

  const radio = [
    mobile?.operator,
    mobile?.technology,
    mobile?.csq ? `${mobile.csq}%` : null
  ].filter(Boolean)

  const keepalive = presence?.lastKeepaliveAt
    ? online
      ? `keepalive ${relativeFromNow(presence.lastKeepaliveAt)}`
      : `último keepalive ${formatDateTime(presence.lastKeepaliveAt)}`
    : null

  return (
    <div className="flex w-[210px] flex-col gap-1">
      <div className="flex items-center gap-1.5">
        <span className="min-w-0 flex-1 truncate text-[13px] font-bold">
          {site?.name ?? modem.description ?? 'Sem local'}
        </span>
        <span
          className="text-[10px] font-bold whitespace-nowrap"
          style={{ color }}
        >
          ● {state}
        </span>
      </div>

      <button
        type="button"
        className="text-left font-mono text-[11px] font-semibold underline"
        onClick={onOpen}
      >
        {modem.serialNumber}
      </button>

      {!site ? (
        <span className="text-[11px] opacity-70">
          Posição aproximada pela célula
          {accuracyM ? `, raio de ${accuracyM} m` : ''}
        </span>
      ) : null}

      {radio.length || keepalive ? (
        <span className="text-[11px] opacity-70">
          {[...radio, keepalive].filter(Boolean).join(' · ')}
        </span>
      ) : null}

      <span className="text-[11px] opacity-70">
        30 dias: <b>{usage ? formatBytes(usage.totalBytesWan) : '-'}</b>
      </span>
    </div>
  )
}

export { ModemBalloon }
