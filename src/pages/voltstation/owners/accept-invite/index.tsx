import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { AuthWrapper } from '@/components/wrappers-view/auth'
import { fixNameCase } from '@/utils'
import type { IVoltsOwnerInviteConfirmFormValues } from '../../types'
import { useServicesVoltsOwnersActions } from '../services'
import { FormConfirmInvite } from '../components'

/**
 * Aceite público do convite de administrador Voltstation (não requer login).
 * O parâmetro da URL é um JSON em base64 com { token, name } — mesmo formato
 * dos links de convite enviados por e-mail pelo app legado.
 */
const VoltstationOwnersAcceptInvite = () => {
  const { inviteId } = useParams<{ inviteId: string }>()
  const navigate = useNavigate()

  const inviteData = useMemo(() => {
    if (!inviteId) return {}
    try {
      return JSON.parse(atob(inviteId))
    } catch {
      return {}
    }
  }, [inviteId])

  const { postOwnersInviteFinish, loadingInviteFinish } =
    useServicesVoltsOwnersActions()

  const initialValues: IVoltsOwnerInviteConfirmFormValues = useMemo(
    () => ({
      token: inviteData?.token ?? '',
      name: inviteData?.name ? fixNameCase(inviteData.name) : '',
      password: '',
      confirmPassword: ''
    }),
    [inviteData]
  )

  const handleSubmit = (values: IVoltsOwnerInviteConfirmFormValues) => {
    toast
      .promise(
        postOwnersInviteFinish({
          token: values.token,
          name: values.name,
          password: values.password
        }),
        {
          loading: 'Enviando...',
          success: 'Confirmação enviada com sucesso!'
        }
      )
      .then(() => navigate('/authentication/login'))
  }

  return (
    <AuthWrapper loading={loadingInviteFinish}>
      <FormConfirmInvite
        initialValues={initialValues}
        onSubmit={handleSubmit}
      />
    </AuthWrapper>
  )
}

export default VoltstationOwnersAcceptInvite
