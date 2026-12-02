import type { StatTone } from '@/components/common'
import type { KpiTone } from '@/pages/dashboard/components'
import type { Theme } from '@/theme'

export type UhuraTone = 'danger' | 'warn' | 'ok' | 'neutral' | 'info'

export const statTone: Record<UhuraTone, StatTone> = {
  danger: 'error',
  warn: 'warning',
  ok: 'success',
  neutral: 'default',
  info: 'primary'
}

export const kpiTone: Record<UhuraTone, KpiTone> = {
  danger: 'critico',
  warn: 'atencao',
  ok: 'ok',
  neutral: 'neutro',
  info: 'neutro'
}

/** Cor do texto ou do ponto no tom; sem tom, a tinta normal. */
export const toneColor = (theme: Theme, tone?: UhuraTone) =>
  tone === 'danger'
    ? theme.text.error
    : tone === 'warn'
      ? theme.text.warning
      : tone === 'ok'
        ? theme.text.success
        : tone === 'neutral'
          ? theme.text.opacity
          : tone === 'info'
            ? theme.decoration.main
            : theme.text.primary
