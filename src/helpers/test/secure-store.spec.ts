type Handler = (() => void) | null

interface FakeRequest {
  result: unknown
  error: unknown
  onsuccess: Handler
  onerror: Handler
  onupgradeneeded: Handler
}

const newRequest = (): FakeRequest => ({
  result: undefined,
  error: null,
  onsuccess: null,
  onerror: null,
  onupgradeneeded: null,
})

const settle = (request: FakeRequest, run: () => unknown) => {
  queueMicrotask(() => {
    try {
      request.result = run()
      request.onsuccess?.()
    } catch (error) {
      request.error = error
      request.onerror?.()
    }
  })
}

/**
 * @returns o `indexedDB` de memória com o mínimo que o secure-store usa, e o
 * mapa por trás dele; cada chamada equivale a um browser novo, sem as chaves do
 * anterior
 */
const fakeIndexedDB = () => {
  const data = new Map<string, unknown>()

  const objectStore = {
    get: (key: string) => {
      const request = newRequest()
      settle(request, () => data.get(key))
      return request
    },
    add: (value: unknown, key: string) => {
      const request = newRequest()
      settle(request, () => {
        if (data.has(key)) throw new Error('ConstraintError')
        data.set(key, value)
        return key
      })
      return request
    },
  }

  const db = {
    createObjectStore: () => objectStore,
    transaction: () => ({ objectStore: () => objectStore }),
  }

  const factory = {
    open: () => {
      const request = newRequest()
      request.result = db
      queueMicrotask(() => {
        request.onupgradeneeded?.()
        request.onsuccess?.()
      })
      return request
    },
  }

  return { data, factory: factory as unknown as IDBFactory }
}

const install = () => {
  const { data, factory } = fakeIndexedDB()

  jest.resetModules()
  Object.defineProperty(globalThis, 'indexedDB', {
    configurable: true,
    value: factory,
  })

  return { data, module: () => import('../secure-store') }
}

describe('secure-store', () => {
  beforeEach(() => localStorage.clear())

  it('devolve o texto original no unseal', async () => {
    const { seal, unseal } = await install().module()

    expect(await unseal(await seal('token-de-sessão'))).toBe('token-de-sessão')
  })

  it('produz nonce novo a cada seal', async () => {
    const { seal } = await install().module()

    expect(await seal('mesmo texto')).not.toBe(await seal('mesmo texto'))
  })

  it('rejeita o que foi cifrado com a chave de outro browser', async () => {
    const sealed = await (await install().module()).seal('token-de-sessão')
    const { unseal } = await install().module()

    await expect(unseal(sealed)).rejects.toBeDefined()
  })

  it('rejeita conteúdo em formato inválido', async () => {
    const { unseal } = await install().module()

    await expect(unseal('sem-separador')).rejects.toThrow()
  })

  it('grava a chave sem permitir a exportação dos bytes', async () => {
    const { data, module } = install()
    await (await module()).seal('token-de-sessão')

    const key = data.get('session') as CryptoKey

    expect(key.extractable).toBe(false)
    await expect(crypto.subtle.exportKey('raw', key)).rejects.toBeDefined()
  })
})

describe('encryptedStorage', () => {
  beforeEach(() => localStorage.clear())

  it('grava cifrado e relê o mesmo estado', async () => {
    const { encryptedStorage } = await import('../encrypted-storage')
    const storage = encryptedStorage<{ tk: string }>()

    await storage.setItem('ML-TESTE', { state: { tk: 'abc123' }, version: 0 })

    expect(localStorage.getItem('ML-TESTE')).not.toContain('abc123')
    expect(await storage.getItem('ML-TESTE')).toEqual({
      state: { tk: 'abc123' },
      version: 0,
    })
  })

  it('descarta e apaga o que não abre com a chave deste browser', async () => {
    const first = install()
    await (await first.module()).seal('x')
    const storage = (await import('../encrypted-storage')).encryptedStorage<{
      tk: string
    }>()
    await storage.setItem('ML-TESTE', { state: { tk: 'abc123' }, version: 0 })

    install()
    const { encryptedStorage } = await import('../encrypted-storage')

    expect(await encryptedStorage().getItem('ML-TESTE')).toBeNull()
    expect(localStorage.getItem('ML-TESTE')).toBeNull()
  })
})
