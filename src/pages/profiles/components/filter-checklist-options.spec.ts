import { filterChecklistOptions } from './filter-checklist-options'

const options = [
  { value: '1', label: 'GET$resources/search' },
  { value: '2', label: 'profile/resources', description: 'Perfis#Páginas' },
  { value: '3', label: 'MANAGE_MODULOCKER' }
]

describe('filterChecklistOptions', () => {
  it('devolve tudo sem pesquisa', () => {
    expect(filterChecklistOptions(options, '  ')).toHaveLength(3)
  })

  it('casa rótulo ou descrição sem acento nem caixa', () => {
    expect(filterChecklistOptions(options, 'paginas').map((o) => o.value)).toEqual(['2'])
    expect(filterChecklistOptions(options, 'manage').map((o) => o.value)).toEqual(['3'])
    expect(filterChecklistOptions(options, 'resources').map((o) => o.value)).toEqual(['1', '2'])
  })
})
