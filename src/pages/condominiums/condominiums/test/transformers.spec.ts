import {
  formatCondominiumStatus,
  formatValidityApprox,
  formatValidityHours,
  toCondoCardData,
  toCondoCardList,
  toCondominiumCardView,
  validityToHours,
} from '../transformers'
import type { ICondoSearchItem } from '../../types'

const searchItem = (
  overrides: Partial<ICondoSearchItem> = {},
): ICondoSearchItem => ({
  id: 'condo-1',
  name: 'Condomínio Alfa',
  ...overrides,
})

describe('toCondoCardData', () => {
  it('deve assumir o cadastro como habilitado quando o state não vem', () => {
    expect(toCondoCardData(searchItem()).state).toBe('active')
  })

  it('deve preservar o state quando ele vem no response', () => {
    expect(toCondoCardData(searchItem({ state: 'inactive' })).state).toBe(
      'inactive',
    )
  })

  it('deve assumir não ativado quando activated não vem', () => {
    expect(toCondoCardData(searchItem()).activated).toBe(false)
  })

  it('deve usar agentsCount quando o response traz a contagem', () => {
    expect(toCondoCardData(searchItem({ agentsCount: 7 })).agentsCount).toBe(7)
  })

  it('deve derivar a contagem de agentes da lista quando só ela vem', () => {
    const item = searchItem({
      agents: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] as never,
    })
    expect(toCondoCardData(item).agentsCount).toBe(3)
  })

  it('deve preferir a contagem à lista quando as duas vêm', () => {
    const item = searchItem({ agentsCount: 9, agents: [{ id: 'a' }] as never })
    expect(toCondoCardData(item).agentsCount).toBe(9)
  })

  it('deve zerar a contagem de agentes quando não vem nem lista nem total', () => {
    expect(toCondoCardData(searchItem()).agentsCount).toBe(0)
  })

  it('deve derivar a contagem de modulockers da lista', () => {
    const item = searchItem({
      modulockers: [{ id: 'm1' }, { id: 'm2' }] as never,
    })
    expect(toCondoCardData(item).modulockersCount).toBe(2)
  })

  it('deve manter os demais campos do item de busca', () => {
    const result = toCondoCardData(searchItem({ cnpj: '52593802000156' }))
    expect(result).toMatchObject({ id: 'condo-1', cnpj: '52593802000156' })
  })
})

describe('toCondoCardList', () => {
  it('deve devolver lista vazia quando o response não traz data', () => {
    expect(toCondoCardList()).toEqual([])
  })

  it('deve normalizar todas as linhas recebidas', () => {
    const list = toCondoCardList([searchItem(), searchItem({ id: 'condo-2' })])
    expect(list).toHaveLength(2)
    expect(list.every((item) => item.state === 'active')).toBe(true)
  })
})

describe('validityToHours', () => {
  it('deve converter minutos em horas', () => {
    expect(validityToHours(720)).toBe(12)
  })

  it('deve devolver zero quando não há validade', () => {
    expect(validityToHours(undefined)).toBe(0)
    expect(validityToHours(0)).toBe(0)
  })
})

describe('formatValidityHours', () => {
  it('deve usar o singular para uma hora', () => {
    expect(formatValidityHours(1)).toBe('1 Hora')
  })

  it('deve usar o plural acima de uma hora', () => {
    expect(formatValidityHours(12)).toBe('12 Horas')
  })

  it('deve devolver string vazia sem validade', () => {
    expect(formatValidityHours(0)).toBe('')
  })
})

describe('formatValidityApprox', () => {
  it('deve tratar 12 horas como meio dia', () => {
    expect(formatValidityApprox(12)).toBe('≈ ½ dia')
  })

  it('deve arredondar as horas em dias', () => {
    expect(formatValidityApprox(48)).toBe('≈ 2 dias')
  })

  it('deve usar o singular até 35 horas', () => {
    expect(formatValidityApprox(24)).toBe('≈ 1 dia')
  })

  it('deve avisar quando não há prazo de validade', () => {
    expect(formatValidityApprox(0)).toBe('Sem prazo de validade')
  })
})

describe('formatCondominiumStatus', () => {
  it('deve rotular o condomínio ativo', () => {
    expect(formatCondominiumStatus('active')).toBe('Ativo')
  })

  it('deve rotular o condomínio inativo', () => {
    expect(formatCondominiumStatus('inactive')).toBe('Inativo')
  })
})

describe('toCondominiumCardView', () => {
  const cardData = toCondoCardData(
    searchItem({
      validityMinutes: 720,
      deliveryPsw: '1234',
      agentsCount: 2,
      activated: true,
      activatedAt: '2026-03-10T14:30:00',
    }),
  )

  it('deve montar os rótulos de validade', () => {
    const view = toCondominiumCardView(cardData)
    expect(view.hasCredentialValidity).toBe(true)
    expect(view.validityHoursLabel).toBe('12 Horas')
    expect(view.validityApproxLabel).toBe('≈ ½ dia')
  })

  it('deve rotular a renovação automática ligada', () => {
    const view = toCondominiumCardView(
      toCondoCardData(searchItem({ autoRenewExpiredDeliveries: true })),
    )
    expect(view.autoRenewLabel).toBe('Habilitado')
  })

  it('deve rotular como inativa a renovação automática ausente', () => {
    expect(toCondominiumCardView(cardData).autoRenewLabel).toBe('-')
  })

  it('deve expor a senha de entrega quando existe', () => {
    const view = toCondominiumCardView(cardData)
    expect(view.hasDeliveryPassword).toBe(true)
    expect(view.deliveryPassword).toBe('1234')
  })

  it('deve omitir a senha de entrega quando vem vazia', () => {
    const view = toCondominiumCardView(
      toCondoCardData(searchItem({ deliveryPsw: '' })),
    )
    expect(view.hasDeliveryPassword).toBe(false)
    expect(view.deliveryPassword).toBeUndefined()
  })

  it('deve pluralizar o rótulo de agentes', () => {
    expect(toCondominiumCardView(cardData).agentsLabel).toBe('Agentes')
  })

  it('deve usar o singular com um único agente', () => {
    const view = toCondominiumCardView(
      toCondoCardData(searchItem({ agentsCount: 1 })),
    )
    expect(view.agentsLabel).toBe('Agente')
  })

  it('deve marcar o condomínio sem validade', () => {
    const view = toCondominiumCardView(toCondoCardData(searchItem()))
    expect(view.hasCredentialValidity).toBe(false)
    expect(view.validityApproxLabel).toBe('Sem prazo de validade')
  })
})
