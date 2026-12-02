import type { FC } from 'react'
import { CommandPanel } from '../../components'

const PendingList: FC<{ serialNumber: string }> = () => {
  return (
    <CommandPanel title="Listar Pendências">
      <div>Listar Pendências</div>
    </CommandPanel>
  )
}

export { PendingList }
