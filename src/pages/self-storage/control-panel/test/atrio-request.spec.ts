import { act, renderHook } from '@testing-library/react'
import { atrioRequestResult, useServicesAtrioRequest } from '../services'
import type { IAtrioRequest } from '../types'

const mockGetAtrioRequest = jest.fn()

jest.mock('@/services/self-storage', () => ({
  useGetAtrioRequestService: () => ({ mutate: mockGetAtrioRequest })
}))

const request = (
  state: IAtrioRequest['state'],
  extra: Partial<IAtrioRequest> = {}
): IAtrioRequest => ({
  id: 'req-1',
  serialNumber: 'SS1',
  action: 'shell',
  args: {},
  state,
  result: null,
  requestedAt: '2026-10-22T12:00:00.000Z',
  ...extra
})

beforeEach(() => {
  jest.useFakeTimers()
  mockGetAtrioRequest.mockReset()
})

afterEach(() => jest.useRealTimers())

describe('pedido assíncrono do Atrio', () => {
  it('acompanha o pedido até Done e devolve o result', async () => {
    mockGetAtrioRequest
      .mockResolvedValueOnce(request('Running'))
      .mockResolvedValueOnce(request('Done', { result: { exitCode: 0 } }))

    const { result } = renderHook(() => useServicesAtrioRequest())

    let output: unknown
    await act(async () => {
      const pending = result.current.runAtrioRequest(
        Promise.resolve(request('Pending'))
      )
      await jest.advanceTimersByTimeAsync(2000)
      output = await pending
    })

    expect(mockGetAtrioRequest).toHaveBeenCalledTimes(2)
    expect(mockGetAtrioRequest).toHaveBeenCalledWith('req-1')
    expect(output).toEqual({ exitCode: 0 })
  })

  it('não consulta de novo um pedido que já voltou concluído', async () => {
    const { result } = renderHook(() => useServicesAtrioRequest())

    await expect(
      result.current.runAtrioRequest(
        Promise.resolve(request('Done', { result: 'ok' }))
      )
    ).resolves.toBe('ok')
    expect(mockGetAtrioRequest).not.toHaveBeenCalled()
  })

  it('desiste depois da espera e avisa que o resultado chega pelo sininho', async () => {
    mockGetAtrioRequest.mockResolvedValue(request('Pending'))

    const { result } = renderHook(() => useServicesAtrioRequest())

    let error: unknown
    await act(async () => {
      const pending = result.current
        .runAtrioRequest(Promise.resolve(request('Pending')))
        .catch((reason) => (error = reason))
      await jest.advanceTimersByTimeAsync(61000)
      await pending
    })

    expect((error as Error).message).toMatch(/sininho/)
  })

  it('pedido Failed vira erro com a mensagem do equipamento', () => {
    expect(() =>
      atrioRequestResult(request('Failed', { errorMessage: 'sem rede' }))
    ).toThrow('sem rede')
  })
})
