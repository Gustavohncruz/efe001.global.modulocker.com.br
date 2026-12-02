import { act, render, screen, waitFor } from '@testing-library/react'
import toast from 'react-hot-toast'
import { appThemeWrapper } from '@/theme'
import { RemotePanel } from '..'

const startResetMonitorTest = jest.fn()

jest.mock('@/services/condominiums', () => ({
  useArgusClick: () => ({ sendClick: jest.fn() }),
  useArgusControl: () => ({ setEnabled: jest.fn(), isLoading: false }),
  useAutoResetSimulate: () => ({ start: jest.fn(), isLoading: false }),
  useCameraReset: () => ({ reset: jest.fn(), isLoading: false }),
  useGetArgusFrame: () => ({ frameDataUrl: null }),
  useResetMonitorTest: () => ({ start: startResetMonitorTest, isLoading: false })
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { error: jest.fn(), success: jest.fn() }
}))

const SERIAL = 'A1B2C3D4'

const renderPanel = () =>
  render(appThemeWrapper(<RemotePanel serialNumber={SERIAL} />))

const openDialog = async () => {
  await act(async () =>
    screen.getByRole('button', { name: 'Testar monitor de reset' }).click()
  )
}

const confirm = async () => {
  await act(async () =>
    screen.getByRole('button', { name: 'Iniciar teste' }).click()
  )
}

describe('RemotePanel - teste do monitor de reset', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('so dispara o teste depois da confirmacao', async () => {
    startResetMonitorTest.mockResolvedValue({ code: 'Ok' })
    renderPanel()

    await openDialog()

    expect(startResetMonitorTest).not.toHaveBeenCalled()
    expect(screen.getByText(/20 minutos/)).toBeInTheDocument()

    await confirm()

    expect(startResetMonitorTest).toHaveBeenCalledWith(SERIAL)
    await waitFor(() => expect(toast.success).toHaveBeenCalled())
  })

  it('falha na chamada mostra erro', async () => {
    startResetMonitorTest.mockRejectedValue(new Error('BadRequest'))
    renderPanel()

    await openDialog()
    await confirm()

    await waitFor(() => expect(toast.error).toHaveBeenCalled())
  })
})
