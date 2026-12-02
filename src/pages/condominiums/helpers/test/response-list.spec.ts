import { toList } from '../response-list'

describe('toList', () => {
  it('deve devolver a resposta que já é lista', () => {
    expect(toList([{ id: '1' }])).toEqual([{ id: '1' }])
  })

  it('deve desembrulhar a resposta em data', () => {
    expect(toList({ data: [{ id: '1' }] })).toEqual([{ id: '1' }])
  })

  it('deve devolver lista vazia sem resposta', () => {
    expect(toList(undefined)).toEqual([])
    expect(toList(null)).toEqual([])
    expect(toList({})).toEqual([])
  })
})
