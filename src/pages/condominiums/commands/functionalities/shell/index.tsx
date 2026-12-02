import type { FC } from 'react'
import { ShellTerminal } from '@/components/common'
import { useServicesCommands } from '../../services'
import type { ICommandsShellCommand } from '../../types'

const Shell: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const { postShellCommand } = useServicesCommands()

  const run = async (command: string) => {
    const result: ICommandsShellCommand = await postShellCommand({
      serialNumber,
      command
    })
    return result?.response
  }

  return <ShellTerminal serialNumber={serialNumber} run={run} />
}

export { Shell }
