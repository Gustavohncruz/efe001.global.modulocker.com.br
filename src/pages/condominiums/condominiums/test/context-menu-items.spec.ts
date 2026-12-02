import { getCondoMenuMode } from '../components/context-menu-items'

describe('getCondoMenuMode', () => {
  it('deve liberar o menu completo ao backoffice', () => {
    expect(getCondoMenuMode('backoffice', false)).toBe('full')
  })

  it('deve liberar o menu completo ao administrador do condomínio', () => {
    expect(getCondoMenuMode('condomanager', true)).toBe('full')
    expect(getCondoMenuMode('condo', true)).toBe('full')
  })

  it('deve restringir o síndico sem gestão às encomendas', () => {
    expect(getCondoMenuMode('condomanager', false)).toBe('transactions')
  })

  it('deve esconder o menu das demais contas', () => {
    expect(getCondoMenuMode('condo', false)).toBeUndefined()
    expect(getCondoMenuMode(undefined, false)).toBeUndefined()
  })
})
