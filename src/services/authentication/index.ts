import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useSWRConfig } from 'swr'
import { useMutate } from '@/hooks/useHttpRequest'
import {
  rememberMeStore,
  appDataStore,
  applySession,
  beginSessionTransition,
  clearSession
} from '@/store'
import type {
  LoginAction,
  ForgotPasswordAction,
  ResetPasswordAction,
  INewCurrAccountPayload
} from '@/pages/authentication/types'

export { refreshSession } from '@/helpers/axios'

type SwrMutator = ReturnType<typeof useSWRConfig>['mutate']

/**
 * @param mutate `mutate` global do SWR
 * @returns resolve com o cache descartado, inclusive os marcadores de dedupe, que só saem com `revalidate`; sem isso um hook remontado em menos de `dedupingInterval` reaproveitaria a requisição da sessão anterior
 */
const dropSwrCache = (mutate: SwrMutator) =>
  mutate(() => true, undefined, { revalidate: true })

export const useSignIn = () => {
  const { setRememberMe } = rememberMeStore.getState()

  const { mutate, ...rest } = useMutate('/login', 'POST')
  const { mutate: clearCache } = useSWRConfig()

  const signIn: LoginAction = async ({ username, password, rememberMe }) =>
    await mutate({
      data: {},
      timeout: 120000,
      auth: {
        username,
        password
      }
    }).then(async (res) => {
      applySession(res, beginSessionTransition())

      if (rememberMe) {
        setRememberMe({ username, password })
      } else {
        setRememberMe(null)
      }

      await dropSwrCache(clearCache)
    })

  return { mutate: signIn, ...rest }
}

export const useRecovery = () => {
  const { mutate, ...rest } = useMutate('/pwdrecovery/slug/', 'POST')

  const recovery: ForgotPasswordAction = async ({ username }) =>
    await mutate({
      url: `/pwdrecovery/slug/phone/${username}`,
      data: {
        username
      }
    })

  return { mutate: recovery, ...rest }
}

export const useResetPassword = () => {
  const { mutate, ...rest } = useMutate('/pwdrecovery/slug', 'POST')

  const resetPassword: ResetPasswordAction = async ({ slug, password }) =>
    await mutate({
      data: {
        slug,
        password
      }
    })

  return { mutate: resetPassword, ...rest }
}

export const useSignOut = () => {
  const { mutate, ...rest } = useMutate('/login', 'DELETE')

  const signOut = async () => {
    await mutate({}).finally(clearSession)
  }

  return { mutate: signOut, ...rest }
}

export const useNewCurrAccount = () => {
  const { setAccountSwitch } = appDataStore.getState()

  const { mutate, ...rest } = useMutate('/login/select', 'POST')
  const { mutate: clearCache } = useSWRConfig()

  /**
   * @param data conta de destino do `/login/select`
   * @param options `goHome` deixa a sessão em `switched` até o Router levar para a tela inicial e só então liberar os GETs; sem ele a tela corrente é remontada na nova sessão
   * @returns a sessão devolvida pelo `/login/select`
   */
  const newCurrAccount = async (
    data: INewCurrAccountPayload,
    options?: { goHome?: boolean }
  ) => {
    const { id, type, userId } = data

    setAccountSwitch('switching')

    const epoch = beginSessionTransition()

    try {
      const res = await mutate({
        data: {
          id,
          type
        },
        headers: {
          user: userId
        }
      })

      const applied = applySession(res, epoch)

      await dropSwrCache(clearCache)

      setAccountSwitch(applied && options?.goHome ? 'switched' : 'idle')

      return res
    } catch (error) {
      setAccountSwitch('idle')
      throw error
    }
  }

  return { mutate: newCurrAccount, ...rest }
}

export const useAccountSwitchLanding = () => {
  const accountSwitch = appDataStore((state) => state.accountSwitch)
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (accountSwitch !== 'switched') return

    if (pathname !== '/') {
      navigate('/', { replace: true })
      return
    }

    appDataStore.getState().setAccountSwitch('idle')
  }, [accountSwitch, pathname, navigate])
}
