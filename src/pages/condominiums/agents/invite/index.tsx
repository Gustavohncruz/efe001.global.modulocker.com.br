import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { AuthWrapper } from '@/components/wrappers-view/auth'
import type { IConfirmInviteFormValues } from '../../types'
import { useConfirmInvite, useGetTerms } from '../services'
import { FormConfirmInvite } from './components/form-confirm-invite'
import { TermsOfUse } from './components/terms-of-use'

/**
 * Aceite público do convite de administrador (não requer login).
 * Etapa 1: termos de uso; Etapa 2: cadastro de e-mail e senha.
 */
const AgentsInviteAccept = () => {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()

  const [termsAgreed, setTermsAgreed] = useState(false)

  const { termsOfUse, loadingTerms } = useGetTerms()
  const { confirmInvite, loadingConfirm } = useConfirmInvite()

  const initialValues: IConfirmInviteFormValues = {
    token: token ?? '',
    email: '',
    password: '',
    confirmPassword: ''
  }

  const handleSubmit = (values: IConfirmInviteFormValues) => {
    toast
      .promise(
        confirmInvite({
          token: values.token,
          email: values.email.toLowerCase(),
          password: values.password
        }),
        {
          loading: 'Enviando...',
          success: 'Confirmação enviada com sucesso!'
        }
      )
      .then(() => navigate('/authentication/login'))
  }

  if (!termsAgreed) {
    return (
      <TermsOfUse
        terms={termsOfUse}
        loading={loadingTerms}
        onAgree={() => setTermsAgreed(true)}
      />
    )
  }

  return (
    <AuthWrapper loading={loadingConfirm}>
      <FormConfirmInvite
        initialValues={initialValues}
        onSubmit={handleSubmit}
      />
    </AuthWrapper>
  )
}

export default AgentsInviteAccept
