/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import VoltstationOwners from '../index'
import { useServicesGetVoltsOwners } from '../services'
import type { IVoltsOwnersResponse } from '../../types'

const mockNavigate = jest.fn()

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}))

jest.mock('@/components/wrappers-view', () => ({
  ContentWrapper: ({ children, contentHeader }: any) => (
    <div>
      {contentHeader && <div>{contentHeader.title}</div>}
      {children}
    </div>
  ),
  PageContent: ({ children }: any) => <div>{children}</div>
}))

jest.mock('@/components/common', () => ({
  CardList: ({ data, loading, renderCard }: any) => (
    <div data-testid="card-list">
      {loading && <span data-testid="cards-loading">Carregando...</span>}
      <span data-testid="card-count">{data?.length ?? 0}</span>
      {data?.map((item: any, i: number) => (
        <div key={i} data-testid={`card-${i}`}>
          {renderCard(item, i)}
        </div>
      ))}
    </div>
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
  Search: ({ filters }: any) => (
    <div data-testid="search" data-filters={filters} />
  ),
  AddItemButton: ({ onClick, permission }: any) => (
    <button
      data-testid="add-button"
      data-permission={permission?.join(',')}
      onClick={onClick}
    >
      Incluir
    </button>
  ),
  RowOptions: ({ items }: any) => (
    <div data-testid="row-options">
      {items.map((item: any, i: number) => (
        <button key={i} data-testid={`option-${item.label}`} onClick={item.fn}>
          {item.label}
        </button>
      ))}
    </div>
  ),
  Accordion: ({ title, children }: any) => (
    <div data-testid="accordion">
      <span data-testid="accordion-title">{title}</span>
      {children}
    </div>
  ),
  Tooltip: ({ text, children }: any) => (
    <span data-testid="tooltip" data-text={text}>
      {children}
    </span>
  )
}))

jest.mock('@/contexts/filters-context', () => ({
  FiltersProvider: ({ children }: any) => <div>{children}</div>,
  useListingFilters: () => ({
    activeFilters: { page: 1, limit: 10 }
  })
}))

jest.mock('@/theme', () => ({
  appThemeWrapper: (children: any) => children,
  useTheme: () => ({
    theme: {
      text: {
        primary: '#111',
        secondary: '#333',
        opacity: '#666',
        success: '#0a0',
        error: '#a00'
      },
      background: { primary: '#fff', secondary: '#f5f5f5' },
      border: { secondary: '#ccc' },
      decoration: { main: '#FF6500', opacity: '#ffe3d1' }
    },
    isTablet: false,
    isMobile: false
  })
}))

jest.mock('../services', () => ({
  useServicesGetVoltsOwners: jest.fn()
}))

const mockGetVoltsOwners = jest.fn()

const mockOwnersData: IVoltsOwnersResponse[] = [
  {
    id: 'owner-1',
    createdAt: '2026-03-10T14:30:00',
    updatedAt: '2026-03-10T14:30:00',
    state: 'active',
    name: 'João da Silva',
    phone: '11987654321',
    userId: 'user-1',
    voltstations: [
      {
        id: 'volts-1',
        serialNumber: 'SN-001',
        description: 'Estação Alpha',
        brokerSynched: true
      },
      {
        id: 'volts-2',
        serialNumber: 'SN-002',
        description: 'Estação Beta',
        brokerSynched: false
      }
    ]
  },
  {
    id: 'owner-2',
    createdAt: '2026-03-09T08:15:00',
    updatedAt: '2026-03-09T08:15:00',
    state: 'inactive',
    name: 'Maria Souza',
    phone: '21912345678',
    userId: 'user-2',
    voltstations: []
  }
]

const mockOwnersInfo = {
  total: 2,
  offset: 0,
  limit: 10
}

const renderComponent = () =>
  render(
    <BrowserRouter>{appThemeWrapper(<VoltstationOwners />)}</BrowserRouter>
  )

beforeAll(() => {
  Object.defineProperty(window, 'innerWidth', { value: 1024, writable: true })
})

beforeEach(() => {
  jest.clearAllMocks()
  ;(useServicesGetVoltsOwners as jest.Mock).mockReturnValue({
    ownersData: mockOwnersData,
    ownersInfo: mockOwnersInfo,
    getVoltsOwners: mockGetVoltsOwners,
    loadingOwners: false
  })
})

describe('VoltstationOwners', () => {
  describe('Renderização', () => {
    it('deve renderizar o título "Administradores"', () => {
      renderComponent()
      expect(screen.getByText('Administradores')).toBeInTheDocument()
    })

    it('deve renderizar o campo de busca com os filtros de administradores', () => {
      renderComponent()
      const search = screen.getByTestId('search')
      expect(search).toBeInTheDocument()
      expect(search.getAttribute('data-filters')).toBe('VOLTS_OWNERS')
    })

    it('deve renderizar o botão de incluir restrito ao backoffice', () => {
      renderComponent()
      const addButton = screen.getByTestId('add-button')
      expect(addButton).toBeInTheDocument()
      expect(addButton.getAttribute('data-permission')).toBe('backoffice')
    })

    it('deve renderizar a lista de cards', () => {
      renderComponent()
      expect(screen.getByTestId('card-list')).toBeInTheDocument()
    })

    it('deve renderizar o menu de contexto em cada card', () => {
      renderComponent()
      expect(screen.getAllByTestId('row-options')).toHaveLength(
        mockOwnersData.length
      )
    })
  })

  describe('Dados', () => {
    it('deve exibir a quantidade correta de cards', () => {
      renderComponent()
      expect(screen.getByTestId('card-count').textContent).toBe('2')
    })

    it('deve exibir lista vazia quando não há dados', () => {
      ;(useServicesGetVoltsOwners as jest.Mock).mockReturnValue({
        ownersData: [],
        ownersInfo: null,
        getVoltsOwners: mockGetVoltsOwners,
        loadingOwners: false
      })
      renderComponent()
      expect(screen.getByTestId('card-count').textContent).toBe('0')
    })

    it('deve exibir o nome e o status de cada administrador', () => {
      renderComponent()
      expect(screen.getByText('João da Silva')).toBeInTheDocument()
      expect(screen.getByText('Ativo')).toBeInTheDocument()
      expect(screen.getByText('Maria Souza')).toBeInTheDocument()
      expect(screen.getByText('Inativo')).toBeInTheDocument()
    })

    it('deve exibir o telefone formatado', () => {
      renderComponent()
      expect(screen.getByText('11 98765 4321')).toBeInTheDocument()
    })

    it('deve listar os equipamentos dentro do accordion "Ver Equipamentos"', () => {
      renderComponent()
      expect(screen.getByTestId('accordion')).toBeInTheDocument()
      expect(screen.getByText('Ver Equipamentos')).toBeInTheDocument()
      expect(screen.getByText('Estação Alpha')).toBeInTheDocument()
      expect(screen.getByText('Estação Beta')).toBeInTheDocument()
      expect(screen.getByText('SN.: SN-001')).toBeInTheDocument()
    })

    it('deve exibir o status de sincronização no broker de cada equipamento', () => {
      renderComponent()
      const tooltips = screen.getAllByTestId('tooltip')
      expect(tooltips.length).toBeGreaterThanOrEqual(2)
      expect(
        tooltips.some(
          (tooltip) =>
            tooltip.getAttribute('data-text') === 'Sincronizado no Broker'
        )
      ).toBe(true)
      expect(
        tooltips.some(
          (tooltip) =>
            tooltip.getAttribute('data-text') === 'Não sincronizado no Broker'
        )
      ).toBe(true)
    })

    it('deve exibir mensagem quando não há equipamentos associados', () => {
      renderComponent()
      expect(
        screen.getByText('Nenhum equipamento associado')
      ).toBeInTheDocument()
    })

    it('deve exibir indicador de loading', () => {
      ;(useServicesGetVoltsOwners as jest.Mock).mockReturnValue({
        ownersData: [],
        ownersInfo: null,
        getVoltsOwners: mockGetVoltsOwners,
        loadingOwners: true
      })
      renderComponent()
      expect(screen.getByTestId('cards-loading')).toBeInTheDocument()
    })
  })

  describe('Interações', () => {
    it('deve chamar getVoltsOwners ao clicar no botão de refresh', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('refresh-button'))
      expect(mockGetVoltsOwners).toHaveBeenCalledTimes(1)
    })

    it('deve navegar para o convite ao clicar em incluir', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('add-button'))
      expect(mockNavigate).toHaveBeenCalledWith('invite', {
        state: { from: '/' }
      })
    })

    it('deve navegar para a edição ao clicar em "Detalhes"', () => {
      renderComponent()
      const detailButtons = screen.getAllByTestId('option-Detalhes')
      fireEvent.click(detailButtons[0])
      expect(mockNavigate).toHaveBeenCalledWith(
        '/voltstation/owners/edit/owner-1',
        { state: { from: '/' } }
      )
    })
  })
})
