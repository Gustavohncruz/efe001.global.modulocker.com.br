import type { FC } from 'react'
import { StatusBadge, type StatTone } from '@/components/common'
import { EmulatorRuntime, emulatorRuntimeLabel } from '../../types'

const TONE_BY_RUNTIME: Record<EmulatorRuntime, StatTone> = {
  [EmulatorRuntime.starting]: 'primary',
  [EmulatorRuntime.running]: 'success',
  [EmulatorRuntime.stopped]: 'default',
  [EmulatorRuntime.error]: 'error'
}

interface EmulatorRuntimeBadgeProps {
  runtime?: string | null
}

const EmulatorRuntimeBadge: FC<EmulatorRuntimeBadgeProps> = ({ runtime }) => (
  <StatusBadge
    dot
    tone={TONE_BY_RUNTIME[runtime as EmulatorRuntime] ?? 'default'}
  >
    {emulatorRuntimeLabel(runtime)}
  </StatusBadge>
)

export { EmulatorRuntimeBadge }
