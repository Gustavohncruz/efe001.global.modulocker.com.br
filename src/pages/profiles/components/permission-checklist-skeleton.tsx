import { SkeletonBlock } from '@/components/common'
import { useTheme } from '@/theme'

const ROW_WIDTHS = [70, 55, 80, 45, 65, 50, 75, 60, 40, 70, 55, 65]

interface PermissionChecklistSkeletonProps {
  describedItems?: boolean
}

const PermissionChecklistSkeleton = ({
  describedItems = true
}: PermissionChecklistSkeletonProps) => {
  const { theme } = useTheme()

  return (
    <div
      className="flex h-full animate-pulse flex-col gap-3 rounded-xl border p-4 shadow-sm"
      style={{
        backgroundColor: theme.background.primary,
        borderColor: theme.border.secondary
      }}
    >
      <div className="flex h-5 items-center">
        <SkeletonBlock className="h-3.5 w-20" />
      </div>
      <SkeletonBlock className="h-[38px] w-full rounded-md" />
      <div className="flex h-96 flex-col gap-3 overflow-hidden pr-1">
        {ROW_WIDTHS.map((width, index) => (
          <div key={index} className="flex shrink-0 flex-col gap-1">
            <div className="flex h-5 items-center gap-2">
              <SkeletonBlock className="h-4 w-4 shrink-0" />
              <SkeletonBlock className="h-3" style={{ width: `${width}%` }} />
            </div>
            {describedItems && (
              <SkeletonBlock
                className="ml-7 h-2.5"
                style={{ width: `${width - 15}%`, opacity: 0.6 }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export { PermissionChecklistSkeleton }
