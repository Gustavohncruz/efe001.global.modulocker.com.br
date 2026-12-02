import { renderHook } from '@testing-library/react'
import { useMutate } from '@/hooks/useHttpRequest'
import { usePostDeliveryInboxEncerrarService } from './park-evo-delivery-inbox'

jest.mock('@/hooks/useHttpRequest', () => ({
  useGet: jest.fn(),
  useMutate: jest.fn()
}))

const mockUseMutate = useMutate as jest.Mock
const mockRequest = jest.fn()

beforeEach(() => jest.clearAllMocks())

describe('usePostDeliveryInboxEncerrarService', () => {
  it('posta os ids no discard e devolve o resultado por item', async () => {
    const resultado = [{ id: 'i1', success: true, message: 'Encerrada' }]
    mockRequest.mockResolvedValue(resultado)
    mockUseMutate.mockReturnValue({ mutate: mockRequest, isLoading: false })

    const { result } = renderHook(() => usePostDeliveryInboxEncerrarService())

    expect(mockUseMutate).toHaveBeenCalledWith(
      '/stats/park/delivery-inbox-exhausted/discard',
      'POST'
    )
    await expect(result.current.mutate(['i1', 'i2'])).resolves.toEqual(
      resultado
    )
    expect(mockRequest).toHaveBeenCalledWith({ data: { ids: ['i1', 'i2'] } })
  })
})
