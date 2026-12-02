/* eslint-disable @typescript-eslint/no-explicit-any */

import { renderHook } from '@testing-library/react'
import toast from 'react-hot-toast'
import { handleError, useMutate } from '@/hooks/useHttpRequest'
import { useGenerateOcrReportService } from './ocr-analysis'

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { error: jest.fn() }
}))

jest.mock('@/hooks/useHttpRequest', () => ({
  useGet: jest.fn(),
  useMutate: jest.fn(),
  handleError: jest.fn()
}))

const mockUseMutate = useMutate as jest.Mock
const mockRequest = jest.fn()

/**
 * Blob com `text()`: o Blob do jsdom não implementa o método.
 */
const blobOf = (body: string) => {
  const blob = new Blob([body])
  ;(blob as any).text = () => Promise.resolve(body)
  return blob
}

const setup = () => {
  mockUseMutate.mockReturnValue({ mutate: mockRequest, isLoading: false })
  const { result } = renderHook(() => useGenerateOcrReportService())
  const { onError } = mockUseMutate.mock.calls[0][3]
  return { generate: result.current.mutate, onError }
}

beforeAll(() => {
  URL.createObjectURL = jest.fn(() => 'blob:relatorio')
  URL.revokeObjectURL = jest.fn()
})

beforeEach(() => jest.clearAllMocks())

describe('useGenerateOcrReportService', () => {
  it('posta serial e período e baixa o PDF com o serial no nome', async () => {
    mockRequest.mockResolvedValue(new ArrayBuffer(4))
    const click = jest
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined)
    const { generate } = setup()

    const payload = {
      serialNumber: 'ML-0001',
      from: '2026-09-01T03:00:00.000Z',
      to: '2026-10-01T02:59:59.999Z'
    }
    await generate(payload)

    expect(mockUseMutate).toHaveBeenCalledWith(
      '/admin/device-ocr-capture/report',
      'POST',
      undefined,
      expect.any(Object)
    )
    expect(mockRequest).toHaveBeenCalledWith({
      responseType: 'blob',
      url: '/admin/device-ocr-capture/report',
      data: payload
    })
    const link = click.mock.contexts[0] as HTMLAnchorElement
    expect(link.download).toBe('analise-ocr-ML-0001.pdf')
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:relatorio')
  })

  it.each([400, 404])(
    '%i: mostra a mensagem do backend que veio dentro do blob',
    async (status) => {
      const { onError } = setup()

      onError({
        response: {
          status,
          data: blobOf(
            JSON.stringify({ message: 'Nenhuma captura de OCR no período' })
          )
        }
      })

      await new Promise((resolve) => setTimeout(resolve))
      expect(toast.error).toHaveBeenCalledWith(
        'Nenhuma captura de OCR no período'
      )
      expect(handleError).not.toHaveBeenCalled()
    }
  )

  it('blob que não é JSON cai na mensagem genérica', async () => {
    const { onError } = setup()

    onError({ response: { status: 400, data: blobOf('<html>') } })

    await new Promise((resolve) => setTimeout(resolve))
    expect(toast.error).toHaveBeenCalledWith(expect.any(String))
    expect(toast.error).not.toHaveBeenCalledWith('<html>')
  })

  it('demais erros (401, 403, 5xx) seguem o tratamento padrão', () => {
    const { onError } = setup()
    const error = {
      response: { status: 401, data: blobOf('{}') },
      config: { url: '/admin/device-ocr-capture/report' }
    }

    onError(error)

    expect(handleError).toHaveBeenCalledWith(error, error.config)
    expect(toast.error).not.toHaveBeenCalled()
  })
})
