import {
  applyStorageVersion,
  consumeStorageNotice,
  hasStorageNotice,
} from '../storage-version'

describe('storage-version', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  it('descarta a sessão gravada pela versão anterior e avisa', () => {
    localStorage.setItem('ML-APP', 'blob-antigo')
    localStorage.setItem('ML-LOGIN', 'blob-antigo')

    applyStorageVersion()

    expect(localStorage.getItem('ML-APP')).toBeNull()
    expect(localStorage.getItem('ML-LOGIN')).toBeNull()
    expect(hasStorageNotice()).toBe(true)
  })

  it('descarta também as chaves atuais quando a versão muda', () => {
    localStorage.setItem('ap', 'blob')
    localStorage.setItem('dl', 'blob')
    localStorage.setItem('dm', 'blob')
    localStorage.setItem('fn', 'blob')
    localStorage.setItem('se', 'blob')

    applyStorageVersion()

    expect(localStorage.getItem('ap')).toBeNull()
    expect(localStorage.getItem('dl')).toBeNull()
    expect(localStorage.getItem('dm')).toBeNull()
    expect(localStorage.getItem('fn')).toBeNull()
    expect(localStorage.getItem('se')).toBeNull()
  })

  it('não avisa quem não tinha sessão gravada', () => {
    applyStorageVersion()

    expect(hasStorageNotice()).toBe(false)
  })

  it('não avisa quando só havia dados que não são de sessão', () => {
    localStorage.setItem('fn', 'blob')

    applyStorageVersion()

    expect(localStorage.getItem('fn')).toBeNull()
    expect(hasStorageNotice()).toBe(false)
  })

  it('preserva o tema, que não é sessão', () => {
    localStorage.setItem('th', '{"state":{"activeTheme":"dark"}}')
    localStorage.setItem('ap', 'blob')

    applyStorageVersion()

    expect(localStorage.getItem('th')).toBe(
      '{"state":{"activeTheme":"dark"}}',
    )
  })

  it('não mexe em nada quando o carimbo já é o corrente', () => {
    applyStorageVersion()
    localStorage.setItem('ap', 'blob-novo')
    sessionStorage.clear()

    applyStorageVersion()

    expect(localStorage.getItem('ap')).toBe('blob-novo')
    expect(hasStorageNotice()).toBe(false)
  })

  it('entrega o aviso uma única vez', () => {
    localStorage.setItem('ap', 'blob')
    applyStorageVersion()

    expect(consumeStorageNotice()).toBe(true)
    expect(consumeStorageNotice()).toBe(false)
    expect(hasStorageNotice()).toBe(false)
  })
})
