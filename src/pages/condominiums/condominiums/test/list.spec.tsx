/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { CondominiumsList } from '../list'
import {
  useCondominiumsActions,
  useSearchCondominiumsService,
} from '../services'
import { useListingFilters } from '@/contexts/filters-context'
import { useLoginStore } from '@/store'
import type { ICondoCardData } from '../../types'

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
  CardList: ({ data, loading, paginationInfo, renderCard }: any) => (
    <div data-testid="card-list" data-total={paginationInfo?.total}>
      {loading && <span data-testid="cards-loading">Carregando...</span>}
      <span data-testid="card-count">{data?.length ?? 0}</span>
      {data?.map((item: any, i: number) => (
        <div key={i} data-testid={`card-${i}`}>
          {renderCard(item, i)}
        </div>
      ))}
    </div>
  ),
  IconButton: ({ onClick, children }: any) => (
    <button onClick={onClick}>{children}</button>
  ),
  RefreshButton: ({ onClick, loading }: any) => (
    <button
      data-testid="refresh-button"
      data-loading={loading}
      onClick={onClick}
    >
      Refresh
    </button>
  ),
  Search: ({
    filters,
    noSortByButton,
    onRefresh,
    refreshing,
    onToggleFilters,
  }: any) => (
    <div
      data-testid="search"
      data-filters={filters}
      data-no-sort={noSortByButton}
      data-refreshing={refreshing}
    >
      <button data-testid="search-refresh" onClick={onRefresh} />
      <button data-testid="toggle-filters" onClick={onToggleFilters} />
    </div>
  ),
  Tooltip: ({ text, children }: any) => (
    <span data-testid={`tooltip-${text}`} data-text={text}>
      {children}
    </span>
  ),
}))

jest.mock('../components', () => ({
  CondominiumCard: ({ data, refetch }: any) => (
    <button data-testid={`condo-card-${data.id}`} onClick={() => refetch()}>
      {data.name}
    </button>
  ),
  CondominiumFilters: ({ open, resultsCount }: any) => (
    <div
      data-testid="condominium-filters"
      data-open={open}
      data-results={resultsCount}
    />
  ),
}))

jest.mock('@/contexts/filters-context', () => ({
  useListingFilters: jest.fn(),
}))

jest.mock('@/store/login.store', () => ({
  useLoginStore: jest.fn(),
}))

const mockTheme = { isMobile: false }

jest.mock('@/theme', () => ({
  useTheme: () => ({
    ...mockTheme,
    theme: {
      text: { primary: '#111', secondary: '#333', opacity: '#666' },
      decoration: { main: '#FF6500' },
    },
  }),
}))

jest.mock('../services', () => ({
  useCondominiumsActions: jest.fn(),
  useSearchCondominiumsService: jest.fn(),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    promise: jest.fn((promise: Promise<any>) => promise),
  },
}))

const mockSearchCondos = jest.fn()
const mockPostCondoSync = jest.fn(() => Promise.resolve())

const mockCondos: ICondoCardData[] = [
  {
    id: 'condo-1',
    name: 'Condomínio Alfa',
    state: 'active',
    activated: true,
    agentsCount: 2,
    modulockersCount: 1,
  },
  {
    id: 'condo-2',
    name: 'Condomínio Beta',
    state: 'active',
    activated: false,
    agentsCount: 0,
    modulockersCount: 0,
  },
]

const setFilters = (activeFilters: Record<string, unknown>) => {
  ;(useListingFilters as jest.Mock).mockReturnValue({
    activeFilters,
    filtersFetched: true,
  })
}

const setAccountType = (type: string) => {
  ;(useLoginStore as unknown as jest.Mock).mockReturnValue({
    currentAccount: { type },
  })
}

const setSearchService = (overrides: Record<string, unknown> = {}) => {
  ;(useSearchCondominiumsService as jest.Mock).mockReturnValue({
    condosData: mockCondos,
    condosInfo: { total: 2, offset: 0, limit: 10 },
    searchCondos: mockSearchCondos,
    loadingCondos: false,
    refreshingCondos: false,
    ...overrides,
  })
}

const renderComponent = () =>
  render(
    <BrowserRouter>
      <CondominiumsList />
    </BrowserRouter>,
  )

beforeEach(() => {
  jest.clearAllMocks()
  jest.useFakeTimers()
  mockTheme.isMobile = false
  setFilters({ offset: 0, limit: 10, 'state[eq]': '0' })
  setAccountType('backoffice')
  setSearchService()
  ;(useCondominiumsActions as jest.Mock).mockReturnValue({
    postCondoSync: mockPostCondoSync,
    loadingSync: false,
  })
})

afterEach(() => {
  jest.runOnlyPendingTimers()
  jest.useRealTimers()
})

const flushDebounce = (ms = 300) => act(() => jest.advanceTimersByTime(ms))

describe('CondominiumsList', () => {
  it('deve renderizar o título da tela', () => {
    renderComponent()
    expect(screen.getByText('Condomínios')).toBeInTheDocument()
  })

  it('deve disparar a busca após o debounce da montagem', () => {
    renderComponent()
    expect(mockSearchCondos).not.toHaveBeenCalled()
    flushDebounce()
    expect(mockSearchCondos).toHaveBeenCalledTimes(1)
  })

  it('deve renderizar um card para cada condomínio', () => {
    renderComponent()
    expect(screen.getByTestId('card-count')).toHaveTextContent('2')
    expect(screen.getByTestId('condo-card-condo-1')).toBeInTheDocument()
    expect(screen.getByTestId('condo-card-condo-2')).toBeInTheDocument()
  })

  it('deve repassar o total da paginação para a listagem', () => {
    renderComponent()
    expect(screen.getByTestId('card-list')).toHaveAttribute('data-total', '2')
  })

  it('deve exibir o skeleton enquanto a primeira busca não volta', () => {
    setSearchService({ condosData: [], loadingCondos: true })
    renderComponent()
    expect(screen.getByTestId('cards-loading')).toBeInTheDocument()
  })

  it('deve renderizar a listagem vazia sem quebrar', () => {
    setSearchService({ condosData: undefined, condosInfo: undefined })
    renderComponent()
    expect(screen.getByTestId('card-count')).toHaveTextContent('0')
  })

  it('deve passar o refetch da busca para o card', () => {
    renderComponent()
    flushDebounce()
    mockSearchCondos.mockClear()
    fireEvent.click(screen.getByTestId('condo-card-condo-1'))
    expect(mockSearchCondos).toHaveBeenCalled()
  })

  it('deve rebuscar ao clicar em atualizar', () => {
    renderComponent()
    flushDebounce()
    mockSearchCondos.mockClear()
    fireEvent.click(screen.getByTestId('refresh-button'))
    expect(mockSearchCondos).toHaveBeenCalledTimes(1)
  })

  it('deve marcar o botão de atualizar como carregando durante a revalidação', () => {
    setSearchService({ refreshingCondos: true })
    renderComponent()
    expect(screen.getByTestId('refresh-button')).toHaveAttribute(
      'data-loading',
      'true',
    )
  })

  it('deve marcar o botão de atualizar como carregando durante a sincronização', () => {
    ;(useCondominiumsActions as jest.Mock).mockReturnValue({
      postCondoSync: mockPostCondoSync,
      loadingSync: true,
    })
    renderComponent()
    expect(screen.getByTestId('refresh-button')).toHaveAttribute(
      'data-loading',
      'true',
    )
  })

  it('deve navegar para a inclusão pelo botão de incluir', () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('add-button'))
    expect(mockNavigate).toHaveBeenCalledWith('add', { state: { from: '/condominiums/lista?offset=20' } })
  })

  it('deve restringir a inclusão ao backoffice', () => {
    renderComponent()
    expect(screen.getByTestId('add-button')).toHaveAttribute(
      'data-permission',
      'backoffice',
    )
  })

  it('deve exibir a sincronização para a conta backoffice', () => {
    renderComponent()
    expect(
      screen.getByTestId('tooltip-Sincronizar Condomínios'),
    ).toBeInTheDocument()
  })

  it('deve esconder a sincronização das demais contas', () => {
    setAccountType('condo')
    renderComponent()
    expect(
      screen.queryByTestId('tooltip-Sincronizar Condomínios'),
    ).not.toBeInTheDocument()
  })

  it('deve sincronizar e rebuscar a listagem', async () => {
    renderComponent()
    flushDebounce()
    mockSearchCondos.mockClear()

    fireEvent.click(
      screen
        .getByTestId('tooltip-Sincronizar Condomínios')
        .querySelector('button') as HTMLButtonElement,
    )

    expect(mockPostCondoSync).toHaveBeenCalledTimes(1)
    await act(async () => {})
    expect(mockSearchCondos).toHaveBeenCalled()
  })

  it('deve usar a busca com os filtros de condomínios, sem ordenação', () => {
    renderComponent()
    const search = screen.getByTestId('search')
    expect(search).toHaveAttribute('data-filters', 'CONDOMINIUMS')
    expect(search).toHaveAttribute('data-no-sort', 'true')
  })

  it('deve rebuscar pelo atualizar da busca', () => {
    renderComponent()
    flushDebounce()
    mockSearchCondos.mockClear()
    fireEvent.click(screen.getByTestId('search-refresh'))
    expect(mockSearchCondos).toHaveBeenCalledTimes(1)
  })

  it('deve repassar à busca o estado de revalidação', () => {
    setSearchService({ refreshingCondos: true })
    renderComponent()
    expect(screen.getByTestId('search')).toHaveAttribute(
      'data-refreshing',
      'true',
    )
  })

  it('deve exibir as ações abaixo da busca no desktop', () => {
    renderComponent()
    const addColumn = screen.getByTestId('add-button').parentElement
    expect(addColumn).not.toContainElement(screen.getByTestId('refresh-button'))
  })

  it('deve empilhar as ações sob o botão de incluir no mobile', () => {
    mockTheme.isMobile = true
    renderComponent()
    const addColumn = screen.getByTestId('add-button').parentElement
    expect(addColumn).toContainElement(screen.getByTestId('refresh-button'))
    expect(addColumn).toContainElement(
      screen.getByTestId('tooltip-Sincronizar Condomínios'),
    )
  })

  it('deve manter o painel de filtros fechado por padrão', () => {
    renderComponent()
    expect(screen.getByTestId('condominium-filters')).toHaveAttribute(
      'data-open',
      'false',
    )
  })

  it('deve abrir e fechar o painel de filtros pelo botão', () => {
    renderComponent()
    const button = screen.getByTestId('toggle-filters')

    fireEvent.click(button)
    expect(screen.getByTestId('condominium-filters')).toHaveAttribute(
      'data-open',
      'true',
    )

    fireEvent.click(button)
    expect(screen.getByTestId('condominium-filters')).toHaveAttribute(
      'data-open',
      'false',
    )
  })

  it('deve repassar o total de resultados ao painel de filtros', () => {
    renderComponent()
    expect(screen.getByTestId('condominium-filters')).toHaveAttribute(
      'data-results',
      '2',
    )
  })
})
