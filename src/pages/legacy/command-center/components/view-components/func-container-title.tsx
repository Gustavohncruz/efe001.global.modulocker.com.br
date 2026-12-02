import { IconDownload } from '@tabler/icons-react'
import { IconButton, RefreshButton, Tooltip } from '@/components/common'
import { useTheme } from '@/theme'

const FuncContainerTitle = ({
  title,
  children,
  fnType = 'refresh',
  fn,
  loading,
}: {
  title: string
  children?: React.ReactNode
  fnType?: 'refresh' | 'download'
  fn?: () => void
  loading?: boolean
}) => {
  const { theme } = useTheme()
  return (
    <div>
      <div className="flex justify-between items-center">
        <div className="text-md font-semibold uppercase">{title}</div>
        {fn && fnType === 'refresh' && (
          <RefreshButton onClick={fn} loading={loading} />
        )}
        {fn && fnType === 'download' && (
          <Tooltip text="Download">
            <IconButton onClick={fn}>
              <IconDownload size={20} />
            </IconButton>
          </Tooltip>
        )}
      </div>
      <div className="mt-2.5 mb-1.5">
        <hr style={{ color: theme.border.secondary, opacity: 0.5 }} />
      </div>
      <div className="py-4">{children}</div>
    </div>
  )
}

export { FuncContainerTitle }
