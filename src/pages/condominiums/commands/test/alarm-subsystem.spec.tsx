/* eslint-disable @typescript-eslint/no-explicit-any */

import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import toast from 'react-hot-toast'
import { appThemeWrapper } from '@/theme'
import { AlarmSubsystem } from '../functionalities/alarm-subsystem'
import { useServicesPowerAlarm } from '../services'
import type { IPowerAlarmParams, IPowerAlarmState } from '../types'

jest.mock('../services', () => ({
  useServicesPowerAlarm: jest.fn()
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    error: jest.fn(),
    success: jest.fn(),
    promise: jest.fn((promise: Promise<any>) => promise)
  }
}))

const SERIAL = 'A1B2C3D4'

const params = (): IPowerAlarmParams => ({
  inputs: [
    { enabled: true, mode: 'pulse', onSeconds: 15, offSeconds: 10, cycles: 1 },
    { enabled: true, mode: 'cycle', onSeconds: 2, offSeconds: 1, cycles: 3 }
  ],
  scanIntervalSeconds: 30
})

const state = (patch: Partial<IPowerAlarmState> = {}): IPowerAlarmState => ({
  present: true,
  readAt: 1790000000000,
  sirenConnected: true,
  sirenRunning: false,
  window: { kind: 'none', until: 0 },
  inputs: [
    { input: 1, violated: true, enabled: true, mode: 'pulse', onMs: 15000, offMs: 10000, cycles: 1 },
    { input: 2, violated: false, enabled: true, mode: 'cycle', onMs: 2000, offMs: 1000, cycles: 3 }
  ],
  stale: false,
  ...patch
})

const mockServices = (overrides: Record<string, any> = {}) => {
  const services = {
    readPowerAlarm: jest.fn().mockResolvedValue({ code: 'Ok', response: { alarm: state() } }),
    sendPowerAlarmCommand: jest.fn().mockResolvedValue({
      code: 'Ok',
      response: { alarm: state({ window: { kind: 'siren-inhibited', until: 1790000600000 }, applied: true }) }
    }),
    alarmParams: params(),
    saveAlarmParams: jest.fn().mockResolvedValue(1),
    refreshAlarmParams: jest.fn(),
    readingAlarm: false,
    sendingAlarmCommand: false,
    loadingAlarmParams: false,
    refreshingAlarmParams: false,
    savingAlarmParams: false,
    ...overrides
  }
  ;(useServicesPowerAlarm as jest.Mock).mockReturnValue(services)
  return services
}

const renderPanel = () => render(appThemeWrapper(<AlarmSubsystem serialNumber={SERIAL} />))

describe('AlarmSubsystem', () => {
  beforeEach(() => jest.clearAllMocks())

  it('não lê a fonte sozinho: espera o "Ler estado atual"', () => {
    const services = mockServices()
    renderPanel()

    expect(services.readPowerAlarm).not.toHaveBeenCalled()
    expect(screen.getByText(/Nenhuma leitura ainda/)).toBeInTheDocument()
  })

  it('a leitura mostra a situação, a sirene e cada entrada', async () => {
    const services = mockServices()
    renderPanel()

    fireEvent.click(screen.getByText('Ler estado atual'))

    await waitFor(() => expect(screen.getByText('Armado')).toBeInTheDocument())
    expect(services.readPowerAlarm).toHaveBeenCalledWith({ serialNumber: SERIAL })
    expect(screen.getByText('Conectada')).toBeInTheDocument()
    expect(screen.getByText('Em violação')).toBeInTheDocument()
    expect(screen.getByText('Normal')).toBeInTheDocument()
    expect(screen.getByText(/Toque único de 15 s/)).toBeInTheDocument()
    expect(screen.getByText(/3 toque\(s\) de 2 s, pausa de 1 s/)).toBeInTheDocument()
  })

  it('aparelho sem resposta avisa e não inventa estado', async () => {
    mockServices({ readPowerAlarm: jest.fn().mockResolvedValue({ code: 'GatewayTimeout' }) })
    renderPanel()

    fireEvent.click(screen.getByText('Ler estado atual'))

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('O aparelho não respondeu'))
    expect(screen.getByText(/Nenhuma leitura ainda/)).toBeInTheDocument()
  })

  it('leitura velha avisa que a fonte não respondeu agora', async () => {
    mockServices({
      readPowerAlarm: jest.fn().mockResolvedValue({ code: 'Ok', response: { alarm: state({ stale: true }) } })
    })
    renderPanel()

    fireEvent.click(screen.getByText('Ler estado atual'))

    await waitFor(() => expect(screen.getByText(/A fonte não respondeu agora/)).toBeInTheDocument())
  })

  it('hardware legado diz que o subsistema não existe', async () => {
    mockServices({
      readPowerAlarm: jest.fn().mockResolvedValue({ code: 'Ok', response: { alarm: { present: false } } })
    })
    renderPanel()

    fireEvent.click(screen.getByText('Ler estado atual'))

    await waitFor(() => expect(screen.getByText(/só existe na controladora Sentinel/)).toBeInTheDocument())
  })

  it('inibir a sirene pede confirmação e envia os minutos', async () => {
    const services = mockServices()
    renderPanel()

    fireEvent.click(screen.getByText('Inibir sirene'))
    expect(services.sendPowerAlarmCommand).not.toHaveBeenCalled()

    await screen.findByText(/Inibir a sirene por 30 minuto/)
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }))

    await waitFor(() =>
      expect(services.sendPowerAlarmCommand).toHaveBeenCalledWith({
        serialNumber: SERIAL,
        action: 'inhibit-siren',
        minutes: 30
      })
    )
    await waitFor(() => expect(screen.getByText(/Sirene inibida até/)).toBeInTheDocument())
  })

  it('rearmar não leva minutos', async () => {
    const services = mockServices()
    renderPanel()

    fireEvent.click(screen.getByText('Rearmar'))
    await screen.findByText('Rearmar o alarme agora?')
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }))

    await waitFor(() =>
      expect(services.sendPowerAlarmCommand).toHaveBeenCalledWith({
        serialNumber: SERIAL,
        action: 'rearm',
        minutes: undefined
      })
    )
  })

  it('período fora da faixa trava desligar e inibir, mas não o rearme', () => {
    mockServices()
    renderPanel()

    fireEvent.change(screen.getByTestId('alarm-minutes'), { target: { value: '0' } })

    expect(screen.getByText('Desligar alarme').closest('button')).toBeDisabled()
    expect(screen.getByText('Inibir sirene').closest('button')).toBeDisabled()
    expect(screen.getByText('Rearmar').closest('button')).not.toBeDisabled()
  })

  it('os campos do toque acompanham o modo de cada entrada', () => {
    mockServices()
    renderPanel()

    expect(screen.getAllByText('Duração do toque (s)')).toHaveLength(2)
    expect(screen.getAllByText('Pausa entre toques (s)')).toHaveLength(1)
    expect(screen.getAllByText('Número de toques')).toHaveLength(1)
  })

  it('sem as chaves no servidor, avisa em vez de mostrar o formulário', () => {
    mockServices({ alarmParams: null })
    renderPanel()

    expect(screen.getByText(/ainda não estão cadastrados/)).toBeInTheDocument()
    expect(screen.queryByText('Salvar parâmetros')).not.toBeInTheDocument()
  })

  it('salvar envia os parâmetros da tela', async () => {
    const services = mockServices()
    renderPanel()

    fireEvent.click(screen.getByText('Salvar parâmetros'))

    await waitFor(() => expect(services.saveAlarmParams).toHaveBeenCalledWith(params()))
  })
})
