import type { FC } from 'react'
import { IconAlertTriangle } from '@tabler/icons-react'
import { EmptyState } from '@/components/common'
import { Button } from '@/components/form'

interface RetryStateProps {
  message: string
  onRetry: () => void
}

const RetryState: FC<RetryStateProps> = ({ message, onRetry }) => (
  <div className="flex flex-col items-center gap-3">
    <EmptyState
      message={message}
      icon={<IconAlertTriangle size={28} />}
      className="w-full"
    />
    <Button label="Tentar de novo" variant="outline" onClick={onRetry} />
  </div>
)

export { RetryState }
