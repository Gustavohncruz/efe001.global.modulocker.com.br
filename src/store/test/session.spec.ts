import {
  applySession,
  beginSessionTransition,
  clearSession,
  currentSessionEpoch,
  sessionSignal
} from '../session'
import { appDataStore } from '../app-data.store'
import { loginStore } from '../login.store'
import type { ILoginResponse } from '@/pages/authentication/types'

const sessionOf = (accountId: string, type: string, token: string) =>
  ({
    id: 'user-1',
    name: 'Fulano',
    phone: '11999999999',
    tokens: { auth: token, refresh: `${token}-refresh` },
    accounts: [{ id: accountId, type, description: null, profile: 'admin' }],
    currentAccount: { id: accountId, type, pages: [], endpoints: [] },
    brokerAccess: null
  }) as unknown as ILoginResponse

describe('session', () => {
  beforeEach(() => {
    clearSession()
  })

  it('aplica a sessão quando o epoch ainda é o corrente', () => {
    const epoch = beginSessionTransition()

    expect(applySession(sessionOf('a', 'backoffice', 'tk-a'), epoch)).toBe(true)
    expect(appDataStore.getState().accountType).toBe('backoffice')
    expect(loginStore.getState().currAccount?.type).toBe('backoffice')
  })

  it('descarta a resposta de uma sessão vencida por uma troca posterior', () => {
    const stale = beginSessionTransition()

    applySession(sessionOf('b', 'condomanager', 'tk-b'), beginSessionTransition())

    expect(applySession(sessionOf('a', 'backoffice', 'tk-a'), stale)).toBe(false)
    expect(appDataStore.getState().accountType).toBe('condomanager')
  })

  it('cancela o signal anterior a cada troca e entrega um novo', () => {
    const previous = sessionSignal()

    beginSessionTransition()

    expect(previous.aborted).toBe(true)
    expect(sessionSignal().aborted).toBe(false)
  })

  it('avança o epoch e limpa as stores no clearSession', () => {
    const before = currentSessionEpoch()

    applySession(sessionOf('a', 'backoffice', 'tk-a'), beginSessionTransition())
    clearSession()

    expect(currentSessionEpoch()).toBeGreaterThan(before)
    expect(appDataStore.getState().accountType).toBeNull()
    expect(loginStore.getState().currAccount).toBeUndefined()
  })
})
