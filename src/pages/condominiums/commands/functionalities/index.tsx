import type { CommandView } from '../types'
import { Settings } from './settings'
import { ConnHistory } from './conn-history'
import { ConnQuality } from './conn-quality'
import { PendingList } from './pending-list'
import { CameraStatus } from './cam-status'
import { Messages } from './messages'
import { PowerInfo } from './power-info'
import { RestoreBackup } from './restore-backup'
import { OfflineAccess } from './offline-access'
import { LogTags } from './log-tags'
import { QrcodeAnalysis } from './qrcode-analysis'
import { SeedDelivery } from './seed-delivery'
import { VideoCameras } from './video-cameras'
import { AlarmSubsystem } from './alarm-subsystem'
import { OpenBox } from './open-box'

interface FunctionalityViewProps {
  view: CommandView | null
  serialNumber: string
  condoId: string
}

/** Renderiza a funcionalidade correspondente à visão ativa do painel. */
const FunctionalityView = ({
  view,
  serialNumber,
  condoId
}: FunctionalityViewProps) => {
  switch (view) {
    case 'settings':
      return <Settings serialNumber={serialNumber} />
    case 'connHistory':
      return <ConnHistory serialNumber={serialNumber} />
    case 'connQuality':
      return <ConnQuality serialNumber={serialNumber} />
    case 'pendingList':
      return <PendingList serialNumber={serialNumber} />
    case 'camStatus':
      return <CameraStatus serialNumber={serialNumber} />
    case 'messages':
      return <Messages serialNumber={serialNumber} />
    case 'powerInfo':
      return <PowerInfo serialNumber={serialNumber} />
    case 'restoreBackup':
      return <RestoreBackup serialNumber={serialNumber} />
    case 'offlineAccess':
      return <OfflineAccess serialNumber={serialNumber} />
    case 'logTags':
      return <LogTags serialNumber={serialNumber} />
    case 'videoCameras':
      return <VideoCameras serialNumber={serialNumber} />
    case 'qrcodeAnalysis':
      return <QrcodeAnalysis serialNumber={serialNumber} />
    case 'seedDelivery':
      return <SeedDelivery serialNumber={serialNumber} condoId={condoId} />
    case 'alarmSubsystem':
      return <AlarmSubsystem serialNumber={serialNumber} />
    case 'openBox':
      return <OpenBox serialNumber={serialNumber} />
    default:
      return null
  }
}

export { FunctionalityView }
