import { drawerFormValues } from '../filters'

const filters = [
  { attribute: 'name', type: 'string', operators: ['like'] },
  { attribute: 'floor', type: 'number', operators: ['eq'] },
  { attribute: 'state', type: 'enum', operators: ['in'] },
  { attribute: 'owner', type: 'enum', operators: ['eq'] },
  { attribute: 'active', type: 'boolean', operators: ['eq'] },
  { attribute: 'createdAt', type: 'date', operators: ['bet'] },
  { attribute: 'search', type: 'string', operators: 'search' as const }
]

describe('drawerFormValues', () => {
  it('deve devolver os campos vazios quando não há filtro aplicado', () => {
    expect(drawerFormValues(filters)).toEqual({
      name: '',
      floor: '',
      state: [],
      owner: '',
      active: false,
      createdAt: { startDate: '', endDate: '' }
    })
  })

  it('não deve criar campo para o filtro de busca', () => {
    expect(drawerFormValues(filters)).not.toHaveProperty('search')
  })

  it('deve preencher texto, número e seleção simples com o valor da URL', () => {
    const values = drawerFormValues(filters, {
      'name[like]': 'alfa',
      'floor[eq]': '3',
      'owner[eq]': 'owner-1'
    })

    expect(values.name).toBe('alfa')
    expect(values.floor).toBe('3')
    expect(values.owner).toBe('owner-1')
  })

  it('deve quebrar a lista do operador `in` de volta em array', () => {
    expect(drawerFormValues(filters, { 'state[in]': 'active,blocked' }).state).toEqual([
      'active',
      'blocked'
    ])
  })

  it('deve ler o booleano da URL, que chega como string', () => {
    expect(drawerFormValues(filters, { 'active[eq]': 'true' }).active).toBe(true)
    expect(drawerFormValues(filters, { 'active[eq]': 'false' }).active).toBe(false)
  })

  it('deve separar o intervalo do operador `bet` em início e fim', () => {
    const { createdAt } = drawerFormValues(filters, {
      'createdAt[bet]': '2026-03-01T00:00:00.000Z,2026-03-05T23:59:59.000Z'
    })

    expect(createdAt.startDate).toBeInstanceOf(Date)
    expect(createdAt.endDate).toBeInstanceOf(Date)
    expect((createdAt.startDate as Date).toISOString()).toBe(
      '2026-03-01T00:00:00.000Z'
    )
  })

  it('deve aceitar período aberto em uma das pontas', () => {
    const soInicio = drawerFormValues(filters, {
      'createdAt[gte]': '2026-03-01T00:00:00.000Z'
    })
    expect(soInicio.createdAt.startDate).toBeInstanceOf(Date)
    expect(soInicio.createdAt.endDate).toBe('')

    const soFim = drawerFormValues(filters, {
      'createdAt[lte]': '2026-03-05T23:59:59.000Z'
    })
    expect(soFim.createdAt.startDate).toBe('')
    expect(soFim.createdAt.endDate).toBeInstanceOf(Date)
  })

  it('deve ignorar paginação, busca e ordenação', () => {
    expect(
      drawerFormValues(filters, {
        offset: 20,
        limit: 20,
        search: 'alfa',
        'order[asc]': 'name'
      })
    ).toEqual(drawerFormValues(filters))
  })

  it('deve ignorar cláusula de atributo que a tela não filtra', () => {
    expect(drawerFormValues(filters, { 'unknown[eq]': 'x' })).toEqual(
      drawerFormValues(filters)
    )
  })
})
