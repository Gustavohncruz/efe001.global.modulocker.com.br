import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { AuthWrapper } from '@/components/wrappers-view/auth'
import { FormResetPassword } from './components/form-reset-password'
import { useServicesResetPassword } from './services'

const ResetPassword = () => {
  const navigate = useNavigate()

  const { slug: tempSlug } = useParams<{ slug: string }>()
  const slug = useMemo(() => tempSlug || '', [tempSlug])

  const { resetPassword, loadingResetPassword } = useServicesResetPassword()

  const initialValues = {
    password: '',
    confirmPassword: '',
  }

  const handleSubmit = (values: typeof initialValues) => {
    const { password } = values

    toast
      .promise(resetPassword({ slug, password }), {
        loading: 'Enviando...',
        success: 'Senha alterada com sucesso!',
      })
      .then(() => {
        navigate('/authentication/login')
      })
  }

  const loading = useMemo(() => loadingResetPassword, [loadingResetPassword])
  return (
    <AuthWrapper loading={loading}>
      <FormResetPassword
        initialValues={initialValues}
        onSubmit={handleSubmit}
      />
    </AuthWrapper>
  )
}

export default ResetPassword
