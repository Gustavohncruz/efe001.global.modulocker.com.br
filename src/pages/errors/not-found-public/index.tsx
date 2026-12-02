import { ModulockerLogo } from '@/components/modulocker-logo'
import { useTheme } from '@/theme'
import { NotFoundContent } from '../components'

const NotFoundPublicError = () => {
  const { theme } = useTheme()

  return (
    <div
      className="flex min-h-screen w-full flex-col items-center justify-center gap-8 px-4 py-10"
      style={{
        backgroundColor: theme.background.secondary,
        color: theme.text.primary
      }}
    >
      <ModulockerLogo style={{ maxWidth: '260px', width: '60%' }} />
      <NotFoundContent
        actionLabel="Ir para o login"
        actionPath="/authentication/login"
      />
    </div>
  )
}

export default NotFoundPublicError
