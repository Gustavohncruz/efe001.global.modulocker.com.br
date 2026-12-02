import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { IconCopy, IconShieldLock } from '@tabler/icons-react'
import { EmptyState } from '@/components/common'
import { Button } from '@/components/form'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { commonHeaders } from '@/helpers/headers'
import { usePermissionErrors } from '@/contexts/permission-errors-context'
import { useLoginStore } from '@/store'
import { useTheme } from '@/theme'

const PermissionError = () => {
  const navigate = useNavigate()
  const { theme } = useTheme()
  const { currentAccount } = useLoginStore()
  const { endpoints, clearEndpoints } = usePermissionErrors()

  const canCopyEndpoints =
    currentAccount?.type === 'backoffice' && endpoints.length > 0

  const handleCopyEndpoints = async () => {
    try {
      await navigator.clipboard.writeText(endpoints.join('\n'))
      clearEndpoints()
      toast.success('Endpoints copiados.')
    } catch {
      toast.error('Não foi possível copiar os endpoints.')
    }
  }

  return (
    <ContentWrapper contentHeader={commonHeaders.errors.permission}>
      <PageContent>
        <div className="flex flex-1 flex-col items-center justify-center gap-4">
          <EmptyState
            className="w-full max-w-xl"
            icon={<IconShieldLock size={48} />}
            message="Houve um problema de permissão à uma, ou mais, funcionalidades"
          />
          <span className="text-sm" style={{ color: theme.text.opacity }}>
            Fale com o administrador da sua conta para liberar o acesso.
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              label="Voltar ao início"
              variant="outline"
              onClick={() => navigate('/', { replace: true })}
            />
            {canCopyEndpoints && (
              <Button
                label="Copiar endpoints"
                icon={<IconCopy size={16} />}
                onClick={handleCopyEndpoints}
              />
            )}
          </div>
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export default PermissionError
