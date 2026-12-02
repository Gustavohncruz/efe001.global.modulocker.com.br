/* eslint-disable @typescript-eslint/no-explicit-any */

import type { Theme } from '@/theme'

/**
 * Cor e forma de cada família de evento.
 *
 * Numa lista em que tudo tem o mesmo peso, uma porta violada se perde no meio
 * de trinta "porta fechou". A família sai do próprio nome do evento — o
 * vocabulário do contrato é estável e prefixado — e não de uma tabela nova no
 * backend que precisaria ser mantida em dois lugares.
 */
export type EventTone = 'danger' | 'warning' | 'info' | 'admin' | 'muted'

const TONE_BY_EVENT: Record<string, EventTone> = {
  DRIVER_DOOR_TAMPERED: 'danger',
  DOOR_OPEN_FAULT: 'danger',
  ADMIN_OPEN_BULK_BOX_ERROR: 'danger',
  BRIDGE_DEAD: 'danger',
  DRIVER_DEAD: 'danger',
  BOX_OUT_OF_SERVICE: 'danger',
  MENU_SETTINGS_ACCESS_DENIED: 'danger',

  SMPS_AC_OUT: 'warning',
  SMPS_BATTERY_DISCONNECTED: 'warning',
  DOOR_LEFT_OPEN: 'warning',
  DISCONNECTED_FROM_BROKER: 'warning',
  BLUETOOTH_DISCONNECTED: 'warning',
  SIREN_TURNED_ON: 'warning',
  BRIDGE_REBOOTED: 'warning',
  SYSTEM_RESET_REQUESTED: 'warning'
}

const PREFIX_TONE: [string, EventTone][] = [
  ['ADMIN_', 'admin'],
  ['MENU_', 'admin'],
  ['MAINTENANCE_', 'admin'],
  ['SETTINGS_', 'admin'],
  ['DOOR_', 'info'],
  ['DRIVER_', 'info'],
  ['BRIDGE_', 'info'],
  ['SMPS_', 'info'],
  ['BLUETOOTH_', 'muted'],
  ['SIREN_', 'muted']
]

export const toneOf = (event: string): EventTone => {
  if (TONE_BY_EVENT[event]) return TONE_BY_EVENT[event]

  const hit = PREFIX_TONE.find(([prefix]) => event.startsWith(prefix))

  return hit ? hit[1] : 'muted'
}

/** A cor da faixa da linha. `admin` não tem equivalente no tema e usa a marca. */
export const toneColor = (theme: Theme, tone: EventTone) =>
  ({
    danger: theme.text.error ?? theme.decoration.main,
    warning: theme.text.warning ?? theme.decoration.main,
    info: theme.text.success ?? theme.decoration.main,
    admin: theme.decoration.main,
    muted: theme.border.secondary
  })[tone]

/** Os `args` em uma linha curta: `box 12 · módulo 1 · motivo: porta empenada`. */
export const argsLine = (args: Record<string, any> | null): string => {
  if (!args) return ''

  const labels: Record<string, string> = {
    box: 'box',
    bridge: 'módulo',
    slot: 'slot',
    reason: 'motivo',
    origin: 'origem',
    rentId: 'reserva',
    found: 'encontradas',
    driversAlive: 'drivers vivos',
    appVersion: 'versão',
    androidVersion: 'android',
    stoppedForMs: 'parada (ms)'
  }

  return Object.entries(args)
    .filter(
      ([, value]) => value !== null && value !== undefined && value !== ''
    )
    .map(([key, value]) => {
      const text =
        typeof value === 'object' ? JSON.stringify(value) : String(value)

      return `${labels[key] ?? key} ${text}`
    })
    .join(' · ')
}

/**
 * Defasagem até o servidor, só quando ela é grande o bastante para importar.
 *
 * O tablet opera offline e sincroniza depois: sem isto alguém conclui que o
 * evento não existiu quando ele só ainda não sincronizou.
 */
export const lagOf = (at: string, receivedAt: string) => {
  const ms = new Date(receivedAt).getTime() - new Date(at).getTime()

  if (!Number.isFinite(ms) || ms < 60000) return ''

  const minutes = Math.round(ms / 60000)

  if (minutes < 60) return `+${minutes} min`

  const hours = Math.round(minutes / 60)

  return hours < 48 ? `+${hours} h` : `+${Math.round(hours / 24)} d`
}
