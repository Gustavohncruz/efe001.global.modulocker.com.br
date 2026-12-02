import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { IconAlertTriangle } from '@tabler/icons-react'
import { EmptyState } from '@/components/common'
import { AuthWrapper } from '@/components/wrappers-view/auth'
import { INVITE_TYPES } from '../types'
import type { IInviteAcceptFormValues, InviteType } from '../types'
import { useServicesInviteActions } from './services'
import { FormInvite } from './components'

/**
 * Aceite público do convite do Guarda Volumes (não requer login).
 * A URL `/invite/:inviteType/:inviteId` é a mesma dos links de e-mail do app
 * legado: `inviteType` define o perfil cadastrado e `inviteId` é o token.
 */
const Invite = () => {
  const { inviteType, inviteId } = useParams<{
    inviteType: string
    inviteId: string
  }>()
  const navigate = useNavigate()

  const {
    postInviteOwner,
    loadingOwner,
    postInviteManager,
    loadingManager
  } = useServicesInviteActions()

  const config = useMemo(
    () =>
      ({
        [INVITE_TYPES.OWNER]: {
          title: 'Cadastro de Gestores do Guarda Volumes',
          submit: postInviteOwner
        },
        [INVITE_TYPES.MANAGER]: {
          title: 'Cadastro de Administradores do Guarda Volumes',
          submit: postInviteManager
        }
      })[inviteType as InviteType],
    [inviteType, postInviteOwner, postInviteManager]
  )

  const initialValues: IInviteAcceptFormValues = useMemo(
    () => ({
      invite: inviteId ?? '',
      name: '',
      password: '',
      confirmPassword: ''
    }),
    [inviteId]
  )

  const handleSubmit = (values: IInviteAcceptFormValues) => {
    if (!config) return

    toast
      .promise(
        config.submit({
          invite: values.invite,
          name: values.name.trim(),
          password: values.password
        }),
        {
          loading: 'Enviando...',
          success: 'Cadastro realizado com sucesso!'
        }
      )
      .then(() => navigate('/authentication/login'))
  }

  if (!config) {
    return (
      <AuthWrapper>
        <EmptyState
          className="w-full max-w-md"
          icon={<IconAlertTriangle size={32} />}
          message="Convite inválido ou expirado. Solicite um novo convite ao responsável."
        />
      </AuthWrapper>
    )
  }

  return (
    <AuthWrapper loading={loadingOwner || loadingManager}>
      <FormInvite
        title={config.title}
        initialValues={initialValues}
        onSubmit={handleSubmit}
      />
    </AuthWrapper>
  )
}

export default Invite
