import { useNavigate } from 'react-router-dom'
import { IconError404 } from '@tabler/icons-react'
import { EmptyState } from '@/components/common'
import { Button } from '@/components/form'
import { useTheme } from '@/theme'

interface NotFoundContentProps {
  actionLabel?: string
  actionPath?: string
}

const NotFoundContent = ({
  actionLabel = 'Voltar ao início',
  actionPath = '/'
}: NotFoundContentProps) => {
  const navigate = useNavigate()
  const { theme } = useTheme()

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4">
      <EmptyState
        className="w-full max-w-xl"
        icon={<IconError404 size={48} />}
        message="A página que você procura não existe ou foi movida"
      />
      <span className="text-sm" style={{ color: theme.text.opacity }}>
        Confira o endereço digitado ou volte para uma página conhecida.
      </span>
      <Button
        label={actionLabel}
        variant="outline"
        onClick={() => navigate(actionPath, { replace: true })}
      />
    </div>
  )
}

export { NotFoundContent }
