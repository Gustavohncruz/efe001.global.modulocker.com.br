/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { ModulockersList } from '../list'
import {
  useModulockerSyncService,
  useServicesModulockerFilters,
  useServicesSearchModulockers,
} from '../services'
import { useListingFilters } from '@/contexts/filters-context'

const mockNavigate = jest.fn()

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useLocation: () => ({ pathname: '/condominiums/lista', search: '?offset=20' }),
}))

jest.mock('@/components/wrappers-view', () => ({
  ContentWrapper: ({ children, contentHeader }: any) => (
    <div>
      {contentHeader && <div>{contentHeader.title}</div>}
      {children}
    </div>
  ),
  PageContent: ({ children }: any) => <div>{children}</div>,
}))

jest.mock('@/components/common', () => ({
  AddItemButton: ({ onClick, permission }: any) => (
    <button
      data-testid="add-button"
      data-permission={permission?.join(',')}
      onClick={onClick}
    >
      Incluir
    </button>
  ),
  CustomTable: ({
    columns,
    data,
    loading,
    paginated,
    paginationInfo,
    renderRowAction,
  }: any) => (
    <div
      data-testid="custom-table"
      data-columns={columns.length}
      data-paginated={String(paginated)}
      data-total={paginationInfo?.total}
    >
      {loading && <span data-testid="table-loading">Carregando...</span>}
      <span data-testid="row-count">{data?.length ?? 0}</span>
      {data?.map((original: any, i: number) => (
        <div key={i} data-testid={`row-${i}`}>
          {renderRowAction({ original })}
        </div>
      ))}
    </div>
  ),
  FilterPills: ({ options, allLabel, required }: any) => (
    <div
      data-testid="state-pills"
      data-labels={options.map((option: any) => option.label).join(',')}
      data-keys={options
        .map((option: any) => `${option.attribute}[${option.operator}]=${option.value}`)
        .join(',')}
      data-all={allLabel}
      data-required={String(!!required)}
    />
  ),
  IconButton: ({ onClick, children }: any) => (
    <button onClick={onClick}>{children}</button>
  ),
  Modal: ({
    open,
    title,
    text,
    confirmText,
    onConfirm,
    onClose,
    loading,
  }: any) =>
    open ? (
      <div data-testid="sync-modal" data-loading={loading}>
        <span>{title}</span>
        <span>{text}</span>
        <button data-testid="sync-confirm" onClick={onConfirm}>
          {confirmText}
        </button>
        <button data-testid="sync-close" onClick={onClose}>
          Cancelar
        </button>
      </div>
    ) : null,
  RefreshButton: ({ onClick, loading }: any) => (
    <button
      data-testid="refresh-button"
      data-loading={loading}
      onClick={onClick}
    >
      Refresh
    </button>
  ),
  Search: ({ filters }: any) => (
    <div data-testid="search" data-filters={filters} />
  ),
  Tooltip: ({ text, children }: any) => (
    <span data-testid={`tooltip-${text}`}>{children}</span>
  ),
}))

jest.mock('../components', () => ({
  customColumns: () => [{ id: 'row' }],
  ModulockersContextMenu: ({ data, refetch }: any) => (
    <button
      data-testid={`context-menu-${data.serialNumber}`}
      onClick={() => refetch()}
    >
      Ações
    </button>
  ),
}))

jest.mock('@/theme', () => ({
  ...jest.requireActual('@/theme'),
  useTheme: () => ({
    theme: { decoration: { main: '#000' } },
  }),
}))

jest.mock('@/contexts/filters-context', () => ({
  useListingFilters: jest.fn(),
}))

jest.mock('../services', () => ({
  useModulockerSyncService: jest.fn(),
  useServicesModulockerFilters: jest.fn(),
  useServicesSearchModulockers: jest.fn(),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) },
}))

const mockSearchModulockers = jest.fn()
const mockPostModulockerSync = jest.fn(() => Promise.resolve())

const mockModulockers = [
  { id: 'ml-1', serialNumber: 'SN001', description: 'Portaria' },
  { id: 'ml-2', serialNumber: 'SN002', description: 'Garagem' },
]

const setModulockers = (overrides: Record<string, unknown> = {}) => {
  ;(useServicesSearchModulockers as jest.Mock).mockReturnValue({
    modulockersData: mockModulockers,
    modulockersInfo: { total: 2, offset: 0, limit: 10 },
    searchModulockers: mockSearchModulockers,
    loadingModulockers: false,
    refreshingModulockers: false,
    ...overrides,
  })
}

const setDescriptor = (
  filterable = ['state', 'serialNumber'],
  orderable = ['serialNumber'],
) => {
  ;(useServicesModulockerFilters as jest.Mock).mockReturnValue({
    filterableAttributes: new Set(filterable),
    orderableAttributes: new Set(orderable),
  })
}

const setSync = (loadingSync = false) => {
  ;(useModulockerSyncService as jest.Mock).mockReturnValue({
    postModulockerSync: mockPostModulockerSync,
    loadingSync,
  })
}

const renderComponent = () =>
  render(
    <BrowserRouter>
      <ModulockersList />
    </BrowserRouter>,
  )

const openSyncModal = () =>
  fireEvent.click(
    screen
      .getByTestId('tooltip-Sincronizar Modulockers')
      .querySelector('button') as HTMLButtonElement,
  )

beforeEach(() => {
  jest.clearAllMocks()
  ;(useListingFilters as jest.Mock).mockReturnValue({
    activeFilters: { offset: 0, limit: 10, 'state[eq]': '0' },
  })
  setDescriptor()
  setModulockers()
  setSync()
})

describe('ModulockersList', () => {
  it('deve renderizar o título da tela', () => {
    renderComponent()
    expect(screen.getByText('Modulockers')).toBeInTheDocument()
  })

  it('deve buscar com os filtros ativos', () => {
    renderComponent()
    expect(useServicesSearchModulockers).toHaveBeenCalledWith({
      offset: 0,
      limit: 10,
      'state[eq]': '0',
    })
  })

  it('deve descartar a cláusula que a busca não conhece', () => {
    ;(useListingFilters as jest.Mock).mockReturnValue({
      activeFilters: { offset: 0, limit: 10, 'connState[eq]': 'outOfScan' },
    })
    renderComponent()
    expect(useServicesSearchModulockers).toHaveBeenCalledWith({
      offset: 0,
      limit: 10,
    })
  })

  it('deve descartar a ordenação que a busca não declara', () => {
    ;(useListingFilters as jest.Mock).mockReturnValue({
      activeFilters: { offset: 0, limit: 10, 'order[asc]': 'apiToken' },
    })
    renderComponent()
    expect(useServicesSearchModulockers).toHaveBeenCalledWith({
      offset: 0,
      limit: 10,
    })
  })

  it('deve manter a ordenação que a busca declara', () => {
    ;(useListingFilters as jest.Mock).mockReturnValue({
      activeFilters: { offset: 0, limit: 10, 'order[asc]': 'serialNumber' },
    })
    renderComponent()
    expect(useServicesSearchModulockers).toHaveBeenCalledWith({
      offset: 0,
      limit: 10,
      'order[asc]': 'serialNumber',
    })
  })

  it('deve disparar a busca quando os filtros mudam', () => {
    jest.useFakeTimers()
    renderComponent()
    act(() => {
      jest.advanceTimersByTime(300)
    })
    expect(mockSearchModulockers).toHaveBeenCalledTimes(1)
    jest.useRealTimers()
  })

  it('deve renderizar uma linha por modulocker', () => {
    renderComponent()
    expect(screen.getByTestId('row-count')).toHaveTextContent('2')
    expect(screen.getByTestId('context-menu-SN001')).toBeInTheDocument()
    expect(screen.getByTestId('context-menu-SN002')).toBeInTheDocument()
  })

  it('deve declarar as colunas apenas com dados na tela', () => {
    renderComponent()
    expect(screen.getByTestId('custom-table')).toHaveAttribute(
      'data-columns',
      '1',
    )
  })

  it('não deve declarar colunas com a listagem vazia', () => {
    setModulockers({ modulockersData: [] })
    renderComponent()
    expect(screen.getByTestId('custom-table')).toHaveAttribute(
      'data-columns',
      '0',
    )
  })

  it('deve renderizar a listagem paginada com o total', () => {
    renderComponent()
    const table = screen.getByTestId('custom-table')
    expect(table).toHaveAttribute('data-paginated', 'true')
    expect(table).toHaveAttribute('data-total', '2')
  })

  it('deve exibir o skeleton enquanto carrega', () => {
    setModulockers({ loadingModulockers: true })
    renderComponent()
    expect(screen.getByTestId('table-loading')).toBeInTheDocument()
  })

  it('deve renderizar a listagem vazia sem quebrar', () => {
    setModulockers({ modulockersData: undefined, modulockersInfo: undefined })
    renderComponent()
    expect(screen.getByTestId('row-count')).toHaveTextContent('0')
  })

  it('deve oferecer uma pílula por estado do cadastro', () => {
    renderComponent()
    const pills = screen.getByTestId('state-pills')

    expect(pills).toHaveAttribute(
      'data-labels',
      'Ativo,Inativo,Excluído,Bloqueado',
    )
    expect(pills).toHaveAttribute(
      'data-keys',
      'state[eq]=0,state[eq]=1,state[eq]=2,state[eq]=3',
    )
  })

  it('não deve oferecer "Todos" nos estados, e sim manter um sempre ativo', () => {
    renderComponent()
    const pills = screen.getByTestId('state-pills')

    expect(pills).not.toHaveAttribute('data-all')
    expect(pills).toHaveAttribute('data-required', 'true')
  })

  it('deve registrar a busca da tela de modulockers', () => {
    renderComponent()
    expect(screen.getByTestId('search')).toHaveAttribute(
      'data-filters',
      'CONDO_MODULOCKERS',
    )
  })

  it('deve restringir a inclusão ao backoffice', () => {
    renderComponent()
    expect(screen.getByTestId('add-button')).toHaveAttribute(
      'data-permission',
      'backoffice',
    )
  })

  it('deve navegar para a inclusão', () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('add-button'))
    expect(mockNavigate).toHaveBeenCalledWith('add', { state: { from: '/condominiums/lista?offset=20' } })
  })

  it('deve rebuscar ao clicar em atualizar', () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('refresh-button'))
    expect(mockSearchModulockers).toHaveBeenCalledTimes(1)
  })

  it('deve marcar o botão de atualizar durante a revalidação', () => {
    setModulockers({ refreshingModulockers: true })
    renderComponent()
    expect(screen.getByTestId('refresh-button')).toHaveAttribute(
      'data-loading',
      'true',
    )
  })

  it('deve marcar o botão de atualizar durante a sincronização', () => {
    setSync(true)
    renderComponent()
    expect(screen.getByTestId('refresh-button')).toHaveAttribute(
      'data-loading',
      'true',
    )
  })

  it('deve passar o refetch para o menu de ações da linha', () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('context-menu-SN001'))
    expect(mockSearchModulockers).toHaveBeenCalledTimes(1)
  })

  it('deve pedir confirmação antes de sincronizar', () => {
    renderComponent()
    expect(screen.queryByTestId('sync-modal')).not.toBeInTheDocument()

    openSyncModal()
    expect(screen.getByTestId('sync-modal')).toBeInTheDocument()
  })

  it('deve sincronizar o cadastro ao confirmar', async () => {
    renderComponent()
    openSyncModal()
    fireEvent.click(screen.getByTestId('sync-confirm'))
    await act(async () => {})

    expect(mockPostModulockerSync).toHaveBeenCalledTimes(1)
  })

  it('deve fechar o modal e rebuscar após sincronizar', async () => {
    renderComponent()
    openSyncModal()
    fireEvent.click(screen.getByTestId('sync-confirm'))
    await act(async () => {})

    expect(mockSearchModulockers).toHaveBeenCalledTimes(1)
    expect(screen.queryByTestId('sync-modal')).not.toBeInTheDocument()
  })

  it('deve cancelar a sincronização sem chamar o serviço', () => {
    renderComponent()
    openSyncModal()
    fireEvent.click(screen.getByTestId('sync-close'))

    expect(mockPostModulockerSync).not.toHaveBeenCalled()
    expect(screen.queryByTestId('sync-modal')).not.toBeInTheDocument()
  })

  it('deve travar o modal durante a sincronização', () => {
    setSync(true)
    renderComponent()
    openSyncModal()
    expect(screen.getByTestId('sync-modal')).toHaveAttribute(
      'data-loading',
      'true',
    )
  })
})
