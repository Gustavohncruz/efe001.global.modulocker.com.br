import type { FC } from 'react'
import { ShellTerminal } from '@/components/common'
import { useServicesAtrioShell } from '../../services'

const Terminal: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const { runShell } = useServicesAtrioShell()

  const run = async (command: string) => {
    try {
      return await runShell({ serialNumber, command })
    } catch (error) {
      return {
        code: '',
        stdout: '',
        stderr: (error as Error).message,
        exitCode: -1,
        durationMs: 0
      }
    }
  }

  return (
    <div className="min-h-0 flex-1">
      <ShellTerminal key={serialNumber} serialNumber={serialNumber} run={run} />
    </div>
  )
}

export { Terminal }
