import { useState, type FC } from 'react'
import { IconChevronDown, IconX } from '@tabler/icons-react'
import { Button, Input } from '@/components/form'
import { useTheme, withAlpha } from '@/theme'
import type { IDevicePowerCommand } from '../../types'

type CommandMode = 'on' | 'off' | 'pulse'

interface OutputCommand {
  output: string
  label: string
  modes: CommandMode[]
  pulseArgs?: string[]
}

interface QueuedCommand {
  output: string
  label: string
  mode: CommandMode
  args?: string[]
}

const POWER_OUTPUTS: OutputCommand[] = [
  {
    output: 'pgm0',
    label: 'PGM 0',
    modes: ['on', 'off', 'pulse'],
    pulseArgs: ['1500ms']
  },
  {
    output: 'pgm1',
    label: 'PGM 1',
    modes: ['on', 'off', 'pulse'],
    pulseArgs: ['1500ms']
  },
  {
    output: 'pgm2',
    label: 'PGM 2',
    modes: ['on', 'off', 'pulse'],
    pulseArgs: ['1500ms']
  },
  {
    output: 'ac',
    label: 'Saída AC',
    modes: ['on', 'off', 'pulse'],
    pulseArgs: ['1500ms']
  },
  {
    output: 'siren',
    label: 'Saída Sirene',
    modes: ['on', 'off', 'pulse'],
    pulseArgs: ['3000ms']
  },
  { output: 'poe', label: 'PoE', modes: ['on', 'off'] },
  { output: 'usb', label: 'USB', modes: ['on', 'off'] },
  { output: 'buckbat', label: 'Buck Bateria', modes: ['on', 'off'] },
  { output: 'chrgr', label: 'Carregador', modes: ['on', 'off'] },
  { output: 'vdc15v', label: '15V DC', modes: ['on', 'off'] },
  { output: 'vdcbatt', label: 'DC Bateria', modes: ['on', 'off'] },
  { output: 'vsyst', label: 'Alimentação do Sistema', modes: ['on', 'off'] }
]

const MODE_CONFIG: Record<CommandMode, { label: string; color: string }> = {
  on: { label: 'Ligar', color: '#16a34a' },
  off: { label: 'Desligar', color: '#dc2626' },
  pulse: { label: 'Pulso', color: '#f59e0b' }
}

interface PowerCommandsListProps {
  serialNumber: string
  loading: boolean
  postPowerCommand: (data: IDevicePowerCommand) => Promise<void> | void
  onExecuted?: () => void | Promise<void>
}

const PowerCommandsList: FC<PowerCommandsListProps> = ({
  serialNumber,
  loading,
  postPowerCommand,
  onExecuted
}) => {
  const { theme } = useTheme()
  const [open, setOpen] = useState(false)
  const [queue, setQueue] = useState<QueuedCommand[]>([])
  const [pulseInputs, setPulseInputs] = useState<Record<string, string>>({})

  const omitKey = (record: Record<string, string>, key: string) => {
    const next = { ...record }
    delete next[key]
    return next
  }

  const handleModeClick = (item: OutputCommand, mode: CommandMode) => {
    if (mode === 'pulse') {
      setPulseInputs((prev) =>
        prev[item.output] !== undefined
          ? omitKey(prev, item.output)
          : { ...prev, [item.output]: item.pulseArgs?.[0] ?? '' }
      )
      return
    }
    setPulseInputs((prev) => omitKey(prev, item.output))
    setQueue((prev) => [
      ...prev,
      { output: item.output, label: item.label, mode }
    ])
  }

  const setPulseValue = (output: string, value: string) =>
    setPulseInputs((prev) => ({ ...prev, [output]: value }))

  const addPulse = (item: OutputCommand) => {
    const value = pulseInputs[item.output]?.trim()
    if (!value) return
    setQueue((prev) => [
      ...prev,
      { output: item.output, label: item.label, mode: 'pulse', args: [value] }
    ])
    setPulseInputs((prev) => omitKey(prev, item.output))
  }

  const removeCommand = (index: number) =>
    setQueue((prev) => prev.filter((_, i) => i !== index))

  const clearQueue = () => setQueue([])

  const execute = async () => {
    if (!queue.length) return
    await postPowerCommand({
      serialNumber,
      commands: queue.map(({ output, mode, args }) => ({
        output,
        mode,
        ...(args ? { args } : {})
      }))
    })
    clearQueue()
    await onExecuted?.()
  }

  return (
    <div
      className="rounded-xl border p-3 text-left"
      style={{
        borderColor: theme.border.secondary,
        backgroundColor: theme.background.primary
      }}
    >
      <button
        type="button"
        className="flex w-full cursor-pointer items-center justify-between border-none bg-transparent p-0"
        onClick={() => setOpen((prev) => !prev)}
        style={{ color: theme.text.secondary }}
      >
        <span className="text-sm font-semibold">COMANDOS</span>
        <IconChevronDown
          size={18}
          className={`transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="mt-3 flex flex-col gap-2">
          {POWER_OUTPUTS.map((item) => {
            const pulseValue = pulseInputs[item.output]
            const pulseOpen = pulseValue !== undefined
            return (
              <div
                key={item.output}
                className="border-b pb-2"
                style={{ borderColor: theme.border.secondary }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="text-sm font-semibold"
                    style={{ color: theme.text.secondary }}
                  >
                    {item.label}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {item.modes.map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        disabled={loading}
                        onClick={() => handleModeClick(item, mode)}
                        className="min-w-[80px] cursor-pointer rounded-md border px-3 py-1 text-xs font-medium disabled:opacity-50"
                        style={{
                          borderColor: MODE_CONFIG[mode].color,
                          color: MODE_CONFIG[mode].color,
                          backgroundColor:
                            mode === 'pulse' && pulseOpen
                              ? withAlpha(MODE_CONFIG[mode].color, 0.13)
                              : 'transparent'
                        }}
                      >
                        {MODE_CONFIG[mode].label}
                      </button>
                    ))}
                  </div>
                </div>

                {pulseOpen && (
                  <div className="mt-2 flex flex-wrap items-end justify-end gap-2">
                    <div className="w-40">
                      <Input
                        name={`pulse-${item.output}`}
                        label="Tempo do pulso"
                        value={pulseValue}
                        placeholder={item.pulseArgs?.[0]}
                        disabled={loading}
                        onChange={(e) =>
                          setPulseValue(item.output, e.target.value)
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') addPulse(item)
                        }}
                      />
                    </div>
                    <Button
                      label="Adicionar"
                      variant="secondary"
                      size="sm"
                      disabled={loading || !pulseValue.trim()}
                      onClick={() => addPulse(item)}
                    />
                  </div>
                )}
              </div>
            )
          })}

          <div className="mt-2">
            <span
              className="mb-1 block text-sm font-semibold"
              style={{ color: theme.text.secondary }}
            >
              {`Comandos selecionados (${queue.length})`}
            </span>
            {queue.length === 0 ? (
              <span className="text-xs" style={{ color: theme.text.secondary }}>
                Nenhum comando selecionado.
              </span>
            ) : (
              <div className="flex flex-wrap gap-2">
                {queue.map((cmd, index) => (
                  <span
                    key={`${cmd.output}-${cmd.mode}-${index}`}
                    className="flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs"
                    style={{
                      borderColor: MODE_CONFIG[cmd.mode].color,
                      color: MODE_CONFIG[cmd.mode].color
                    }}
                  >
                    {`${cmd.label}: ${MODE_CONFIG[cmd.mode].label}${
                      cmd.args ? ` (${cmd.args.join(', ')})` : ''
                    }`}
                    <IconX
                      size={14}
                      className="cursor-pointer"
                      onClick={() => removeCommand(index)}
                    />
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="mt-2 flex justify-end gap-2">
            <Button
              label="Limpar"
              variant="outline"
              size="sm"
              disabled={loading || queue.length === 0}
              onClick={clearQueue}
            />
            <Button
              label="Executar"
              variant="primary"
              size="sm"
              disabled={loading || queue.length === 0}
              onClick={execute}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export { PowerCommandsList }
