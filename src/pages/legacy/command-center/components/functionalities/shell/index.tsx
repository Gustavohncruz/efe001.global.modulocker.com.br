import { useTheme } from '@/theme'
import { Terminal } from './terminal'
import { useShell } from './use-shell'

const ShellViewer = ({ serialNumber }: { serialNumber: string }) => {
  const { theme } = useTheme()

  const {
    lines,
    input,
    setInput,
    running,
    runCommand,
    previousTyped,
    nextTyped
  } = useShell(serialNumber)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-end mb-3">
        <span className="text-xs" style={{ color: theme.text.secondary }}>
          Sandbox do app · comandos destrutivos exigem -y
        </span>
      </div>
      <div className="min-h-0 flex-1">
        <Terminal
          promptLabel={`root@${serialNumber}`}
          lines={lines}
          input={input}
          running={running}
          onInputChange={setInput}
          onSubmit={runCommand}
          onPreviousTyped={previousTyped}
          onNextTyped={nextTyped}
        />
      </div>
    </div>
  )
}

export { ShellViewer }
