import type { ReactNode } from 'react'
import { renderHook, waitFor } from '@testing-library/react'
import type { AxiosRequestConfig } from 'axios'
import { SWRConfig } from 'swr'
import { useGet } from '@/hooks/useHttpRequest'
import { clearSession } from '@/store'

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

describe('useGet sem sessão', () => {
  beforeEach(() => {
    request.mockReset()
    request.mockResolvedValue({ status: 200, data: { ok: true } })
    clearSession()
  })

  it('a rota pública sai mesmo sem conta logada', async () => {
    const { result } = renderHook(
      () => useGet({ url: '/resident-enroll/terms-accept/abc' }, undefined, { public: true }),
      { wrapper }
    )

    await waitFor(() => expect(result.current.data).toEqual({ ok: true }))
    expect(request).toHaveBeenCalledTimes(1)
  })

  it('a rota autenticada continua esperando a sessão', async () => {
    renderHook(() => useGet({ url: '/residents/pre-enroll' }), { wrapper })

    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(request).not.toHaveBeenCalled()
  })
})
