import { act, render, screen, waitFor } from '@testing-library/react'
import toast from 'react-hot-toast'
import { appThemeWrapper } from '@/theme'
import { ResetMonitorTest } from '..'

const start = jest.fn()

jest.mock('@/services/condominiums', () => ({
  useResetMonitorTest: () => ({ start, isLoading: false })
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { error: jest.fn(), success: jest.fn() }
}))

const SERIAL = 'A1B2C3D4'

const renderModal = (onClose = jest.fn()) => {
  render(
    appThemeWrapper(
      <ResetMonitorTest open onClose={onClose} serialNumber={SERIAL} />
    )
  )
  return onClose
}

const confirm = async () => {
  await act(async () =>
    screen.getByRole('button', { name: 'Iniciar teste' }).click()
  )
}

describe('ResetMonitorTest', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('mostra o prazo e só dispara o teste na confirmação', async () => {
    start.mockResolvedValue({ code: 'Ok' })
    const onClose = renderModal()

    expect(screen.getByText(/20 minutos/)).toBeInTheDocument()
    expect(start).not.toHaveBeenCalled()

    await confirm()

    expect(start).toHaveBeenCalledWith(SERIAL)
    await waitFor(() => expect(toast.success).toHaveBeenCalled())
    expect(onClose).toHaveBeenCalled()
  })

  it('falha na chamada mostra erro e fecha', async () => {
    start.mockRejectedValue(new Error('BadRequest'))
    const onClose = renderModal()

    await confirm()

    await waitFor(() => expect(toast.error).toHaveBeenCalled())
    expect(onClose).toHaveBeenCalled()
  })
})
