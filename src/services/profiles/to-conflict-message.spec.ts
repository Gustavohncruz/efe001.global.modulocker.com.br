import { toConflictMessage } from './to-conflict-message'

jest.mock('@/hooks/useHttpRequest', () => ({ handleError: jest.fn() }))

const error = (data: unknown) => ({ response: { status: 409, data } })

describe('toConflictMessage', () => {
  it('lista quem aponta', () => {
    expect(
      toConflictMessage(
        error({
          message: 'Resource em uso',
          references: [
            { kind: 'profile', name: 'Devops' },
            { kind: 'resource', name: 'ManageCondos' }
          ]
        })
      )
    ).toBe('Resource em uso: perfil Devops; resource ManageCondos')
  })

  it('lista os conflitos de uiSettings', () => {
    expect(
      toConflictMessage(
        error({
          message: 'Conflito de uiSettings',
          conflicts: [{ profile: 'Suporte', group: 'deliveryList', resources: ['A', 'B'] }]
        })
      )
    ).toBe('Conflito de uiSettings: Suporte: grupo deliveryList em A e B')
  })

  it('cai na mensagem do backend sem detalhes', () => {
    expect(toConflictMessage(error({ message: 'Erro' }))).toBe('Erro')
    expect(toConflictMessage({})).toBe('Não foi possível concluir a operação')
  })
})
