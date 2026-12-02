import type { FC } from 'react'
import { CommandPanel } from '../../components'

const CameraStatus: FC<{ serialNumber: string }> = () => {
  return (
    <CommandPanel title="Diagnóstico da Câmera">
      <div>Câmera</div>
    </CommandPanel>
  )
}

export { CameraStatus }
