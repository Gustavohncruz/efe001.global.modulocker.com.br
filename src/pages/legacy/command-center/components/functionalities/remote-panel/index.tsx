import type { FC } from 'react'
import {
  RemotePanel as DeviceRemotePanel,
  type RemotePanelServices
} from '@/components/common'
import {
  useServicesArgusStream,
  useServicesRemotePanel
} from '../../../services'

const legacyServices: RemotePanelServices = {
  useStream: useServicesArgusStream,
  useControl: useServicesRemotePanel
}

const RemotePanel: FC<{ serialNumber: string }> = ({ serialNumber }) => (
  <DeviceRemotePanel serialNumber={serialNumber} services={legacyServices} />
)

export { RemotePanel }
