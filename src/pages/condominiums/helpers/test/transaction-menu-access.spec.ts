import { getTransactionMenuAccess, hasTransactionMenu } from '../transaction-menu-access'

const ALL_ACTIONS = [
  'cancel',
  'collect',
  'renew',
  'append',
  'handledelivery',
  'pickupextended'
]

describe('getTransactionMenuAccess', () => {
  it('libera tudo, com Detalhes, para backoffice', () => {
    expect(getTransactionMenuAccess('backoffice', '', false)).toEqual({
      actions: ALL_ACTIONS,
      showDetails: true
    })
  })

  it('não libera nada para condomanager comum', () => {
    const access = getTransactionMenuAccess('condomanager', 'Operador', false)

    expect(access).toEqual({ actions: [], showDetails: false })
    expect(hasTransactionMenu(access)).toBe(false)
  })

  it('libera as ações, sem Detalhes, para o Agente Gestor', () => {
    expect(
      getTransactionMenuAccess('condomanager', ' agente GESTOR ', false)
    ).toEqual({ actions: ALL_ACTIONS, showDetails: false })
  })

  it('libera as ações e Detalhes para o masterAdmin, com qualquer perfil', () => {
    expect(getTransactionMenuAccess('condomanager', '', true)).toEqual({
      actions: ALL_ACTIONS,
      showDetails: true
    })
    expect(
      getTransactionMenuAccess('condomanager', 'Agente Gestor', true)
    ).toEqual({ actions: ALL_ACTIONS, showDetails: true })
  })

  it('não libera nada para outros tipos de conta', () => {
    expect(getTransactionMenuAccess('gvowner', 'Agente Gestor', true)).toEqual({
      actions: [],
      showDetails: false
    })
  })
})
