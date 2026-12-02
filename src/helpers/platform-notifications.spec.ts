import { isRelativeRoute, notificationAge } from './platform-notifications'

describe('notificationAge', () => {
  const now = new Date('2026-10-09T12:00:00Z').getTime()

  it('mostra "-" sem data', () => {
    expect(notificationAge(null, now)).toBe('-')
    expect(notificationAge(undefined, now)).toBe('-')
  })

  it('arredonda para a maior unidade inteira', () => {
    expect(notificationAge('2026-10-09T11:59:30Z', now)).toBe('agora')
    expect(notificationAge('2026-10-09T11:55:00Z', now)).toBe('há 5 min')
    expect(notificationAge('2026-10-09T09:00:00Z', now)).toBe('há 3 h')
    expect(notificationAge('2026-10-07T11:00:00Z', now)).toBe('há 2 d')
  })

  it('trata data no futuro como agora', () => {
    expect(notificationAge('2026-10-09T12:05:00Z', now)).toBe('agora')
  })
})

describe('isRelativeRoute', () => {
  it('aceita caminho da aplicação, com ou sem query string', () => {
    expect(isRelativeRoute('/notificacoes')).toBe(true)
    expect(isRelativeRoute('/condominiums/transactions?id[eq]=abc')).toBe(true)
  })

  it('recusa vazio, URL absoluta e caminho de outro host', () => {
    expect(isRelativeRoute(null)).toBe(false)
    expect(isRelativeRoute('')).toBe(false)
    expect(isRelativeRoute('https://exemplo.com/x')).toBe(false)
    expect(isRelativeRoute('//exemplo.com/x')).toBe(false)
    expect(isRelativeRoute('condominiums')).toBe(false)
  })
})
