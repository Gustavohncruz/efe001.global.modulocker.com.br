import { useEffect } from 'react'
import { act, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import type { AxiosRequestConfig } from 'axios'
import { SWRConfig } from 'swr'
import Router from '../index'
import { appThemeWrapper } from '@/theme'
import { useGet } from '@/hooks/useHttpRequest'
import { useNewCurrAccount } from '@/services/authentication'
import {
  appDataStore,
  applySession,
  beginSessionTransition,
  clearSession,
  loginStore
} from '@/store'
import type { ILoginResponse } from '@/pages/authentication/types'

const request = jest.fn()

jest.mock('@/helpers/axios', () => ({
  __esModule: true,
  default: { request: (config: AxiosRequestConfig) => request(config) },
  refreshSession: jest.fn()
}))

jest.mock('../lazy-page', () => ({
  lazyPage: () => () => <Probe />
}))

const Probe = () => {
  const { pathname } = useLocation()

  useGet({ url: `/probe${pathname}` })

  return <div>page:{pathname}</div>
}

let switchAccount: ReturnType<typeof useNewCurrAccount>['mutate']

const Harness = () => {
  const { mutate } = useNewCurrAccount()

  useEffect(() => {
    switchAccount = mutate
  }, [mutate])

  return null
}

const ACCOUNTS = [
  { id: 'a', type: 'backoffice', description: null, profile: 'admin' },
  { id: 'b', type: 'condomanager', description: null, profile: 'sindico' }
]

const sessionOf = (accountId: string, type: string, token: string) =>
  ({
    id: 'user-1',
    name: 'Fulano',
    phone: '11999999999',
    tokens: { auth: token, refresh: `${token}-refresh` },
    accounts: ACCOUNTS,
    currentAccount: { id: accountId, type, pages: [], endpoints: [] },
    brokerAccess: { url: `wss://${token}`, user: token, password: token }
  }) as unknown as ILoginResponse

const backoffice = sessionOf('a', 'backoffice', 'tk-a')
const condomanager = sessionOf('b', 'condomanager', 'tk-b')

const probeCalls = () =>
  request.mock.calls
    .map(([config]: [AxiosRequestConfig]) => config)
    .filter((config) => config.url?.startsWith('/probe'))
    .map((config) => ({
      url: config.url,
      token: (config.headers as Record<string, string>)?.Authorization
    }))

const renderAt = (path: string) =>
  render(
    <SWRConfig value={{ provider: () => new Map() }}>
      <MemoryRouter initialEntries={[path]}>
        <Harness />
        {appThemeWrapper(<Router />)}
      </MemoryRouter>
    </SWRConfig>
  )

describe('troca de conta', () => {
  beforeAll(() => {
    window.scrollTo = jest.fn()
  })

  beforeEach(() => {
    request.mockReset()
    request.mockImplementation(async (config: AxiosRequestConfig) => {
      if (config.url?.includes('/login/select')) {
        return { status: 200, data: condomanager }
      }

      return { status: 200, data: {} }
    })

    clearSession()
    applySession(backoffice, beginSessionTransition())
  })

  it('leva para a tela inicial sem remontar a tela da conta anterior', async () => {
    renderAt('/dashboards/park')

    await screen.findByText('page:/dashboards/park')
    await waitFor(() =>
      expect(probeCalls()).toEqual([
        { url: '/probe/dashboards/park', token: 'Bearer tk-a' }
      ])
    )

    request.mockClear()

    await act(async () => {
      await switchAccount(
        { id: 'b', type: 'condomanager', userId: 'user-1' },
        { goHome: true }
      )
    })

    await screen.findByText('page:/')
    await waitFor(() => expect(probeCalls()).toHaveLength(1))

    expect(probeCalls()).toEqual([{ url: '/probe/', token: 'Bearer tk-b' }])
    expect(appDataStore.getState().accountSwitch).toBe('idle')
  })

  it('preenche as stores só com o response do select', async () => {
    renderAt('/dashboards/park')
    await screen.findByText('page:/dashboards/park')

    await act(async () => {
      await switchAccount(
        { id: 'b', type: 'condomanager', userId: 'user-1' },
        { goHome: true }
      )
    })

    await screen.findByText('page:/')

    const login = loginStore.getState()
    const app = appDataStore.getState()

    expect(login.currAccount?.type).toBe('condomanager')
    expect(login.currAccount?.profile).toBe('sindico')
    expect(login.accounts).toEqual(
      ACCOUNTS.map(({ id, type, profile }) => ({ id, type, profile }))
    )
    expect(app.tk).toBe('tk-b')
    expect(app.rtk).toBe('tk-b-refresh')
    expect(app.accountType).toBe('condomanager')
    expect(app.cfg).toEqual(condomanager.brokerAccess)
  })

  it('sem goHome remonta a tela corrente já na sessão nova', async () => {
    renderAt('/dashboards/park')
    await screen.findByText('page:/dashboards/park')
    await waitFor(() => expect(probeCalls()).toHaveLength(1))

    request.mockClear()

    await act(async () => {
      await switchAccount({ id: 'b', type: 'condomanager', userId: 'user-1' })
    })

    await screen.findByText('page:/dashboards/park')
    await waitFor(() => expect(probeCalls()).toHaveLength(1))

    expect(probeCalls()).toEqual([
      { url: '/probe/dashboards/park', token: 'Bearer tk-b' }
    ])
    expect(appDataStore.getState().accountSwitch).toBe('idle')
  })

  it('libera a sessão anterior quando o select falha', async () => {
    request.mockImplementation(async (config: AxiosRequestConfig) => {
      if (config.url?.includes('/login/select')) {
        throw Object.assign(new Error('boom'), { response: { status: 500 } })
      }

      return { status: 200, data: {} }
    })

    renderAt('/dashboards/park')
    await screen.findByText('page:/dashboards/park')

    await act(async () => {
      await expect(
        switchAccount(
          { id: 'b', type: 'condomanager', userId: 'user-1' },
          { goHome: true }
        )
      ).rejects.toBeDefined()
    })

    await screen.findByText('page:/dashboards/park')

    expect(appDataStore.getState().accountSwitch).toBe('idle')
    expect(appDataStore.getState().tk).toBe('tk-a')
    expect(loginStore.getState().currAccount?.type).toBe('backoffice')
  })
})
