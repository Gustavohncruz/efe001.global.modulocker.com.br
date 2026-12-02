import { useMemo } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { AuthWrapper } from '@/components/wrappers-view/auth'
import { getCountryByCode } from '@/components/form'
import { FormForgotPassword } from './components/form-forgot-password'
import { useServicesForgotPassword } from './services'

const ForgotPassword = () => {
  const navigate = useNavigate()
  const { recovery, loadingRecovery } = useServicesForgotPassword()

  const initialValues = {
    country: 'BR',
    phone: '',
  }

  const handleSubmit = (values: typeof initialValues) => {
    const { country, phone } = values
    const username = `${getCountryByCode(country)?.dialCode.replace(/\D/g, '')}${phone.replace(/\D/g, '')}`

    toast
      .promise(recovery({ username }), {
        loading: 'Enviando...',
        success:
          'Solicitação enviada! Verifique o WhatsApp e siga as instruções para alterar sua senha',
      })
      .then(() => {
        navigate('/authentication/login')
      })
  }

  const loading = useMemo(() => loadingRecovery, [loadingRecovery])
  return (
    <AuthWrapper loading={loading}>
      <FormForgotPassword
        initialValues={initialValues}
        onSubmit={handleSubmit}
      />
    </AuthWrapper>
  )
}

export default ForgotPassword
