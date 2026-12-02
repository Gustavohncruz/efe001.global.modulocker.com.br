import { renderHook } from '@testing-library/react'
import { useGetCondominiums } from '@/services/condominiums'
import {
  useServicesCondoList,
  useServicesCondoOptions,
  useServicesCondoSelectOptions
} from '../condo-options'
import type { ResidentEnrollMode } from '../condo-platform'

jest.mock('@/services/condominiums', () => ({
  useGetCondominiums: jest.fn()
}))

const condos = [
  { id: 'c1', name: 'Alfa', description: 'Desc Alfa', version: 'new' },
  { id: 'c2', name: '', description: 'Beta', version: 'legacy' },
  { id: 'c3', name: 'Gama', description: 'Desc Gama' }
]

const DIRECT: ResidentEnrollMode[] = ['direct']
const NEW_PLATFORM: ResidentEnrollMode[] = ['direct', 'invite']

const ALL_CONDOS_PARAMS = { limit: 9999, offset: 0, 'order[asc]': 'name' }

beforeEach(() => {
  jest.clearAllMocks()
  ;(useGetCondominiums as jest.Mock).mockReturnValue({
    data: { data: condos },
    isLoading: false,
    isValidating: false,
    mutate: jest.fn()
  })
})

describe('useServicesCondoList', () => {
  it('deve buscar sempre com os mesmos parâmetros para compartilhar o cache', () => {
    renderHook(() => useServicesCondoList({ enabled: false }))

    expect(useGetCondominiums).toHaveBeenCalledWith(ALL_CONDOS_PARAMS, {
      enabled: false
    })
  })
})

describe('useServicesCondoSelectOptions', () => {
  it('deve listar todos os condomínios, com a descrição na falta do nome', () => {
    const { result } = renderHook(() => useServicesCondoSelectOptions())

    expect(result.current.condoOptions).toEqual([
      { value: 'c1', label: 'Alfa' },
      { value: 'c2', label: 'Beta' },
      { value: 'c3', label: 'Gama' }
    ])
  })

  it('deve filtrar pela plataforma nova', () => {
    const { result } = renderHook(() => useServicesCondoSelectOptions('new'))

    expect(result.current.condoOptions).toEqual([
      { value: 'c1', label: 'Alfa' }
    ])
  })

  it('deve tratar o condomínio sem version como legado', () => {
    const { result } = renderHook(() => useServicesCondoSelectOptions('legacy'))

    expect(result.current.condoOptions.map(({ value }) => value)).toEqual([
      'c2',
      'c3'
    ])
  })
})

describe('filtro por modo de cadastro', () => {
  beforeEach(() => {
    ;(useGetCondominiums as jest.Mock).mockReturnValue({
      data: {
        data: [
          ...condos,
          {
            id: 'c4',
            name: 'Delta',
            description: 'Desc Delta',
            version: 'new',
            directResidentEnroll: false
          }
        ]
      },
      isLoading: false,
      isValidating: false,
      mutate: jest.fn()
    })
  })

  it('deve listar só os condomínios que cadastram direto', () => {
    const { result } = renderHook(() =>
      useServicesCondoSelectOptions(undefined, undefined, DIRECT)
    )

    expect(result.current.condoOptions).toEqual([
      { value: 'c1', label: 'Alfa' }
    ])
  })

  it('deve deixar o legado de fora quando pede a plataforma nova', () => {
    const { result } = renderHook(() =>
      useServicesCondoOptions(undefined, NEW_PLATFORM)
    )

    expect(result.current.condoOptions.map((option) => option.value)).toEqual([
      'c1',
      'c4'
    ])
  })
})
