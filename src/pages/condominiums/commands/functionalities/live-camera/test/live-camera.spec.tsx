import { act, render, screen, waitFor } from '@testing-library/react'
import toast from 'react-hot-toast'
import { appThemeWrapper } from '@/theme'
import { LiveCamera } from '..'

const readCameras = jest.fn()
const start = jest.fn()
const stop = jest.fn()

jest.mock('@/services/condominiums', () => ({
  usePostVideoCamerasRead: () => ({ mutate: readCameras, isLoading: false }),
  useWatchControl: () => ({ start, stop, isLoading: false })
}))

jest.mock('hls.js', () => {
  const Hls = jest.fn().mockImplementation(() => ({
    on: jest.fn(),
    loadSource: jest.fn(),
    attachMedia: jest.fn(),
    destroy: jest.fn()
  }))
  ;(Hls as unknown as { isSupported: () => boolean }).isSupported = () => true
  ;(Hls as unknown as { Events: object }).Events = {
    ERROR: 'error',
    MANIFEST_PARSED: 'manifest'
  }
  return { __esModule: true, default: Hls }
})

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { error: jest.fn(), success: jest.fn() }
}))

const SERIAL = 'A1B2C3D4'

const watchView = {
  sessionId: 's1',
  playbackUrl: 'https://watch-dev.example/A1B2C3D4-2/index.m3u8',
  user: 'watch',
  readToken: 'tok',
  durationS: 120,
  expiresAt: Date.now() + 120_000
}

const renderLive = () => render(appThemeWrapper(<LiveCamera serialNumber={SERIAL} />))

const toggle = () => screen.getByRole('switch')

describe('LiveCamera', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    readCameras.mockResolvedValue({
      response: {
        cameras: [
          { position: 2, name: 'Portaria', host: '192.168.0.10', enabled: true }
        ]
      }
    })
    stop.mockResolvedValue({ code: 'Ok' })
  })

  it('lista as câmeras do aparelho e liga a selecionada com o prazo padrão', async () => {
    start.mockResolvedValue({ code: 'Ok', watch: watchView })
    renderLive()

    await waitFor(() => expect(readCameras).toHaveBeenCalledWith({ serialNumber: SERIAL }))
    await waitFor(() => expect(toggle()).not.toBeDisabled())

    await act(async () => toggle().click())

    expect(start).toHaveBeenCalledWith(SERIAL, 2, 120)
    expect(await screen.findByText('Transmissão ligada')).toBeInTheDocument()
  })

  it('recusa do aparelho mostra o motivo e continua desligado', async () => {
    start.mockResolvedValue({
      code: 'BadRequest',
      error: { message: 'camera 2 nao esta aberta pelo gravador' }
    })
    renderLive()
    await waitFor(() => expect(toggle()).not.toBeDisabled())

    await act(async () => toggle().click())

    expect(toast.error).toHaveBeenCalledWith('camera 2 nao esta aberta pelo gravador')
    expect(screen.getByText('Transmissão desligada')).toBeInTheDocument()
  })

  it('desligar no switch chama o stop da câmera ligada', async () => {
    start.mockResolvedValue({ code: 'Ok', watch: watchView })
    renderLive()
    await waitFor(() => expect(toggle()).not.toBeDisabled())

    await act(async () => toggle().click())
    await screen.findByText('Transmissão ligada')
    await act(async () => toggle().click())

    expect(stop).toHaveBeenCalledWith(SERIAL, 2)
    expect(screen.getByText('Transmissão desligada')).toBeInTheDocument()
  })

  it('fechar a tela com a transmissão ligada desliga no aparelho', async () => {
    start.mockResolvedValue({ code: 'Ok', watch: watchView })
    const { unmount } = renderLive()
    await waitFor(() => expect(toggle()).not.toBeDisabled())

    await act(async () => toggle().click())
    await screen.findByText('Transmissão ligada')

    unmount()

    expect(stop).toHaveBeenCalledWith(SERIAL, 2)
  })

  it('fechar a tela desligada não chama o stop', async () => {
    const { unmount } = renderLive()
    await waitFor(() => expect(readCameras).toHaveBeenCalled())

    unmount()

    expect(stop).not.toHaveBeenCalled()
  })
})
