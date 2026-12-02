import type { FC } from 'react'
import { IconSend } from '@tabler/icons-react'
import { Button } from '@/components/form'
import { useTheme } from '@/theme'

interface PlanSendBarProps {
  label: string
  disabled: boolean
  blockedReason?: string
  onSend: () => void
}

const PlanSendBar: FC<PlanSendBarProps> = ({
  label,
  disabled,
  blockedReason,
  onSend
}) => {
  const { theme } = useTheme()

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-30 flex flex-col gap-1 border-t px-4 pt-3 pb-5"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      <Button
        label={label}
        icon={<IconSend size={16} />}
        size="lg"
        fullWidth
        disabled={disabled}
        onClick={onSend}
      />
      {blockedReason && (
        <span
          className="text-center text-xs"
          style={{ color: theme.text.opacity }}
        >
          {blockedReason}
        </span>
      )}
    </div>
  )
}

export { PlanSendBar }
