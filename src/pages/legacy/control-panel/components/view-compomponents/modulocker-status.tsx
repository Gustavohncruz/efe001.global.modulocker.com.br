/* eslint-disable react-hooks/exhaustive-deps */

import { useMemo, type JSX } from 'react'
import { IconTarget, IconPoint, IconHistory } from '@tabler/icons-react'
import { useTheme } from '@/theme'

export const ModulockerStatus = ({
  connState,
  ttOffline,
}: {
  connState?: boolean
  ttOffline: boolean
}) => {
  const { theme } = useTheme()

  const icon = {
    online: <IconTarget size={30} color={theme.text.success} />,
    offline: <IconPoint size={30} color={theme.text.error} />,
    history: <IconHistory size={30} color={theme.text.secondary} />,
  }

  const statusLabel = useMemo(() => {
    if (connState && !ttOffline) return 'Online'
    if (ttOffline) return 'Histórico'
    return 'Offline'
  }, [connState, ttOffline])

  const Icon = useMemo<JSX.Element>(() => {
    if (connState && !ttOffline) return icon.online
    if (ttOffline) return icon.history
    return icon.offline
  }, [connState, ttOffline])

  return (
    <div className="flex justify-between items-center">
      <div className="flex flex-col justify-center items-center gap-1">
        <div className="flex justify-center items-center gap-1.5">
          <div>{Icon}</div>
          <div className="flex flex-col justify-center items-start">
            <div
              className="text-xs font-normal"
              style={{ color: theme.text.opacity }}
            >
              Status
            </div>
            <div className="flex justify-center items-center text-sm font-medium">
              {statusLabel.toUpperCase()}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
