import { useEffect, useRef, useState, type FC } from 'react'
import { IconTerminal2 } from '@tabler/icons-react'
import { BottomSheet } from '@/components/common'
import { Button, Input } from '@/components/form'
import { useServicesExecShell } from '../services'

interface Line {
  text: string
  tone: 'muted' | 'command' | 'output' | 'error'
}

const TONE_COLOR: Record<Line['tone'], string> = {
  muted: '#8b949e',
  command: '#27c93f',
  output: '#adbac7',
  error: '#ff7b72'
}

interface ShellTerminalProps {
  open: boolean
  serialNumber: string
  deviceLabel: string
  onClose: () => void
}

const ShellTerminal: FC<ShellTerminalProps> = ({
  open,
  serialNumber,
  deviceLabel,
  onClose
}) => {
  const [command, setCommand] = useState('')
  const [lines, setLines] = useState<Line[]>([])

  const bottomRef = useRef<HTMLDivElement>(null)

  const { execShell, executingShell } = useServicesExecShell(serialNumber)

  useEffect(() => {
    if (!open) return

    setLines([
      { text: `Shell embarcado — ${deviceLabel}`, tone: 'muted' },
      {
        text:
          'Comandos do app (ls, cat, tail, grep…), confinados ao diretório de ' +
          'dados. Não é o shell do Android, e cada comando é independente.',
        tone: 'muted'
      }
    ])
  }, [open, deviceLabel])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [lines])

  const run = async () => {
    const typed = command.trim()

    if (!typed || executingShell) return

    setLines((prev) => [...prev, { text: `$ ${typed}`, tone: 'command' }])
    setCommand('')

    try {
      const result = await execShell(typed)

      const output =
        [result?.stdout, result?.stderr].filter(Boolean).join('\n') ||
        '(sem saída)'

      setLines((prev) => [...prev, { text: output, tone: 'output' }])
    } catch (error) {
      setLines((prev) => [
        ...prev,
        {
          text: error instanceof Error ? error.message : 'Falha ao executar',
          tone: 'error'
        }
      ])
    }
  }

  return (
    <BottomSheet
      open={open}
      size="full"
      title="Shell remoto"
      subtitle={deviceLabel}
      icon={<IconTerminal2 size={20} />}
      onClose={onClose}
      footer={
        <div className="flex items-center gap-3">
          <span className="font-mono text-base" style={{ color: '#27c93f' }}>
            $
          </span>

          <Input
            name="command"
            value={command}
            placeholder="digite um comando e pressione Enter"
            onChange={(event) => setCommand(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') run()
            }}
          />

          <Button
            label={executingShell ? 'Executando...' : 'Executar'}
            variant="primary"
            disabled={executingShell}
            onClick={run}
          />
        </div>
      }
    >
      <div
        className="min-h-[50vh] rounded-lg p-4 font-mono text-[13px] leading-relaxed"
        style={{ backgroundColor: '#0d1117' }}
      >
        {lines.map((line, index) => (
          <div
            key={index}
            className="whitespace-pre-wrap break-words"
            style={{ color: TONE_COLOR[line.tone] }}
          >
            {line.text}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </BottomSheet>
  )
}

export { ShellTerminal }
