import { simpleName } from '..'

describe('simpleName', () => {
  it('deve devolver o primeiro e o último nome', () => {
    expect(simpleName('Marco Antônio Ramalho')).toBe('Marco Ramalho')
    expect(simpleName('Maria da Silva Santos')).toBe('Maria Santos')
  })

  it('deve devolver o nome único intacto', () => {
    expect(simpleName('Marco')).toBe('Marco')
  })

  it('deve ignorar espaços extras', () => {
    expect(simpleName('  Marco   Ramalho  ')).toBe('Marco Ramalho')
    expect(simpleName('Marco Ramalho ')).toBe('Marco Ramalho')
    expect(simpleName('  Marco')).toBe('Marco')
  })

  it('deve devolver vazio quando não há nome', () => {
    expect(simpleName('')).toBe('')
    expect(simpleName('   ')).toBe('')
    expect(simpleName(undefined)).toBe('')
    expect(simpleName(null)).toBe('')
  })
})
