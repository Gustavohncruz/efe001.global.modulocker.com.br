/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { OwnersList } from '../list'
import { useGetOwnersService, useOwnersActions } from '../services'
import { useLoginStore } from '@/store'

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
  CustomTable: ({ data, loading }: any) => (
    <div data-testid="custom-table">
      {loading && <span data-testid="table-loading">Carregando...</span>}
      <span data-testid="table-row-count">{data?.length ?? 0}</span>
    </div>
  ),
  Search: ({ filters }: any) => <div data-testid="search" data-filters={filters} />,
  AddItemButton: ({ onClick }: any) => (
    <button data-testid="add-item-button" onClick={onClick}>
      Adicionar
    </button>
  ),
  RefreshButton: ({ onClick, loading }: any) => (
    <button data-testid="refresh-button" data-loading={loading} onClick={onClick}>
      Refresh
    </button>
  ),
  Tooltip: ({ children }: any) => <>{children}</>,
  IconTextButton: ({ label, onClick }: any) => (
    <button data-testid={`action-${label}`} onClick={onClick}>
      {label}
    </button>
  ),
  SelectionToolbar: ({ total, selectedCount, onToggleAll, actions }: any) =>
    total > 0 ? (
      <div>
        <button
          data-testid={`action-${
            selectedCount === total ? 'Desmarcar todas' : 'Selecionar todas'
          }`}
          onClick={onToggleAll}
        >
          Selecionar
        </button>
        {selectedCount > 0 &&
          (actions ?? [])
            .filter(({ available = true }: any) => available)
            .map(({ key, label, onClick }: any) => (
              <button
                key={key}
                data-testid={`action-${label} (${selectedCount})`}
                onClick={onClick}
              >
                {label}
              </button>
            ))}
      </div>
    ) : null,
  Modal: ({ open, title, text, onClose, onConfirm }: any) =>
    open ? (
      <div data-testid="modal">
        <span>{title}</span>
        <span>{text}</span>
        <button data-testid="modal-confirm" onClick={onConfirm}>
          Confirmar
        </button>
        <button data-testid="modal-close" onClick={onClose}>
          Fechar
        </button>
      </div>
    ) : null
}))

jest.mock('../components', () => ({
  customColumns: jest.fn(() => []),
  OwnersContextMenu: () => <div data-testid="context-menu" />
}))

jest.mock('@/contexts/filters-context', () => ({
  useListingFilters: () => ({ activeFilters: { limit: 20, offset: 0 } })
}))

jest.mock('@/services/filters', () => ({
  PageTitles: { GV_OWNERS: 'gv-owners' }
}))

jest.mock('../services', () => ({
  useGetOwnersService: jest.fn(),
  useOwnersActions: jest.fn()
}))

jest.mock('@/store/login.store', () => ({
  useLoginStore: jest.fn()
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) }
}))

const mockGetSelfStorageOwners = jest.fn()
const mockDeleteOwners = jest.fn(() => Promise.resolve())
const mockActivateOwners = jest.fn(() => Promise.resolve())

const mockOwners = [
  { id: 'owner-1', name: 'Empresa A', state: 'active' },
  { id: 'owner-2', name: 'Empresa B', state: 'active' }
]

const setAccountType = (type: string | undefined) => {
  ;(useLoginStore as jest.Mock).mockReturnValue({ currentAccount: { type } })
}

const setOwners = (owners: any[]) => {
  ;(useGetOwnersService as jest.Mock).mockReturnValue({
    ownersData: owners,
    ownersInfo: { total: owners.length, limit: 20, offset: 0 },
    getSelfStorageOwners: mockGetSelfStorageOwners,
    loadingSsOwners: false
  })
}

const renderComponent = () =>
  render(
    <BrowserRouter>
      <OwnersList />
    </BrowserRouter>
  )

beforeEach(() => {
  jest.clearAllMocks()
  setAccountType('backoffice')
  ;(useGetOwnersService as jest.Mock).mockReturnValue({
    ownersData: mockOwners,
    ownersInfo: { total: 2, limit: 20, offset: 0 },
    getSelfStorageOwners: mockGetSelfStorageOwners,
    loadingSsOwners: false
  })
  ;(useOwnersActions as jest.Mock).mockReturnValue({
    deleteOwners: mockDeleteOwners,
    loadingDelete: false,
    activateOwners: mockActivateOwners,
    loadingActivate: false
  })
})

describe('OwnersList', () => {
  describe('Renderização', () => {
    it('deve renderizar o título "Empresas"', () => {
      renderComponent()
      expect(screen.getByText('Empresas')).toBeInTheDocument()
    })

    it('deve renderizar busca, botão de adicionar, refresh e tabela', () => {
      renderComponent()
      expect(screen.getByTestId('search')).toBeInTheDocument()
      expect(screen.getByTestId('add-item-button')).toBeInTheDocument()
      expect(screen.getByTestId('refresh-button')).toBeInTheDocument()
      expect(screen.getByTestId('custom-table')).toBeInTheDocument()
    })

    it('deve exibir a quantidade de linhas vinda do serviço', () => {
      renderComponent()
      expect(screen.getByTestId('table-row-count').textContent).toBe('2')
    })

    it('deve girar apenas o refresh ao excluir, mantendo a lista na tela', () => {
      ;(useOwnersActions as jest.Mock).mockReturnValue({
        deleteOwners: mockDeleteOwners,
        loadingDelete: true,
        activateOwners: mockActivateOwners,
        loadingActivate: false
      })
      renderComponent()
      expect(screen.queryByTestId('table-loading')).not.toBeInTheDocument()
      expect(screen.getByTestId('refresh-button').getAttribute('data-loading')).toBe(
        'true'
      )
    })

    it('deve exibir o skeleton da tabela só na primeira carga', () => {
      ;(useGetOwnersService as jest.Mock).mockReturnValue({
        ownersData: [],
        ownersInfo: { total: 0, limit: 20, offset: 0 },
        getSelfStorageOwners: mockGetSelfStorageOwners,
        loadingSsOwners: true,
        refreshingSsOwners: true
      })
      renderComponent()
      expect(screen.getByTestId('table-loading')).toBeInTheDocument()
    })
  })

  describe('Interações básicas', () => {
    it('deve navegar para "add" ao clicar em adicionar', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('add-item-button'))
      expect(mockNavigate).toHaveBeenCalledWith('add', { state: { from: '/' } })
    })

    it('deve chamar getSelfStorageOwners ao clicar em refresh', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('refresh-button'))
      expect(mockGetSelfStorageOwners).toHaveBeenCalled()
    })
  })

  describe('Seleção em lote (não-gvowner)', () => {
    it('deve exibir o botão de selecionar quando há dados', () => {
      renderComponent()
      expect(screen.getByTestId('action-Selecionar todas')).toBeInTheDocument()
    })

    it('deve exibir apenas Excluir quando todos os selecionados estão ativos', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('action-Selecionar todas'))
      expect(screen.getByTestId('action-Excluir (2)')).toBeInTheDocument()
      expect(screen.queryByTestId('action-Ativar (2)')).not.toBeInTheDocument()
      expect(screen.getByTestId('action-Desmarcar todas')).toBeInTheDocument()
    })

    it('deve exibir apenas Ativar quando todos os selecionados estão inativos', () => {
      setOwners([
        { id: 'owner-1', name: 'Empresa A', state: 'inactive' },
        { id: 'owner-2', name: 'Empresa B', state: 'inactive' }
      ])
      renderComponent()
      fireEvent.click(screen.getByTestId('action-Selecionar todas'))
      expect(screen.getByTestId('action-Ativar (2)')).toBeInTheDocument()
      expect(screen.queryByTestId('action-Excluir (2)')).not.toBeInTheDocument()
    })

    it('não deve exibir Ativar nem Excluir para seleção com estados mistos', () => {
      setOwners([
        { id: 'owner-1', name: 'Empresa A', state: 'active' },
        { id: 'owner-2', name: 'Empresa B', state: 'inactive' }
      ])
      renderComponent()
      fireEvent.click(screen.getByTestId('action-Selecionar todas'))
      expect(screen.queryByTestId('action-Ativar (2)')).not.toBeInTheDocument()
      expect(screen.queryByTestId('action-Excluir (2)')).not.toBeInTheDocument()
    })

    it('deve abrir modal de confirmação de exclusão', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('action-Selecionar todas'))
      fireEvent.click(screen.getByTestId('action-Excluir (2)'))
      expect(screen.getByTestId('modal')).toBeInTheDocument()
      expect(screen.getByText('Excluir Empresas')).toBeInTheDocument()
    })

    it('deve chamar deleteOwners com os ids selecionados ao confirmar', async () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('action-Selecionar todas'))
      fireEvent.click(screen.getByTestId('action-Excluir (2)'))
      fireEvent.click(screen.getByTestId('modal-confirm'))

      await waitFor(() => {
        expect(mockDeleteOwners).toHaveBeenCalledWith(['owner-1', 'owner-2'])
      })
      await waitFor(() => {
        expect(mockGetSelfStorageOwners).toHaveBeenCalled()
      })
    })

    it('deve abrir modal e chamar activateOwners ao confirmar ativação', async () => {
      setOwners([
        { id: 'owner-1', name: 'Empresa A', state: 'inactive' },
        { id: 'owner-2', name: 'Empresa B', state: 'inactive' }
      ])
      renderComponent()
      fireEvent.click(screen.getByTestId('action-Selecionar todas'))
      fireEvent.click(screen.getByTestId('action-Ativar (2)'))
      expect(screen.getByText('Ativar Empresas')).toBeInTheDocument()

      fireEvent.click(screen.getByTestId('modal-confirm'))
      await waitFor(() => {
        expect(mockActivateOwners).toHaveBeenCalledWith(['owner-1', 'owner-2'])
      })
    })

    it('deve fechar o modal ao cancelar sem chamar o serviço', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('action-Selecionar todas'))
      fireEvent.click(screen.getByTestId('action-Excluir (2)'))
      fireEvent.click(screen.getByTestId('modal-close'))
      expect(screen.queryByTestId('modal')).not.toBeInTheDocument()
      expect(mockDeleteOwners).not.toHaveBeenCalled()
    })
  })

  describe('Seleção em lote (gvowner)', () => {
    it('não deve exibir as ações de seleção para gvowner', () => {
      setAccountType('gvowner')
      renderComponent()
      expect(screen.queryByTestId('action-Selecionar todas')).not.toBeInTheDocument()
    })
  })
})
