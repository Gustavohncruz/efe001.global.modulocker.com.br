const DB_NAME = 'ML-SECURE'
const STORE_NAME = 'keys'
const KEY_ID = 'session'
const NONCE_LENGTH = 12

const ALGORITHM = { name: 'AES-GCM', length: 256 } as const

const toHex = (bytes: Uint8Array): string =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')

const fromHex = (hex: string): Uint8Array<ArrayBuffer> => {
  const pairs = hex.match(/.{2}/g) ?? []
  const bytes = new Uint8Array(pairs.length)

  pairs.forEach((pair, index) => {
    bytes[index] = parseInt(pair, 16)
  })

  return bytes
}

const openDatabase = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)

    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE_NAME)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

/**
 * @param operation acesso ao object store; a transação fecha sozinha ao fim
 * @returns o resultado do request, ou rejeita com o erro dele
 */
const run = <T>(
  db: IDBDatabase,
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> =>
  new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, mode)
    const request = operation(transaction.objectStore(STORE_NAME))

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

/**
 * @returns a chave AES-GCM desta instalação, gerada no primeiro acesso e
 * guardada no IndexedDB com `extractable: false` — nem esta página consegue ler
 * os bytes dela. O `add` perde para a aba que gravou primeiro, e nesse caso a
 * chave dela é relida, para que as duas abas leiam o mesmo `localStorage`.
 */
const loadKey = async (): Promise<CryptoKey> => {
  const db = await openDatabase()
  const stored = await run<CryptoKey | undefined>(db, 'readonly', (store) =>
    store.get(KEY_ID),
  )

  if (stored) return stored

  const key = await crypto.subtle.generateKey(ALGORITHM, false, [
    'encrypt',
    'decrypt',
  ])

  try {
    await run(db, 'readwrite', (store) => store.add(key, KEY_ID))
    return key
  } catch {
    return run<CryptoKey>(db, 'readonly', (store) => store.get(KEY_ID))
  }
}

let pending: Promise<CryptoKey> | null = null

const sessionKey = (): Promise<CryptoKey> => {
  pending ??= loadKey().catch((error) => {
    pending = null
    throw error
  })

  return pending
}

/**
 * @param plaintext texto cru a proteger
 * @returns `<nonce em hex>.<ciphertext em hex>`, pronto para o `localStorage`
 */
export const seal = async (plaintext: string): Promise<string> => {
  const key = await sessionKey()
  const nonce = crypto.getRandomValues(new Uint8Array(NONCE_LENGTH))
  const ciphertext = await crypto.subtle.encrypt(
    { name: ALGORITHM.name, iv: nonce },
    key,
    new TextEncoder().encode(plaintext),
  )

  return `${toHex(nonce)}.${toHex(new Uint8Array(ciphertext))}`
}

/**
 * @param sealed o que o `seal` produziu; formato inválido ou chave de outro
 * browser rejeitam
 * @returns o texto original
 */
export const unseal = async (sealed: string): Promise<string> => {
  const [nonce, ciphertext] = sealed.split('.')

  if (!nonce || !ciphertext) throw new Error('Conteúdo cifrado inválido')

  const key = await sessionKey()
  const plaintext = await crypto.subtle.decrypt(
    { name: ALGORITHM.name, iv: fromHex(nonce) },
    key,
    fromHex(ciphertext),
  )

  return new TextDecoder().decode(plaintext)
}
