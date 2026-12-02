/* eslint-disable react-hooks/exhaustive-deps */

import { useMemo, type JSX } from 'react'
import { IconTarget, IconPoint } from '@tabler/icons-react'
import { Tooltip } from '@/components/common'
import { useTheme } from '@/theme'
import { useServicesGetConnState } from '../../services'

export const ModulockerStatus = ({ sn }: { sn: string }) => {
  const { theme, isMobile } = useTheme()

  const { connState } = useServicesGetConnState(sn)

  const icon = {
    online: <IconTarget size={28} color={theme.text.success} />,
    offline: <IconPoint size={28} color={theme.text.error} />,
  }

  const statusLabel = useMemo(() => {
    if (connState) return 'Online'
    return 'Offline'
  }, [connState])

  const Icon = useMemo<JSX.Element>(() => {
    if (connState) return icon.online
    return icon.offline
  }, [connState])

  if (isMobile) {
    return (
      <div className="flex items-center gap-1">
        <div>{Icon}</div>
        <div className="text-xs font-semibold">{statusLabel}</div>
      </div>
    )
  }

  return (
    <Tooltip text={statusLabel} direction="left">
      {Icon}
    </Tooltip>
  )
}
