import { act, fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { deviceConsoleStore } from '@/store'
import { BoxModal } from '../components/box-modal'
import type { BoxDaLeitura } from '../hooks/use-device-console-data'

jest.mock('@/pages/condominiums/commands/functionalities/open-box', () => ({
  OpenBox: ({ tag }: { tag?: number }) => <div>fluxo de abertura do box {tag}</div>
}))

const restoreDrivers = jest.fn().mockResolvedValue({ accepted: true })

jest.mock('../../services', () => ({
  useServicesParkEvoRestoreDrivers: () => ({
    restoreDrivers,
    restoringDrivers: false
  })
}))

const box = (tag: number, extra: Partial<BoxDaLeitura> = {}): BoxDaLeitura => ({
  tag,
  size: 'P',
  alive: true,
  enrolled: true,
  blocked: false,
  tampered: false,
  doorClosed: true,
  businessState: 'AVAILABLE_TO_DELIVERY',
  numero: tag,
  modulo: 0,
  status: 'livre',
  deliveredAt: null,
  ...extra
})

const BOXES = [
  box(1, { tampered: true, doorClosed: false, status: 'violado' }),
  box(2),
  box(3, { status: 'ocupado', businessState: 'IN_USE', deliveredAt: '2026-10-12T18:20:00Z' })
]

const abrir = (tag: number) => {
  act(() => deviceConsoleStore.getState().openBox(tag))
  render(appThemeWrapper(<BoxModal serialNumber="03DAA8C1040400" boxes={BOXES} />))
}

describe('BoxModal', () => {
  beforeEach(() => {
    restoreDrivers.mockClear()
    act(() => deviceConsoleStore.getState().closeBox())
  })

  it('box violado oferece normalizar e manda só a tag dele', async () => {
    abrir(1)

    fireEvent.click(screen.getByRole('button', { name: 'Normalizar' }))
    await act(async () => {
      fireEvent.click(screen.getAllByRole('button', { name: 'Normalizar' }).at(-1)!)
    })

    expect(restoreDrivers).toHaveBeenCalledWith('03DAA8C1040400', [1])
  })

  it('box vazio oferece abrir pelo fluxo do gestor, já com o box escolhido', () => {
    abrir(2)

    expect(screen.queryByRole('button', { name: 'Normalizar' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Abrir' }))

    expect(screen.getByText('fluxo de abertura do box 2')).toBeInTheDocument()
  })

  it('box com encomenda não oferece abrir', () => {
    abrir(3)

    expect(screen.queryByRole('button', { name: 'Abrir' })).not.toBeInTheDocument()
  })
})
