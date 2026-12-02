import { getCondoPlatform, getResidentEnrollMode } from '../condo-platform'

describe('getCondoPlatform', () => {
  it('deve reconhecer a plataforma nova', () => {
    expect(getCondoPlatform({ version: 'new' })).toBe('new')
  })

  it('deve reconhecer a plataforma legada', () => {
    expect(getCondoPlatform({ version: 'legacy' })).toBe('legacy')
  })

  it.each([undefined, null, ''])(
    'deve tratar version %p como legado',
    (version) => {
      expect(getCondoPlatform({ version })).toBe('legacy')
    }
  )
})

describe('getResidentEnrollMode', () => {
  it('deve tratar o condomínio legado como legacy, com qualquer valor da flag', () => {
    expect(
      getResidentEnrollMode({ version: 'legacy', directResidentEnroll: true })
    ).toBe('legacy')
    expect(getResidentEnrollMode({ directResidentEnroll: false })).toBe(
      'legacy'
    )
  })

  it('deve cadastrar direto com a flag ligada', () => {
    expect(
      getResidentEnrollMode({ version: 'new', directResidentEnroll: true })
    ).toBe('direct')
  })

  it('deve convidar com a flag desligada', () => {
    expect(
      getResidentEnrollMode({ version: 'new', directResidentEnroll: false })
    ).toBe('invite')
  })

  it('deve seguir o padrão do backend quando a flag não vem', () => {
    expect(getResidentEnrollMode({ version: 'new' })).toBe('direct')
  })
})
