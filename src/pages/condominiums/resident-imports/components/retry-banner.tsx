import { IconRefresh } from '@tabler/icons-react'
import { InfoBanner } from '@/components/common'
import { Button } from '@/components/form'

interface RetryBannerProps {
  failed: number
  loading: boolean
  onRetry: () => void
}

const RetryBanner = ({ failed, loading, onRetry }: RetryBannerProps) => {
  if (!failed) return null

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      <div className="flex-1">
        <InfoBanner variant="error">
          {`${failed} linha(s) não foram cadastradas. Corrija o que estiver errado e reprocesse — só as linhas com falha são refeitas.`}
        </InfoBanner>
      </div>
      <Button
        label="Reprocessar falhas"
        icon={<IconRefresh size={16} />}
        variant="outline"
        onClick={onRetry}
        disabled={loading}
      />
    </div>
  )
}

export { RetryBanner }
