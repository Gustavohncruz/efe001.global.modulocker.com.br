import { toSearchBody } from './to-search-body'

describe('toSearchBody', () => {
  it('traduz a ordenação para o campo `order` do corpo', () => {
    const body = toSearchBody({ 'order[desc]': 'createdAt' })

    expect(body.order).toEqual({ attribute: 'createdAt', direction: 'desc' })
    expect(body.filters).toBeUndefined()
  })

  it('descarta ordenação com direção inválida em vez de virar filtro', () => {
    const body = toSearchBody({ 'order[undefined]': 'serialNumber' })

    expect(body.order).toBeUndefined()
    expect(body.filters).toBeUndefined()
  })

  it('mantém as cláusulas de filtro comuns', () => {
    const body = toSearchBody({ 'ssid[like]': 'Modulocker' })

    expect(body.filters).toEqual([
      { attribute: 'ssid', operator: 'like', value: 'Modulocker' }
    ])
  })
})
