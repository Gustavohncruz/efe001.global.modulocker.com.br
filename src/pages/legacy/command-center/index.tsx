import { useParams } from 'react-router-dom'
import { CommandCenterList } from './list'
import { CommandCenterProvider } from './context/command-center-context'

const LegacyCommandCenter = () => {
  const { serialNumber } = useParams<{ serialNumber: string }>()
  return (
    <CommandCenterProvider>
      <CommandCenterList serialNumber={serialNumber} />
    </CommandCenterProvider>
  )
}

export default LegacyCommandCenter
