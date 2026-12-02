const STORAGE_VERSION = '1'

const VERSION_KEY = 'sv'
const NOTICE_KEY = 'sv-notice'

const SESSION_KEYS = ['ap', 'dl', 'dm', 'ML-APP', 'ML-LOGIN', 'ML-ME']
const OTHER_KEYS = ['fn', 'se', 'ML-CMDFUNCT', 'ML-SUPPORT-EDIT']

/**
 * Descarta tudo o que a aplicação guarda cifrado quando o `STORAGE_VERSION`
 * muda — o caso em que o formato ou a chave mudaram e não há o que migrar. Roda
 * antes da hidratação das stores. O tema (`th`) fica de fora: é preferência de
 * UI, não sessão. Só as chaves de sessão disparam o aviso ao usuário.
 */
export const applyStorageVersion = (): void => {
  try {
    if (localStorage.getItem(VERSION_KEY) === STORAGE_VERSION) return

    const hadSession = SESSION_KEYS.some(
      (key) => localStorage.getItem(key) !== null,
    )

    const keys = [...SESSION_KEYS, ...OTHER_KEYS]

    keys.forEach((key) => localStorage.removeItem(key))
    localStorage.setItem(VERSION_KEY, STORAGE_VERSION)

    if (hadSession) sessionStorage.setItem(NOTICE_KEY, '1')
  } catch {
    return
  }
}

/**
 * @returns `true` enquanto houver um aviso de sessão descartada pendente; não
 * consome, para que o roteador possa decidir o destino antes do login avisar
 */
export const hasStorageNotice = (): boolean => {
  try {
    return sessionStorage.getItem(NOTICE_KEY) !== null
  } catch {
    return false
  }
}

/**
 * @returns `true` uma única vez, quando a sessão do usuário foi descartada por
 * uma troca de versão do storage
 */
export const consumeStorageNotice = (): boolean => {
  try {
    if (sessionStorage.getItem(NOTICE_KEY) === null) return false

    sessionStorage.removeItem(NOTICE_KEY)

    return true
  } catch {
    return false
  }
}
