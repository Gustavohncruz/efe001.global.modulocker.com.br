import { renderHook } from '@testing-library/react'
import {
  useGetModulockersByCondoService,
  useGetUnitDistribution,
  usePutUnitDistribution,
  useSearchCondoModulockers
} from '@/services/condominiums'
import { useServicesUnitTree } from '../../../helpers/unit-tree'
import {
  useServicesSaveUnitDistribution,
  useServicesUnitDistribution
} from '../services'

jest.mock('@/services/condominiums', () => ({
  useGetModulockersByCondoService: jest.fn(),
  useGetUnitDistribution: jest.fn(),
  usePutUnitDistribution: jest.fn(),
  useSearchCondoModulockers: jest.fn()
}))

jest.mock('../../../helpers/unit-tree', () => ({
  useServicesUnitTree: jest.fn()
}))

const searchDevices = jest.fn()

const distribution = [
  { serialNumber: 'ML-1', kindValueIds: ['kv-1'] },
  { serialNumber: 'ML-2', kindValueIds: [] }
]

beforeEach(() => {
  jest.clearAllMocks()
  ;(useServicesUnitTree as jest.Mock).mockReturnValue({
    condoName: 'Residencial Alfa',
    tree: { total: 0 },
    loadingUnitTree: false
  })
  ;(useGetUnitDistribution as jest.Mock).mockReturnValue({
    data: distribution,
    isLoading: false,
    mutate: jest.fn()
  })
  ;(useGetModulockersByCondoService as jest.Mock).mockReturnValue({
    data: [
      { serialNumber: 'ML-1', description: 'Portaria', state: 'active' },
      { serialNumber: 'ML-2', state: 'active' }
    ]
  })
  ;(useSearchCondoModulockers as jest.Mock).mockReturnValue({
    data: { data: [{ serialNumber: 'ML-2', modules: [] }] },
    mutate: searchDevices
  })
})

describe('useServicesUnitDistribution', () => {
  it('deve buscar os equipamentos dos modulockers da distribuição', () => {
    renderHook(() => useServicesUnitDistribution('condo-1'))

    expect(useSearchCondoModulockers).toHaveBeenCalledWith({
      'serialNumber[in]': 'ML-1,ML-2',
      limit: 2,
      offset: 0
    })
    expect(searchDevices).toHaveBeenCalledTimes(1)
  })

  it('não deve buscar equipamentos sem modulocker na distribuição', () => {
    ;(useGetUnitDistribution as jest.Mock).mockReturnValue({
      data: [],
      isLoading: false,
      mutate: jest.fn()
    })

    renderHook(() => useServicesUnitDistribution('condo-1'))

    expect(searchDevices).not.toHaveBeenCalled()
  })

  it('deve montar os modulockers do quadro com a descrição do condomínio', () => {
    const { result } = renderHook(() => useServicesUnitDistribution('condo-1'))

    expect(result.current.serials).toEqual(['ML-1', 'ML-2'])
    expect(
      result.current.lockers.map(({ serialNumber, description }) => ({
        serialNumber,
        description
      }))
    ).toEqual([
      { serialNumber: 'ML-1', description: 'Portaria' },
      { serialNumber: 'ML-2', description: undefined }
    ])
  })

  it('deve exibir só os modulockers com state active no condomínio', () => {
    ;(useGetModulockersByCondoService as jest.Mock).mockReturnValue({
      data: [
        { serialNumber: 'ML-1', description: 'Portaria', state: 'inactive' },
        { serialNumber: 'ML-2', state: 'active' }
      ]
    })

    const { result } = renderHook(() => useServicesUnitDistribution('condo-1'))

    expect(result.current.serials).toEqual(['ML-2'])
    expect(result.current.lockers.map((l) => l.serialNumber)).toEqual(['ML-2'])
  })

  it('deve somar a carga da árvore à carga da distribuição', () => {
    ;(useServicesUnitTree as jest.Mock).mockReturnValue({
      condoName: '',
      tree: { total: 0 },
      loadingUnitTree: true
    })

    const { result } = renderHook(() => useServicesUnitDistribution('condo-1'))

    expect(result.current.loadingDistribution).toBe(true)
  })
})

describe('useServicesSaveUnitDistribution', () => {
  it('deve expor o envio e o estado de gravação', () => {
    const put = jest.fn()
    ;(usePutUnitDistribution as jest.Mock).mockReturnValue({
      mutate: put,
      isLoading: true
    })

    const { result } = renderHook(() => useServicesSaveUnitDistribution())

    expect(result.current).toEqual({
      putDistribution: put,
      savingDistribution: true
    })
  })
})
