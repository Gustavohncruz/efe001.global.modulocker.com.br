import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within
} from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import type { ReactNode } from 'react'
import EmulatorsModulockerEvo from '..'
import EmulatorsModulockerCondo from '../../modulocker-condo'
import EmulatorsModulockerGuardaVolumes from '../../modulocker-guarda-volumes'
import EmulatorsModulockerSelfStorage from '../../modulocker-self-storage'

interface MenuItem {
  label: string
  fn: () => void
}

const mockList = jest.fn()
const mockStart = jest.fn()
const mockStop = jest.fn()
const mockRemove = jest.fn()
const mockCreate = jest.fn()
const mockAccess = jest.fn()
const mockRefetch = jest.fn()
const mockRfb = jest.fn()

jest.mock('@/components/wrappers-view', () => ({
  ...jest.requireActual('@/components/wrappers-view'),
  ContentWrapper: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  PageContent: ({ children }: { children: ReactNode }) => <div>{children}</div>
}))

jest.mock('@/components/common', () => ({
  ...jest.requireActual('@/components/common'),
  RowOptions: ({ items }: { items: MenuItem[] }) => (
    <div>
      {items.map((item) => (
        <button
          key={item.label}
          data-testid={`option-${item.label}`}
          onClick={(event) => {
            event.stopPropagation()
            item.fn()
          }}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}))

jest.mock('@/services/emulators', () => ({
  useGetEmulatorInstancesService: (kind: string) => mockList(kind),
  useCreateEmulatorInstanceService: () => ({ mutate: mockCreate, isLoading: false }),
  useStartEmulatorInstanceService: (id: string) => ({
    mutate: (config: unknown) => mockStart(id, config),
    isLoading: false
  }),
  useStopEmulatorInstanceService: (id: string) => ({
    mutate: (config: unknown) => mockStop(id, config),
    isLoading: false
  }),
  useRemoveEmulatorInstanceService: (id: string) => ({
    mutate: (config: unknown) => mockRemove(id, config),
    isLoading: false
  }),
  useEmulatorInstanceAccessService: (id: string) => ({
    mutate: (config: unknown) => mockAccess(id, config)
  })
}))

jest.mock('@novnc/novnc', () => ({
  __esModule: true,
  default: function (...args: unknown[]) {
    return mockRfb(...args)
  }
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    promise: jest.fn((promise: Promise<unknown>) => promise),
    error: jest.fn(),
    success: jest.fn()
  }
}))

const instance = (id: string, name: string, runtime: string) => ({
  id,
  name,
  kind: 'mlCondoEvo',
  status: runtime === 'stopped' ? 'stopped' : 'running',
  runtime,
  createdById: 'u1',
  createdByName: 'Operador',
  createdAt: '2026-11-16T12:00:00.000Z'
})

const EMPTY_GRACE_TIMEOUT_MS = 4000

const INSTANCES = [
  instance('id-run', 'bancada', 'running'),
  instance('id-stop', 'parada', 'stopped'),
  instance('id-start', 'subindo', 'starting'),
  instance('id-err', 'quebrada', 'error')
]

const renderList = (data = INSTANCES) => {
  mockList.mockReturnValue({
    data: { data },
    isLoading: false,
    isValidating: false,
    mutate: mockRefetch
  })

  return render(appThemeWrapper(<EmulatorsModulockerEvo />))
}

const rowOf = (name: string) =>
  within(screen.getByText(name).closest('tr') as HTMLElement)

const clickOption = (name: string, label: string) =>
  fireEvent.click(rowOf(name).getByTestId(`option-${label}`))

const optionLabels = (name: string) =>
  ['Abrir', 'Iniciar', 'Parar', 'Excluir'].filter((label) =>
    rowOf(name).queryByTestId(`option-${label}`)
  )

beforeEach(() => {
  jest.clearAllMocks()
  mockStart.mockResolvedValue({})
  mockStop.mockResolvedValue({})
  mockRemove.mockResolvedValue({})
  mockAccess.mockResolvedValue({ ticket: 'abc123', expiresInS: 120 })
  mockRfb.mockImplementation(() => ({
    addEventListener: jest.fn(),
    disconnect: jest.fn(),
    scaleViewport: false
  }))
})

describe('EmulatorsModulockerEvo', () => {
  it('lista nome, estado e quem criou', () => {
    renderList()

    expect(screen.getByText('bancada')).toBeInTheDocument()
    expect(screen.getByText('No ar')).toBeInTheDocument()
    expect(screen.getByText('Parado')).toBeInTheDocument()
    expect(screen.getByText('Subindo')).toBeInTheDocument()
    expect(screen.getByText('Erro')).toBeInTheDocument()
    expect(screen.getAllByText('Operador')).toHaveLength(4)
  })

  it('mostra a mensagem de lista vazia', async () => {
    renderList([])

    expect(
      await screen.findByText(
        'Nenhuma instância criada ainda.',
        {},
        { timeout: EMPTY_GRACE_TIMEOUT_MS }
      )
    ).toBeInTheDocument()
  })

  it.each([
    ['bancada', ['Abrir', 'Parar', 'Excluir']],
    ['parada', ['Iniciar', 'Excluir']],
    ['subindo', ['Parar', 'Excluir']],
    ['quebrada', ['Excluir']]
  ])('oferece as ações do estado de %s', (name, expected) => {
    renderList()

    expect(optionLabels(name)).toEqual(expected)
  })

  it('inicia a instância parada e recarrega a lista', async () => {
    renderList()
    clickOption('parada', 'Iniciar')

    await waitFor(() => expect(mockRefetch).toHaveBeenCalled())
    expect(mockStart).toHaveBeenCalledWith('id-stop', { data: {} })
  })

  it('para a instância no ar', async () => {
    renderList()
    clickOption('bancada', 'Parar')

    await waitFor(() => expect(mockRefetch).toHaveBeenCalled())
    expect(mockStop).toHaveBeenCalledWith('id-run', { data: {} })
  })

  it('só exclui depois da confirmação', async () => {
    jest.useFakeTimers()
    renderList()
    clickOption('parada', 'Excluir')

    expect(screen.getByText(/"parada" e os dados gravados nela/)).toBeInTheDocument()
    expect(mockRemove).not.toHaveBeenCalled()

    for (let second = 0; second < 4; second++) {
      await act(async () => {
        await jest.advanceTimersByTimeAsync(1000)
      })
    }
    const confirm = screen
      .getAllByRole('button', { name: /^Excluir/ })
      .filter((button) => !button.dataset.testid)
    fireEvent.click(confirm[confirm.length - 1])
    jest.useRealTimers()

    await waitFor(() => expect(mockRemove).toHaveBeenCalledWith('id-stop', { data: {} }))
    await waitFor(() => expect(mockRefetch).toHaveBeenCalled())
  })

  it('abre a tela pedindo um bilhete e conectando no canal de tela', async () => {
    renderList()
    fireEvent.click(screen.getByText('bancada'))

    await waitFor(() => expect(mockRfb).toHaveBeenCalled())

    expect(mockAccess).toHaveBeenCalledWith('id-run', { data: {} })
    const [target, url, options] = mockRfb.mock.calls[0]
    expect(target).toBe(screen.getByTestId('emulator-screen'))
    expect(url).toBe('ws://localhost/emuladores/stream/abc123/tela')
    expect(options).toEqual({ wsProtocols: ['binary'] })
    expect(document.querySelector('iframe')).toBeNull()
    expect(screen.getByText('Ligar câmera')).toBeInTheDocument()
  })

  it('não abre a tela de instância que não está no ar', () => {
    renderList()
    fireEvent.click(screen.getByText('parada'))

    expect(mockAccess).not.toHaveBeenCalled()
    expect(screen.queryByTestId('emulator-screen')).toBeNull()
  })

  it('pede outro bilhete e reconecta quando a tela cai', async () => {
    jest.useFakeTimers()
    const listeners: Record<string, () => void> = {}
    mockRfb.mockImplementation(() => ({
      addEventListener: (event: string, fn: () => void) => {
        listeners[event] = fn
      },
      disconnect: jest.fn(),
      scaleViewport: false
    }))

    renderList()
    fireEvent.click(screen.getByText('bancada'))
    await act(async () => {
      await jest.advanceTimersByTimeAsync(300)
    })
    expect(mockRfb).toHaveBeenCalledTimes(1)

    act(() => listeners.connect())
    expect(screen.getByText('Conectado')).toBeInTheDocument()

    act(() => listeners.disconnect())
    expect(screen.getByText('Reconectando…')).toBeInTheDocument()

    await act(async () => {
      await jest.advanceTimersByTimeAsync(2500)
    })
    jest.useRealTimers()

    expect(mockAccess).toHaveBeenCalledTimes(2)
    expect(mockRfb).toHaveBeenCalledTimes(2)
  })

  it('mostra a falha e deixa tentar de novo quando o bilhete é recusado', async () => {
    mockAccess.mockRejectedValueOnce(new Error('409'))
    renderList()
    fireEvent.click(screen.getByText('bancada'))

    expect(await screen.findByText('Não foi possível abrir a tela')).toBeInTheDocument()
    expect(mockRfb).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))

    await waitFor(() => expect(mockRfb).toHaveBeenCalledTimes(1))
  })

  it('lista só as instâncias do EVO e cria instância do EVO', async () => {
    mockCreate.mockResolvedValue({})
    renderList()

    expect(mockList).toHaveBeenCalledWith('mlCondoEvo')

    fireEvent.click(screen.getByText('Nova instância'))
    fireEvent.change(
      screen.getByPlaceholderText('Como a instância será identificada na lista'),
      { target: { value: 'bancada nova' } }
    )
    fireEvent.click(screen.getByText('Criar'))

    await waitFor(() =>
      expect(mockCreate).toHaveBeenCalledWith({
        data: { name: 'bancada nova', kind: 'mlCondoEvo' }
      })
    )
  })
})

describe('EmulatorsModulockerCondo', () => {
  it('lista só as instâncias do legado e cria instância do legado', async () => {
    mockCreate.mockResolvedValue({})
    mockList.mockReturnValue({
      data: { data: [] },
      isLoading: false,
      isValidating: false,
      mutate: mockRefetch
    })
    render(appThemeWrapper(<EmulatorsModulockerCondo />))

    expect(mockList).toHaveBeenCalledWith('mlCondoLegacy')

    fireEvent.click(screen.getByText('Nova instância'))
    fireEvent.change(
      screen.getByPlaceholderText('Como a instância será identificada na lista'),
      { target: { value: 'legado' } }
    )
    fireEvent.click(screen.getByText('Criar'))

    await waitFor(() =>
      expect(mockCreate).toHaveBeenCalledWith({
        data: { name: 'legado', kind: 'mlCondoLegacy' }
      })
    )
  })
})

describe.each([
  ['Guarda-Volumes', 'mlgvsw', EmulatorsModulockerGuardaVolumes],
  ['Self Storage', 'mlSelfStorage', EmulatorsModulockerSelfStorage]
])('Emulador do %s', (_name, kind, Page) => {
  const renderPage = () => {
    mockList.mockReturnValue({
      data: { data: [{ ...instance('id-run', 'bancada', 'running'), kind }] },
      isLoading: false,
      isValidating: false,
      mutate: mockRefetch
    })
    return render(appThemeWrapper(<Page />))
  }

  it('lista e cria só as instâncias do produto', async () => {
    mockCreate.mockResolvedValue({})
    renderPage()

    expect(mockList).toHaveBeenCalledWith(kind)

    fireEvent.click(screen.getByText('Nova instância'))
    fireEvent.change(
      screen.getByPlaceholderText('Como a instância será identificada na lista'),
      { target: { value: 'novo' } }
    )
    fireEvent.click(screen.getByText('Criar'))

    await waitFor(() =>
      expect(mockCreate).toHaveBeenCalledWith({ data: { name: 'novo', kind } })
    )
  })

  it('abre só a tela, sem a câmera', async () => {
    renderPage()
    fireEvent.click(screen.getByText('bancada'))

    await waitFor(() => expect(mockRfb).toHaveBeenCalled())

    expect(screen.queryByText('Ligar câmera')).toBeNull()
    expect(screen.queryByText('Câmera desligada')).toBeNull()
    expect(screen.queryByLabelText('Imagem da câmera enviada ao app')).toBeNull()
  })
})
