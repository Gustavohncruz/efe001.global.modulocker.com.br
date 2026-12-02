/* eslint-disable @typescript-eslint/no-explicit-any */

import { act, fireEvent, render, screen } from '@testing-library/react'
import { useListingFilters } from '@/contexts/filters-context'
import { Search } from '../search'

jest.mock('@/components/form', () => ({
  InputSearch: ({ placeholder, defaultValue, onChange }: any) => (
    <input
      data-testid="input-search"
      placeholder={placeholder}
      defaultValue={defaultValue}
      onChange={onChange}
    />
  )
}))

jest.mock('../badge', () => ({
  Badge: ({ count, children }: any) => (
    <span data-testid="filters-badge" data-count={count}>
      {children}
    </span>
  )
}))

jest.mock('../icon-button', () => ({
  IconButton: ({ onClick, children }: any) => (
    <button onClick={onClick}>{children}</button>
  )
}))

jest.mock('../tooltip', () => ({
  Tooltip: ({ text, children }: any) => (
    <span data-testid={`tooltip-${text}`}>{children}</span>
  )
}))

jest.mock('../refresh-button', () => ({
  RefreshButton: ({ onClick }: any) => (
    <button data-testid="refresh-button" onClick={onClick} />
  )
}))

jest.mock('../filter-pills', () => ({
  FilterPills: () => <div data-testid="filter-pills" />
}))

jest.mock('../search/filter', () => ({
  Filter: () => <div data-testid="filter-drawer" />
}))

jest.mock('../search/sortby', () => ({
  SortBy: () => <div data-testid="sort-by" />
}))

jest.mock('@/contexts/filters-context', () => ({
  useListingFilters: jest.fn()
}))

const mockTheme = { isMobile: false, isTablet: false }

jest.mock('@/theme', () => ({
  useTheme: () => ({
    ...mockTheme,
    theme: { text: { secondary: '#333' } }
  })
}))

const mockSetActiveSearchFilterNoRegex = jest.fn()

const setFilters = (activeFilters: Record<string, unknown>) => {
  ;(useListingFilters as jest.Mock).mockReturnValue({
    activeFilters,
    searchPlaceholder: 'Buscar condomínios',
    setActiveSearchFilterNoRegex: mockSetActiveSearchFilterNoRegex
  })
}

const flushDebounce = (ms = 500) => act(() => jest.advanceTimersByTime(ms))

beforeEach(() => {
  jest.clearAllMocks()
  jest.useFakeTimers()
  mockTheme.isMobile = false
  mockTheme.isTablet = false
  setFilters({ offset: 0, limit: 10 })
})

afterEach(() => {
  jest.runOnlyPendingTimers()
  jest.useRealTimers()
})

describe('Search', () => {
  it('deve usar o placeholder dos filtros da página', () => {
    render(<Search filters="CONDOMINIUMS" />)
    expect(screen.getByTestId('input-search')).toHaveAttribute(
      'placeholder',
      'Buscar condomínios'
    )
  })

  it('deve limpar pontuação antes de escrever a busca nos filtros', () => {
    render(<Search filters="CONDOMINIUMS" />)
    fireEvent.change(screen.getByTestId('input-search'), {
      target: { value: '52.593.802/0001-56' }
    })
    flushDebounce()
    expect(mockSetActiveSearchFilterNoRegex).toHaveBeenCalledWith(
      '52593802000156'
    )
  })

  it('deve agrupar a digitação em uma única escrita de filtro', () => {
    render(<Search filters="CONDOMINIUMS" />)
    const input = screen.getByTestId('input-search')
    fireEvent.change(input, { target: { value: 'Al' } })
    fireEvent.change(input, { target: { value: 'Alf' } })
    fireEvent.change(input, { target: { value: 'Alfa' } })
    flushDebounce()
    expect(mockSetActiveSearchFilterNoRegex).toHaveBeenCalledTimes(1)
    expect(mockSetActiveSearchFilterNoRegex).toHaveBeenCalledWith('Alfa')
  })

  it('deve preencher a busca com o filtro ativo', () => {
    setFilters({ offset: 0, limit: 20, search: 'Alfa%20Centauri' })
    render(<Search filters="CONDOMINIUMS" />)
    expect(screen.getByTestId('input-search')).toHaveValue('Alfa Centauri')
  })

  it('deve deixar a busca vazia quando não há filtro de busca', () => {
    render(<Search filters="CONDOMINIUMS" />)
    expect(screen.getByTestId('input-search')).toHaveValue('')
  })

  it('deve usar o drawer de filtros quando não há painel inline', () => {
    render(<Search filters="CONDOMINIUMS" />)
    expect(screen.getByTestId('filter-drawer')).toBeInTheDocument()
    expect(screen.queryByTestId('filters-badge')).not.toBeInTheDocument()
  })

  it('deve alternar o painel inline pelo botão de filtros', () => {
    const onToggleFilters = jest.fn()
    render(<Search filters="CONDOMINIUMS" onToggleFilters={onToggleFilters} />)
    fireEvent.click(
      screen
        .getByTestId('tooltip-Filtros')
        .querySelector('button') as HTMLButtonElement
    )
    expect(onToggleFilters).toHaveBeenCalledTimes(1)
    expect(screen.queryByTestId('filter-drawer')).not.toBeInTheDocument()
  })

  it('deve contar os filtros aplicados no badge', () => {
    setFilters({
      offset: 0,
      limit: 10,
      search: 'alfa',
      'state[eq]': '0',
      'uf[eq]': 'SP'
    })
    render(<Search filters="CONDOMINIUMS" onToggleFilters={jest.fn()} />)
    expect(screen.getByTestId('filters-badge')).toHaveAttribute(
      'data-count',
      '2'
    )
  })

  it('deve ignorar paginação, busca e ordenação na contagem de filtros', () => {
    setFilters({
      offset: 10,
      limit: 10,
      search: 'alfa',
      orderBy: 'name',
      orderDirection: 'asc'
    })
    render(<Search filters="CONDOMINIUMS" onToggleFilters={jest.fn()} />)
    expect(screen.getByTestId('filters-badge')).toHaveAttribute(
      'data-count',
      '0'
    )
  })

  it('deve esconder a ordenação com noSortByButton', () => {
    render(<Search filters="CONDOMINIUMS" noSortByButton />)
    expect(screen.queryByTestId('sort-by')).not.toBeInTheDocument()
  })

  it('deve exibir o atualizar junto da busca na visão reduzida', () => {
    mockTheme.isMobile = true
    const onRefresh = jest.fn()
    render(<Search filters="CONDOMINIUMS" onRefresh={onRefresh} />)
    fireEvent.click(screen.getByTestId('refresh-button'))
    expect(onRefresh).toHaveBeenCalledTimes(1)
  })

  it('não deve exibir o atualizar junto da busca no desktop', () => {
    render(<Search filters="CONDOMINIUMS" onRefresh={jest.fn()} />)
    expect(screen.queryByTestId('refresh-button')).not.toBeInTheDocument()
  })
})
