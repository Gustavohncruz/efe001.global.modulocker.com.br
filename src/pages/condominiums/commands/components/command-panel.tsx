import type { ReactNode } from 'react'
import { IconDownload } from '@tabler/icons-react'
import { IconButton, RefreshButton, Tooltip } from '@/components/common'
import { useTheme, withAlpha } from '@/theme'

interface CommandPanelProps {
  title: string
  children?: ReactNode
  /** Ação opcional exibida no cabeçalho (refresh ou download). */
  actionType?: 'refresh' | 'download'
  onAction?: () => void
  /** Primeira carga: cobre o conteúdo com o overlay e gira a ação. */
  loading?: boolean
  /** Revalidação com conteúdo em tela: só gira a ação, sem overlay. */
  refreshing?: boolean
  /** Conteúdo extra à direita do título (ex.: botões). */
  headerContent?: ReactNode
}

/**
 * Contêiner padrão das funcionalidades do painel de comandos: título em
 * destaque, ação opcional (atualizar/baixar) e área de conteúdo.
 */
const CommandPanel = ({
  title,
  children,
  actionType = 'refresh',
  onAction,
  loading = false,
  refreshing = false,
  headerContent
}: CommandPanelProps) => {
  const { theme } = useTheme()

  return (
    <div className="mt-2 w-full">
      <div className="flex items-center justify-between">
        <div className="text-md font-semibold uppercase">{title}</div>
        <div className="flex items-center gap-2">
          {headerContent}
          {onAction && actionType === 'refresh' && (
            <RefreshButton onClick={onAction} loading={loading || refreshing} />
          )}
          {onAction && actionType === 'download' && (
            <Tooltip text="Baixar">
              <IconButton onClick={onAction}>
                <IconDownload size={20} />
              </IconButton>
            </Tooltip>
          )}
        </div>
      </div>
      <div className="mt-2.5 mb-1.5">
        <hr style={{ color: theme.border.secondary, opacity: 0.5 }} />
      </div>
      <div className="relative py-4">
        {loading && (
          <div
            className="absolute inset-0 z-10 flex items-center justify-center rounded-lg"
            style={{
              backgroundColor: withAlpha(theme.background.primary, 0.6)
            }}
          >
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#FF6500] border-t-transparent" />
          </div>
        )}
        {children}
      </div>
    </div>
  )
}

export { CommandPanel }
