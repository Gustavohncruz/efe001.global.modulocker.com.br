/* eslint-disable @typescript-eslint/no-explicit-any */

import { render, screen, waitFor } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { CardSnapshot } from '../card-snapshot'

const mockToBlob = jest.fn()
const mockClipboardWrite = jest.fn(() => Promise.resolve())
const mockToastSuccess = jest.fn()
const mockToastError = jest.fn()

jest.mock('html-to-image', () => ({
  toBlob: (...args: unknown[]) => mockToBlob(...args)
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    success: (...args: unknown[]) => mockToastSuccess(...args),
    error: (...args: unknown[]) => mockToastError(...args)
  }
}))

const renderSnapshot = (active: boolean, onFinish = jest.fn()) => {
  render(
    appThemeWrapper(
      <CardSnapshot
        active={active}
        onFinish={onFinish}
        successMessage="Imagem do card copiada!"
      >
        <div data-testid="card" />
      </CardSnapshot>
    )
  )
  return onFinish
}

beforeEach(() => {
  jest.clearAllMocks()
  ;(globalThis as any).ClipboardItem = class {
    items: Record<string, Blob>
    constructor(items: Record<string, Blob>) {
      this.items = items
    }
  }
  Object.defineProperty(navigator, 'clipboard', {
    value: { write: mockClipboardWrite },
    configurable: true
  })
})

describe('CardSnapshot', () => {
  it('não monta o card enquanto inativo', () => {
    renderSnapshot(false)
    expect(screen.queryByTestId('card')).not.toBeInTheDocument()
    expect(mockToBlob).not.toHaveBeenCalled()
  })

  it('copia a imagem do card e avisa o fim', async () => {
    const blob = new Blob(['png'], { type: 'image/png' })
    mockToBlob.mockResolvedValue(blob)
    const onFinish = renderSnapshot(true)

    expect(screen.getByTestId('card')).toBeInTheDocument()
    await waitFor(() => expect(onFinish).toHaveBeenCalled())
    expect(mockToastSuccess).toHaveBeenCalledWith('Imagem do card copiada!')
    expect((mockClipboardWrite.mock.calls[0] as any)[0][0].items).toEqual({
      'image/png': blob
    })
  })

  it('avisa a falha quando a imagem não é gerada', async () => {
    mockToBlob.mockResolvedValue(null)
    const onFinish = renderSnapshot(true)

    await waitFor(() => expect(onFinish).toHaveBeenCalled())
    expect(mockToastError).toHaveBeenCalled()
    expect(mockClipboardWrite).not.toHaveBeenCalled()
  })
})
