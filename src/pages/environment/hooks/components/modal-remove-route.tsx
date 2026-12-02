import type { FC } from 'react'
import toast from 'react-hot-toast'
import { InfoBanner, ModalContainer } from '@/components/common'
import type { IHookRoute } from '@/pages/environment/types'
import { useServicesDeleteHookRoute } from '../services'

interface ModalRemoveRouteProps {
  route?: IHookRoute
  onClose: () => void
  onRemoved: () => void
}

const ModalRemoveRoute: FC<ModalRemoveRouteProps> = ({
  route,
  onClose,
  onRemoved
}) => {
  const { deleteHookRoute, deletingHookRoute } = useServicesDeleteHookRoute()

  const remove = async () => {
    if (!route) return
    await toast.promise(deleteHookRoute(route.id), {
      loading: 'Removendo rota...',
      success: 'Rota removida'
    })
    onClose()
    onRemoved()
  }

  return (
    <ModalContainer
      title="Remover rota de entrada"
      open={!!route}
      onClose={onClose}
      onConfirm={remove}
      confirmText="Remover"
      loading={deletingHookRoute}
    >
      <InfoBanner variant="error">
        O provedor que chama <strong>/callback/{route?.arg}</strong> passa a
        receber 404. Rota com chamadas registradas não pode ser removida: o
        histórico dela fica preservado.
      </InfoBanner>
    </ModalContainer>
  )
}

export { ModalRemoveRoute }
