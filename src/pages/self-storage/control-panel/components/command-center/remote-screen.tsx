import type { FC } from 'react'
import {
  RemotePanel,
  type RemotePanelServices
} from '@/components/common'
import {
  useServicesAtrioArgusControl,
  useServicesAtrioArgusStream
} from '../../services'

const selfStorageArgus: RemotePanelServices = {
  useStream: useServicesAtrioArgusStream,
  useControl: useServicesAtrioArgusControl
}

const RemoteScreen: FC<{ serialNumber: string }> = ({ serialNumber }) => (
  <div className="min-h-0 flex-1">
    <RemotePanel serialNumber={serialNumber} services={selfStorageArgus} />
  </div>
)

export { RemoteScreen }
