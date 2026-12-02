/* eslint-disable @typescript-eslint/no-explicit-any */

import { act, fireEvent, render, screen } from '@testing-library/react'
import toast from 'react-hot-toast'
import { SerialNumberActions } from '../components/serial-number-actions'

const mockNavigate = jest.fn()

jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
}))

jest.mock('@/hooks/useOriginPath', () => ({
  useCurrentPathWithFilters: () => '/condominiums?x=1',
}))

jest.mock('@/components/common', () => ({
  OVERLAY_LAYERS: { popover: 1300 },
  IconButton: ({ children, ...rest }: any) => (
    <button {...rest}>{children}</button>
  ),
}))

jest.mock('@/theme', () => ({
  useTheme: () => ({
    theme: {
      text: { primary: '#111' },
      background: { secondary: '#fff' },
      border: { secondary: '#ccc' },
    },
  }),
}))

beforeEach(() => {
  jest.clearAllMocks()
  jest.useFakeTimers()
})

afterEach(() => jest.useRealTimers())

const hoverSerial = () => {
  render(<SerialNumberActions serialNumber="SN1" />)
  fireEvent.mouseEnter(screen.getByText('SN1'))
}

describe('SerialNumberActions', () => {
  it('deve exibir só o número de série sem hover', () => {
    render(<SerialNumberActions serialNumber="SN1" />)
    expect(screen.getByText('SN1')).toBeInTheDocument()
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it('deve abrir o tooltip com as duas ações ao passar o mouse', () => {
    hoverSerial()
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
    expect(screen.getByTitle('Painel de Controle')).toBeInTheDocument()
    expect(screen.getByTitle('Comandos')).toBeInTheDocument()
  })

  it('deve manter o tooltip aberto ao mover o mouse do serial para ele', () => {
    hoverSerial()
    fireEvent.mouseLeave(screen.getByText('SN1'))
    fireEvent.mouseEnter(screen.getByRole('tooltip'))
    act(() => jest.advanceTimersByTime(500))
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
  })

  it('deve navegar para o painel de controle do serial', () => {
    hoverSerial()
    fireEvent.click(screen.getByTitle('Painel de Controle'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/controlpanel/SN1',
      { state: { from: '/condominiums?x=1' } }
    )
  })

  it('deve navegar para os comandos do serial', () => {
    hoverSerial()
    fireEvent.click(screen.getByTitle('Comandos'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/commands/SN1',
      undefined
    )
  })

  it('deve navegar para o painel de controle legado quando o condomínio é legado', () => {
    render(<SerialNumberActions serialNumber="SN1" legacy />)
    fireEvent.mouseEnter(screen.getByText('SN1'))
    fireEvent.click(screen.getByTitle('Painel de Controle'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/legacy/modulocker/controlpanel/SN1',
      { state: { from: '/condominiums?x=1' } }
    )
  })

  it('deve navegar para a central de comando legada quando o condomínio é legado', () => {
    render(<SerialNumberActions serialNumber="SN1" legacy />)
    fireEvent.mouseEnter(screen.getByText('SN1'))
    fireEvent.click(screen.getByTitle('Central de Comando'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/legacy/commandcenter/SN1',
      undefined
    )
  })

  it('deve navegar para a listagem de modulockers filtrada pelo serial', () => {
    hoverSerial()
    fireEvent.click(screen.getByTitle('Modulockers'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/modulockers?serialNumber%5Blike%5D=SN1',
      { state: { from: '/condominiums?x=1' } }
    )
  })

  it('deve navegar para a listagem de modulockers legada quando o condomínio é legado', () => {
    render(<SerialNumberActions serialNumber="SN1" legacy />)
    fireEvent.mouseEnter(screen.getByText('SN1'))
    fireEvent.click(screen.getByTitle('Modulockers'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/legacy/modulocker?serialNumber%5Blike%5D=SN1',
      { state: { from: '/condominiums?x=1' } }
    )
  })

  it('deve copiar o serial para a área de transferência', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined)
    Object.assign(navigator, { clipboard: { writeText } })
    hoverSerial()
    fireEvent.click(screen.getByTitle('Copiar serial'))
    expect(writeText).toHaveBeenCalledWith('SN1')
    await act(async () => {})
    expect(toast.success).toHaveBeenCalledWith('Serial copiado!')
  })
})
