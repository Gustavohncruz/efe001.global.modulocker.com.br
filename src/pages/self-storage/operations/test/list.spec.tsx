/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { OperationsList } from '../list'
import { useGetOperationsService, useOperationsActions } from '../services'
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
  CustomTable: ({ data, loading, renderRowAction }: any) => (
    <div data-testid="custom-table">
      {loading && <span data-testid="table-loading">Carregando...</span>}
      <span data-testid="table-row-count">{data?.length ?? 0}</span>
      {(data ?? []).map((original: any) => (
        <div key={original.id} data-testid={`row-${original.id}`}>
          {renderRowAction?.({ original })}
        </div>
      ))}
    </div>
  ),
  Search: ({ filters }: any) => <div data-testid="search" data-filters={filters} />,
  AddItemButton: ({ onClick, permission }: any) => (
    <button
      data-testid="add-item-button"
      data-permission={(permission ?? []).join(',')}
      onClick={onClick}
    >
      Adicionar
    </button>
  ),
  RefreshButton: ({ onClick, loading }: any) => (
    <button data-testid="refresh-button" data-loading={loading} onClick={onClick}>
      Refresh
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
  OperationsContextMenu: ({ data }: any) => (
    <div data-testid={`context-menu-${data.id}`} />
  )
}))

jest.mock('@/contexts/filters-context', () => ({
  useListingFilters: () => ({ activeFilters: { limit: 20, offset: 0 } })
}))

jest.mock('@/services/filters', () => ({
  PageTitles: { GV_OPERATION: 'gv-operation' }
}))

jest.mock('../services', () => ({
  useGetOperationsService: jest.fn(),
  useOperationsActions: jest.fn()
}))

jest.mock('@/store/login.store', () => ({
  useLoginStore: jest.fn()
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) }
}))

const mockRefetchOperations = jest.fn()
const mockActivateOperation = jest.fn(() => Promise.resolve())
const mockDeleteOperation = jest.fn(() => Promise.resolve())

const mockOperations = [
  { id: 'op-1', name: 'Operação A', state: 'active' },
  { id: 'op-2', name: 'Operação B', state: 'active' }
]

const setAccountType = (type: string | undefined) => {
  ;(useLoginStore as jest.Mock).mockReturnValue({ currentAccount: { type } })
}

const setOperations = (operations: any[], extra: Record<string, unknown> = {}) => {
  ;(useGetOperationsService as jest.Mock).mockReturnValue({
    operationsData: operations,
    operationsInfo: { total: operations.length, limit: 20, offset: 0 },
    refetchOperations: mockRefetchOperations,
    loadingOperations: false,
    refreshingOperations: false,
    ...extra
  })
}

const renderComponent = () =>
  render(
    <BrowserRouter>
      <OperationsList />
    </BrowserRouter>
  )

beforeEach(() => {
  jest.clearAllMocks()
  setAccountType('backoffice')
  setOperations(mockOperations)
  ;(useOperationsActions as jest.Mock).mockReturnValue({
    activateOperation: mockActivateOperation,
    loadingActivate: false,
    deleteOperation: mockDeleteOperation,
    loadingDelete: false
  })
})

describe('OperationsList', () => {
  describe('Renderização', () => {
    it('deve renderizar busca, botão de adicionar, refresh e tabela', () => {
      renderComponent()
      expect(screen.getByTestId('search')).toBeInTheDocument()
      expect(screen.getByTestId('add-item-button')).toBeInTheDocument()
      expect(screen.getByTestId('refresh-button')).toBeInTheDocument()
      expect(screen.getByTestId('custom-table')).toBeInTheDocument()
    })

    it('deve usar os filtros da listagem de operações na busca', () => {
      renderComponent()
      expect(screen.getByTestId('search').getAttribute('data-filters')).toBe(
        'gv-operation'
      )
    })

    it('deve restringir o botão de adicionar ao backoffice', () => {
      renderComponent()
      expect(screen.getByTestId('add-item-button').getAttribute('data-permission')).toBe(
        'backoffice'
      )
    })

    it('deve exibir a quantidade de linhas vinda do serviço', () => {
      renderComponent()
      expect(screen.getByTestId('table-row-count').textContent).toBe('2')
    })

    it('deve tratar resposta sem dados como lista vazia', () => {
      setOperations([])
      ;(useGetOperationsService as jest.Mock).mockReturnValue({
        operationsData: undefined,
        operationsInfo: undefined,
        refetchOperations: mockRefetchOperations,
        loadingOperations: false,
        refreshingOperations: false
      })
      renderComponent()
      expect(screen.getByTestId('table-row-count').textContent).toBe('0')
    })

    it('deve exibir o skeleton da tabela enquanto carrega', () => {
      setOperations([], { loadingOperations: true })
      renderComponent()
      expect(screen.getByTestId('table-loading')).toBeInTheDocument()
    })

    it('deve girar apenas o refresh ao excluir, mantendo a lista na tela', () => {
      ;(useOperationsActions as jest.Mock).mockReturnValue({
        activateOperation: mockActivateOperation,
        loadingActivate: false,
        deleteOperation: mockDeleteOperation,
        loadingDelete: true
      })
      renderComponent()
      expect(screen.queryByTestId('table-loading')).not.toBeInTheDocument()
      expect(screen.getByTestId('refresh-button').getAttribute('data-loading')).toBe(
        'true'
      )
    })
  })

  describe('Menu de ações da linha', () => {
    it('deve exibir o menu apenas na operação ativa', () => {
      setOperations([
        { id: 'op-1', name: 'Operação A', state: 'active' },
        { id: 'op-2', name: 'Operação B', state: 'inactive' }
      ])
      renderComponent()
      expect(screen.getByTestId('context-menu-op-1')).toBeInTheDocument()
      expect(screen.queryByTestId('context-menu-op-2')).not.toBeInTheDocument()
    })
  })

  describe('Interações básicas', () => {
    it('deve navegar para "add" ao clicar em adicionar', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('add-item-button'))
      expect(mockNavigate).toHaveBeenCalledWith('add', { state: { from: '/' } })
    })

    it('deve chamar refetchOperations ao clicar em refresh', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('refresh-button'))
      expect(mockRefetchOperations).toHaveBeenCalled()
    })
  })

  describe('Seleção em lote (não-gvowner)', () => {
    it('deve exibir o botão de selecionar quando há dados', () => {
      renderComponent()
      expect(screen.getByTestId('action-Selecionar todas')).toBeInTheDocument()
    })

    it('deve exibir apenas Excluir quando todas as selecionadas estão ativas', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('action-Selecionar todas'))
      expect(screen.getByTestId('action-Excluir (2)')).toBeInTheDocument()
      expect(screen.queryByTestId('action-Ativar (2)')).not.toBeInTheDocument()
      expect(screen.getByTestId('action-Desmarcar todas')).toBeInTheDocument()
    })

    it('deve exibir apenas Ativar quando todas as selecionadas estão inativas', () => {
      setOperations([
        { id: 'op-1', name: 'Operação A', state: 'inactive' },
        { id: 'op-2', name: 'Operação B', state: 'inactive' }
      ])
      renderComponent()
      fireEvent.click(screen.getByTestId('action-Selecionar todas'))
      expect(screen.getByTestId('action-Ativar (2)')).toBeInTheDocument()
      expect(screen.queryByTestId('action-Excluir (2)')).not.toBeInTheDocument()
    })

    it('não deve exibir Ativar nem Excluir para seleção com estados mistos', () => {
      setOperations([
        { id: 'op-1', name: 'Operação A', state: 'active' },
        { id: 'op-2', name: 'Operação B', state: 'inactive' }
      ])
      renderComponent()
      fireEvent.click(screen.getByTestId('action-Selecionar todas'))
      expect(screen.queryByTestId('action-Ativar (2)')).not.toBeInTheDocument()
      expect(screen.queryByTestId('action-Excluir (2)')).not.toBeInTheDocument()
    })

    it('deve abrir modal de confirmação de exclusão no plural', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('action-Selecionar todas'))
      fireEvent.click(screen.getByTestId('action-Excluir (2)'))
      expect(screen.getByTestId('modal')).toBeInTheDocument()
      expect(screen.getByText('Excluir Operações')).toBeInTheDocument()
      expect(
        screen.getByText('Confirma a exclusão de 2 operações?')
      ).toBeInTheDocument()
    })

    it('deve usar o texto no singular com uma única operação selecionada', () => {
      setOperations([{ id: 'op-1', name: 'Operação A', state: 'active' }])
      renderComponent()
      fireEvent.click(screen.getByTestId('action-Selecionar todas'))
      fireEvent.click(screen.getByTestId('action-Excluir (1)'))
      expect(screen.getByText('Excluir Operação')).toBeInTheDocument()
      expect(screen.getByText('Confirma a exclusão da operação?')).toBeInTheDocument()
    })

    it('deve chamar deleteOperation com os ids selecionados ao confirmar', async () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('action-Selecionar todas'))
      fireEvent.click(screen.getByTestId('action-Excluir (2)'))
      fireEvent.click(screen.getByTestId('modal-confirm'))

      await waitFor(() => {
        expect(mockDeleteOperation).toHaveBeenCalledWith([
          { id: 'op-1' },
          { id: 'op-2' }
        ])
      })
      await waitFor(() => {
        expect(mockRefetchOperations).toHaveBeenCalled()
      })
    })

    it('deve abrir modal e chamar activateOperation ao confirmar ativação', async () => {
      setOperations([
        { id: 'op-1', name: 'Operação A', state: 'inactive' },
        { id: 'op-2', name: 'Operação B', state: 'inactive' }
      ])
      renderComponent()
      fireEvent.click(screen.getByTestId('action-Selecionar todas'))
      fireEvent.click(screen.getByTestId('action-Ativar (2)'))
      expect(screen.getByText('Ativar Operações')).toBeInTheDocument()

      fireEvent.click(screen.getByTestId('modal-confirm'))
      await waitFor(() => {
        expect(mockActivateOperation).toHaveBeenCalledWith([
          { id: 'op-1' },
          { id: 'op-2' }
        ])
      })
    })

    it('deve fechar o modal ao cancelar sem chamar o serviço', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('action-Selecionar todas'))
      fireEvent.click(screen.getByTestId('action-Excluir (2)'))
      fireEvent.click(screen.getByTestId('modal-close'))
      expect(screen.queryByTestId('modal')).not.toBeInTheDocument()
      expect(mockDeleteOperation).not.toHaveBeenCalled()
    })

    it('deve limpar a seleção depois de concluir a ação', async () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('action-Selecionar todas'))
      fireEvent.click(screen.getByTestId('action-Excluir (2)'))
      fireEvent.click(screen.getByTestId('modal-confirm'))

      await waitFor(() => {
        expect(screen.getByTestId('action-Selecionar todas')).toBeInTheDocument()
      })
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
