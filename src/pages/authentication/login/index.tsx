import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { AuthWrapper } from '@/components/wrappers-view/auth'
import { FormLogin } from './components/form-login'
import { getCountryByCode, countries } from '@/components/form'
import { useLoginStore } from '@/store'
import { consumeStorageNotice } from '@/helpers/storage-version'
import { useServicesLogin } from './services'

const parseUsername = (username: string) => {
  for (const len of [3, 2, 1]) {
    const found = countries.find(
      (c) => c.dialCode.replace(/\D/g, '') === username.substring(0, len)
    )
    if (found) return { country: found.code, phone: username.substring(len) }
  }
  return { country: 'BR', phone: username }
}

const Login = () => {
  const { signIn, loadingSignIn } = useServicesLogin()
  const { rememberMe } = useLoginStore()

  const navigate = useNavigate()

  useEffect(() => {
    if (!consumeStorageNotice()) return

    toast('Sua sessão expirou', {
      icon: '⚠️',
      duration: 6000
    })
  }, [])

  const initialValues = useMemo(() => {
    if (!rememberMe)
      return { country: 'BR', phone: '', password: '', rememberMe: false }
    const { country, phone } = parseUsername(rememberMe.username)
    return { country, phone, password: rememberMe.password, rememberMe: true }
  }, [rememberMe])

  const handleSubmit = (values: typeof initialValues) => {
    const { country, phone, ...rest } = values
    const username = `${getCountryByCode(country)?.dialCode.replace(/\D/g, '')}${phone.replace(/\D/g, '')}`
    signIn({ username, ...rest }).then(() => navigate('/'))
  }

  return (
    <AuthWrapper loading={loadingSignIn}>
      <FormLogin initialValues={initialValues} onSubmit={handleSubmit} />
    </AuthWrapper>
  )
}

export default Login
