import {
  formatDocument,
  toApiPhone,
  toLocalPhone,
  toAgentCardView,
  toEligibleAdminOptions,
  toNewAdminDetail,
} from '../transformers'
import type { INewAgentResponse } from '../../types'

const agent = (overrides: Partial<INewAgentResponse> = {}): INewAgentResponse =>
  ({
    id: 'agent-1',
    condoId: 'condo-1',
    agentName: 'Maria Souza',
    profileName: 'Portaria',
    docType: 'CPF',
    document: '12345678909',
    phone: '5511999998888',
    masterAdmin: false,
    disabled: false,
    useManagementApp: true,
    useSupport: false,
    ...overrides,
  }) as INewAgentResponse

describe('formatDocument', () => {
  it('deve formatar o CPF', () => {
    expect(formatDocument('CPF', '12345678909')).toBe('123.456.789-09')
  })

  it('deve formatar o CNPJ', () => {
    expect(formatDocument('CNPJ', '52593802000156')).toBe('52.593.802/0001-56')
  })

  it('deve devolver string vazia sem documento', () => {
    expect(formatDocument('CPF', undefined)).toBe('')
    expect(formatDocument('CPF', '')).toBe('')
  })

  it('deve devolver o CPF cru quando não tem 11 dígitos', () => {
    expect(formatDocument('CPF', '123456')).toBe('123456')
  })

  it('deve ignorar a máscara já presente no CPF', () => {
    expect(formatDocument('CPF', '123.456.789-09')).toBe('123.456.789-09')
  })
})

describe('toEligibleAdminOptions', () => {
  it('deve devolver lista vazia sem agentes', () => {
    expect(toEligibleAdminOptions()).toEqual([])
  })

  it('deve montar o rótulo com nome e telefone formatado', () => {
    const [option] = toEligibleAdminOptions([agent()])
    expect(option).toEqual({
      value: 'agent-1',
      label: 'Maria Souza - (11 99999 8888)',
    })
  })

  it('deve descartar agentes com CNPJ', () => {
    expect(toEligibleAdminOptions([agent({ docType: 'CNPJ' })])).toHaveLength(0)
  })

  it('deve descartar agentes sem nome', () => {
    expect(toEligibleAdminOptions([agent({ agentName: '' })])).toHaveLength(0)
  })

  it('deve descartar o administrador atual', () => {
    expect(toEligibleAdminOptions([agent({ masterAdmin: true })])).toHaveLength(
      0,
    )
  })

  it('deve descartar agentes sem App Gestão', () => {
    expect(
      toEligibleAdminOptions([agent({ useManagementApp: false })]),
    ).toHaveLength(0)
  })

  it('deve descartar agentes bloqueados', () => {
    expect(toEligibleAdminOptions([agent({ disabled: true })])).toHaveLength(0)
  })

  it('deve manter apenas os elegíveis da lista', () => {
    const options = toEligibleAdminOptions([
      agent(),
      agent({ id: 'agent-2', disabled: true }),
      agent({ id: 'agent-3', agentName: 'João' }),
    ])
    expect(options.map((option) => option.value)).toEqual([
      'agent-1',
      'agent-3',
    ])
  })
})

describe('toNewAdminDetail', () => {
  it('deve devolver nulo sem agente selecionado', () => {
    expect(toNewAdminDetail()).toBeNull()
  })

  it('deve montar os detalhes do novo administrador', () => {
    expect(toNewAdminDetail(agent())).toEqual({
      name: 'Maria Souza',
      documentLabel: '123.456.789-09',
      phoneLabel: '11 99999 8888',
      useManagementAppLabel: 'Sim',
      useSupportLabel: 'Não',
    })
  })

  it('deve refletir o acesso ao suporte habilitado', () => {
    expect(toNewAdminDetail(agent({ useSupport: true }))?.useSupportLabel).toBe(
      'Sim',
    )
  })
})

describe('toAgentCardView', () => {
  it('deve usar o nome do agente e o perfil como legenda', () => {
    const view = toAgentCardView(agent())
    expect(view.name).toBe('Maria Souza')
    expect(view.profileLabel).toBe('Portaria')
  })

  it('deve cair para o nome do perfil quando o agente não tem nome', () => {
    const view = toAgentCardView(agent({ agentName: '' }))
    expect(view.name).toBe('Portaria')
    expect(view.profileLabel).toBe('')
  })

  it('deve formatar documento e telefone', () => {
    const view = toAgentCardView(agent())
    expect(view.documentLabel).toBe('123.456.789-09')
    expect(view.phoneLabel).toBe('11 99999 8888')
  })
})

describe('toApiPhone', () => {
  it('deve acrescentar o DDI 55 ao celular de 11 dígitos', () => {
    expect(toApiPhone('(11) 99999-8888')).toBe('5511999998888')
  })

  it('deve acrescentar o DDI 55 ao fixo de 10 dígitos', () => {
    expect(toApiPhone('(11) 3333-4444')).toBe('551133334444')
  })

  it('não deve duplicar o DDI de um número que já veio com 55', () => {
    expect(toApiPhone('5511999998888')).toBe('5511999998888')
    expect(toApiPhone('551133334444')).toBe('551133334444')
  })

  it('deve tratar o DDD 55 como DDD, não como DDI', () => {
    expect(toApiPhone('(55) 99999-8888')).toBe('5555999998888')
  })

  it('deve devolver vazio quando não há telefone', () => {
    expect(toApiPhone('')).toBe('')
    expect(toApiPhone(undefined)).toBe('')
  })
})

describe('toLocalPhone', () => {
  it('deve remover o DDI 55 do número vindo da API', () => {
    expect(toLocalPhone('5511999998888')).toBe('11999998888')
    expect(toLocalPhone('+55 (11) 99999-8888')).toBe('11999998888')
  })

  it('deve manter o número que já está no formato local', () => {
    expect(toLocalPhone('11999998888')).toBe('11999998888')
  })

  it('deve devolver vazio quando não há telefone', () => {
    expect(toLocalPhone(undefined)).toBe('')
  })
})
