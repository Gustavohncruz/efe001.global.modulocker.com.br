import type { ReactNode } from 'react'
import { renderHook, waitFor } from '@testing-library/react'
import type { AxiosRequestConfig } from 'axios'
import { SWRConfig } from 'swr'
import { useGet } from '@/hooks/useHttpRequest'

const request = jest.fn()

jest.mock('@/helpers/axios', () => ({
  __esModule: true,
  default: { request: (config: AxiosRequestConfig) => request(config) },
  refreshSession: jest.fn()
}))

const wrapper = ({ children }: { children: ReactNode }) => (
  <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
    {children}
  </SWRConfig>
)

describe('useGet com corpo', () => {
  beforeEach(() => {
    request.mockReset()
    request.mockImplementation((config: AxiosRequestConfig) =>
      Promise.resolve({ status: 200, data: config.data })
    )
  })

  it('refaz a busca quando só o corpo muda', async () => {
    const { result, rerender } = renderHook(
      ({ offset }: { offset: number }) =>
        useGet(
          { url: '/delivery/search', method: 'POST', data: { offset } },
          undefined,
          { public: true }
        ),
      { wrapper, initialProps: { offset: 0 } }
    )

    await waitFor(() => expect(result.current.data).toEqual({ offset: 0 }))

    rerender({ offset: 20 })

    await waitFor(() => expect(result.current.data).toEqual({ offset: 20 }))
    expect(request).toHaveBeenCalledTimes(2)
  })
})
