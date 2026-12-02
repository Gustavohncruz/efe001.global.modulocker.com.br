import { renderHook } from '@testing-library/react'
import { useGet, useMutate } from '@/hooks/useHttpRequest'
import {
  useDownloadCrashArtifactService,
  useGetCrashCollectionsService,
  useReanalyzeCrashCollectionService,
  useRequestCrashCollectionService
} from './crash-analysis'

jest.mock('@/hooks/useHttpRequest', () => ({
  useGet: jest.fn(),
  useMutate: jest.fn()
}))

const mockUseGet = useGet as jest.Mock
const mockUseMutate = useMutate as jest.Mock
const mockRequest = jest.fn()

beforeAll(() => {
  URL.createObjectURL = jest.fn(() => 'blob:artefato')
  URL.revokeObjectURL = jest.fn()
})

beforeEach(() => {
  jest.clearAllMocks()
  mockUseGet.mockReturnValue({ data: undefined })
  mockUseMutate.mockReturnValue({ mutate: mockRequest, isLoading: false })
  mockRequest.mockResolvedValue({})
})

describe('crash-analysis services', () => {
  it('lista as coletas do serial, mais recente primeiro, só com serial', () => {
    renderHook(() =>
      useGetCrashCollectionsService({ serialNumber: '', offset: 0, limit: 12 })
    )

    expect(mockUseGet).toHaveBeenCalledWith(
      {
        url: '/admin/crash-analysis',
        params: {
          'serialNumber[eq]': '',
          'order[desc]': 'createdAt',
          limit: 12,
          offset: 0
        }
      },
      undefined,
      { enabled: false }
    )
  })

  it('pede a coleta e a reanálise com o corpo que o backend espera', async () => {
    const { result: collect } = renderHook(() =>
      useRequestCrashCollectionService()
    )
    const { result: reanalyze } = renderHook(() =>
      useReanalyzeCrashCollectionService()
    )

    await collect.current.mutate('A1B2C3')
    await reanalyze.current.mutate('col-1')
    await collect.current.mutate('SS0001', 'self-storage')

    expect(mockUseMutate).toHaveBeenCalledWith(
      '/admin/crash-analysis/collect',
      'POST'
    )
    expect(mockRequest).toHaveBeenNthCalledWith(1, {
      data: { serialNumber: 'A1B2C3' }
    })
    expect(mockRequest).toHaveBeenNthCalledWith(2, { data: { id: 'col-1' } })
    expect(mockRequest).toHaveBeenNthCalledWith(3, {
      data: { serialNumber: 'SS0001', app: 'self-storage' }
    })
  })

  it('baixa o artefato como arquivo de texto', async () => {
    const click = jest
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined)
    const { result } = renderHook(() => useDownloadCrashArtifactService())

    await result.current.mutate('a-1', 'tombstone-tombstone_03.txt')

    expect(mockRequest).toHaveBeenCalledWith({
      responseType: 'blob',
      url: '/admin/crash-analysis/artifact',
      data: { id: 'a-1' }
    })
    expect(click).toHaveBeenCalled()
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:artefato')
  })
})
