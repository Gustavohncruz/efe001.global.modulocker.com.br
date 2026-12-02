import type { DeviceConsoleData } from '../../hooks/use-device-console-data'
import type { DeviceTab } from '../../hooks/use-device-tab'

export interface DeviceTabProps {
  data: DeviceConsoleData
  onDetail: (key: string) => void
  onTab: (tab: DeviceTab) => void
}
