import { type FC, useMemo } from 'react'
import {
  IconCircleCheck,
  IconLayoutGrid,
  IconLock,
  IconTool,
  IconPlugConnected
} from '@tabler/icons-react'
import { StatCard } from '@/components/common'
import { getBoxesInfo } from '../transformers'
import type { IGetDevicesResponse } from '../types'

interface ControlPanelStatsProps {
  status?: IGetDevicesResponse
}

const ControlPanelStats: FC<ControlPanelStatsProps> = ({ status }) => {
  const boxesInfo = useMemo(() => getBoxesInfo(status), [status])

  return (
    <div className="flex flex-wrap gap-3">
      <StatCard
        icon={<IconLayoutGrid size={16} />}
        label="Total Boxes"
        value={boxesInfo.totalBoxes}
      />
      <StatCard
        icon={<IconPlugConnected size={16} />}
        label="Operacionais"
        tone="success"
        value={boxesInfo.aliveBoxes}
      />
      <StatCard
        icon={<IconCircleCheck size={16} />}
        label="Disponíveis"
        tone="success"
        value={boxesInfo.availableBoxes}
      />
      <StatCard
        icon={<IconLock size={16} />}
        label="Em Uso"
        tone="primary"
        value={boxesInfo.unavailableBoxes}
      />
      <StatCard
        icon={<IconTool size={16} />}
        label="Manutenção"
        tone="error"
        value={boxesInfo.inMaintenance}
      />
    </div>
  )
}

export { ControlPanelStats }
