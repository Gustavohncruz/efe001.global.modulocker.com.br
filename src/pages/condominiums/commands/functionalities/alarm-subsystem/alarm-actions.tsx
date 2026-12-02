import { useState, type FC } from 'react'
import { Modal } from '@/components/common'
import { Button, Input } from '@/components/form'
import { useTheme } from '@/theme'
import type { PowerAlarmAction } from '../../types'

export const ALARM_MIN_MINUTES = 1
export const ALARM_MAX_MINUTES = 1440

const DEFAULT_MINUTES = 30

interface AlarmActionsProps {
  disabled: boolean
  sending: boolean
  onCommand: (action: PowerAlarmAction, minutes?: number) => Promise<unknown>
}

const ACTIONS: Record<
  PowerAlarmAction,
  { label: string; hint: string; confirm: (minutes: number) => string }
> = {
  disable: {
    label: 'Desligar alarme',
    hint: 'A sirene não dispara e a violação das entradas não é registrada durante o período. Ao fim, o alarme rearma sozinho.',
    confirm: (minutes) =>
      `Desligar o alarme por ${minutes} minuto(s)? Nesse período a violação das entradas não é registrada.`
  },
  'inhibit-siren': {
    label: 'Inibir sirene',
    hint: 'A sirene fica muda durante o período, mas a violação das entradas continua registrada como evento. Ao fim, o alarme rearma sozinho.',
    confirm: (minutes) =>
      `Inibir a sirene por ${minutes} minuto(s)? A violação continua sendo registrada.`
  },
  rearm: {
    label: 'Rearmar',
    hint: 'Encerra agora o alarme desligado ou a sirene inibida e devolve à fonte os parâmetros configurados.',
    confirm: () => 'Rearmar o alarme agora?'
  }
}

const isValidMinutes = (minutes: number) =>
  Number.isInteger(minutes) &&
  minutes >= ALARM_MIN_MINUTES &&
  minutes <= ALARM_MAX_MINUTES

const AlarmActions: FC<AlarmActionsProps> = ({
  disabled,
  sending,
  onCommand
}) => {
  const { theme } = useTheme()
  const [minutes, setMinutes] = useState<number>(DEFAULT_MINUTES)
  const [pending, setPending] = useState<PowerAlarmAction | null>(null)

  const minutesInvalid = !isValidMinutes(minutes)

  const confirm = async () => {
    if (!pending) return
    const action = pending
    setPending(null)
    await onCommand(action, action === 'rearm' ? undefined : minutes)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="max-w-xs">
        <Input
          name="alarmMinutes"
          data-testid="alarm-minutes"
          label="Período (minutos)"
          type="number"
          min={ALARM_MIN_MINUTES}
          max={ALARM_MAX_MINUTES}
          value={Number.isNaN(minutes) ? '' : minutes}
          onChange={(event) => setMinutes(Number(event.target.value))}
          disabled={disabled || sending}
        />
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          Vale para desligar o alarme e inibir a sirene, de {ALARM_MIN_MINUTES} a{' '}
          {ALARM_MAX_MINUTES} minutos (24 h).
        </span>
      </div>

      <div className="flex flex-col gap-3">
        {(Object.keys(ACTIONS) as PowerAlarmAction[]).map((action) => (
          <div key={action} className="flex flex-col gap-1 md:flex-row md:items-center md:gap-4">
            <div className="md:w-48">
              <Button
                label={ACTIONS[action].label}
                variant={action === 'rearm' ? 'primary' : 'outline'}
                fullWidth
                disabled={
                  disabled || sending || (action !== 'rearm' && minutesInvalid)
                }
                onClick={() => setPending(action)}
              />
            </div>
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              {ACTIONS[action].hint}
            </span>
          </div>
        ))}
      </div>

      <Modal
        open={!!pending}
        title={pending ? ACTIONS[pending].label : ''}
        text={pending ? ACTIONS[pending].confirm(minutes) : ''}
        loading={sending}
        onClose={() => setPending(null)}
        onConfirm={() => void confirm()}
      />
    </div>
  )
}

export { AlarmActions }
