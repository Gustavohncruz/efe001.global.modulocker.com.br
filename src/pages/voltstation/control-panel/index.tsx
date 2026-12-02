import { useParams } from 'react-router-dom'
import { ControlPanelList } from './list'

const VoltstationControlPanel = () => {
  const { serialNumber } = useParams<{ serialNumber: string }>()
  return <ControlPanelList serialNumber={serialNumber} />
}

export default VoltstationControlPanel
