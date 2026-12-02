import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { IconRefresh, IconRefreshOff } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { IconButton } from './icon-button'
import { Tooltip } from './tooltip'

/**
 * @param at instante do próximo refetch, em ms desde a epoch
 */
const RefreshCountdown = ({ at }: { at: number }) => {
  const { theme } = useTheme()
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)

    return () => clearInterval(timer)
  }, [])

  const seconds = Math.max(Math.ceil((at - now) / 1000), 0)
  const label = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

  return (
    <span
      className="text-xs tabular-nums"
      style={{ color: theme.text.opacity }}
      title="Próxima atualização"
    >
      {label}
    </span>
  )
}

const RefreshButton = ({
  onClick,
  loading = false,
  highlighted = false,
  text = 'Atualizar',
  refreshOff = false,
  desktopOnly = false,
  nextRefreshAt
}: {
  onClick: () => void
  loading?: boolean
  highlighted?: boolean
  text?: string
  refreshOff?: boolean
  desktopOnly?: boolean
  nextRefreshAt?: number
}) => {
  const { theme, isMobile, isTablet } = useTheme()

  if (desktopOnly && (isMobile || isTablet)) return null

  return (
    <div className="flex h-fit items-center gap-1">
      {nextRefreshAt && !refreshOff && <RefreshCountdown at={nextRefreshAt} />}

      <Tooltip text={text}>
        <IconButton>
          {refreshOff ? (
            <IconRefreshOff
              size={22}
              onClick={() => toast.error('Não há dados para atualizar')}
              color={theme.text.primary}
            />
          ) : (
            <IconRefresh
              size={22}
              onClick={onClick}
              color={highlighted ? theme.decoration.main : theme.text.primary}
              className={loading ? 'animate-reverse-spin' : ''}
            />
          )}
        </IconButton>
      </Tooltip>
    </div>
  )
}

export { RefreshButton }
