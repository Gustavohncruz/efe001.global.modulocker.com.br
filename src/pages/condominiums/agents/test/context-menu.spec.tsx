/* eslint-disable @typescript-eslint/no-explicit-any */

import { act, fireEvent, render, screen } from '@testing-library/react'
import { AgentsContextMenu } from '../components/context-menu'
import { useAgentsActions } from '../services'

const mockNavigate = jest.fn()

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useLocation: () => ({ pathname: '/condominiums/lista', search: '?offset=20' }),
}))

jest.mock('@/components/common', () => ({
  Modal: ({ open, text, confirmText, onConfirm, onClose, loading }: any) =>
    open ? (
      <div data-testid="delete-modal" data-loading={loading}>
        <span>{text}</span>
        <button data-testid="delete-confirm" onClick={onConfirm}>
          {confirmText}
        </button>
        <button data-testid="delete-close" onClick={onClose}>
          Cancelar
        </button>
      </div>
    ) : null,
  RowOptions: ({ items }: any) => (
    <div data-testid="row-options" data-count={items.length}>
      {items.map((item: any, i: number) => (
        <button key={i} data-testid={`option-${item.label}`} onClick={item.fn}>
          {item.label}
        </button>
      ))}
    </div>
  ),
}))

let mockAccountType = 'backoffice'

jest.mock('@/store', () => ({
  useLoginStore: () => ({ currentAccount: { type: mockAccountType } }),
}))

jest.mock('../services', () => ({
  useAgentsActions: jest.fn(),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) },
}))

const mockDeleteAgent = jest.fn(() => Promise.resolve())
const mockActivateAgent = jest.fn(() => Promise.resolve())
const mockRefetch = jest.fn()

const renderMenu = (masterAdmin = false, state = 'active') =>
  render(
    <AgentsContextMenu
      id="agent-1"
      masterAdmin={masterAdmin}
      condoId="condo-1"
      state={state}
      refetch={mockRefetch}
    />,
  )

beforeEach(() => {
  jest.clearAllMocks()
  mockAccountType = 'backoffice'
  ;(useAgentsActions as jest.Mock).mockReturnValue({
    deleteAgent: mockDeleteAgent,
    loadingDelete: false,
    postAgentActivate: mockActivateAgent,
    loadingActivate: false
  })
})

describe('AgentsContextMenu', () => {
  it('deve navegar para a edição do agente', () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Editar'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/condominiums/agents/edit/agent-1',
      { state: { from: '/condominiums/lista?offset=20' } },
    )
  })

  it('deve oferecer a inativação do agente ativo', () => {
    renderMenu()
    expect(screen.getByTestId('row-options')).toHaveAttribute('data-count', '2')
    expect(screen.getByTestId('option-Inativar')).toBeInTheDocument()
  })

  it('deve oferecer a ativação do agente inativo', () => {
    renderMenu(false, 'inactive')
    expect(screen.queryByTestId('option-Inativar')).not.toBeInTheDocument()
    expect(screen.getByTestId('option-Ativar')).toBeInTheDocument()
  })

  it('deve avisar que o agente volta bloqueado ao ativar', () => {
    renderMenu(false, 'inactive')
    fireEvent.click(screen.getByTestId('option-Ativar'))

    expect(screen.getByTestId('delete-modal')).toHaveTextContent(
      /voltará bloqueado/i,
    )
  })

  it('deve ativar o agente inativo ao confirmar', async () => {
    renderMenu(false, 'inactive')
    fireEvent.click(screen.getByTestId('option-Ativar'))
    fireEvent.click(screen.getByTestId('delete-confirm'))
    await act(async () => {})

    expect(mockActivateAgent).toHaveBeenCalledWith('agent-1')
    expect(mockDeleteAgent).not.toHaveBeenCalled()
  })

  it('deve trocar a inativação pela troca de admin. no administrador', () => {
    renderMenu(true)
    expect(screen.queryByTestId('option-Inativar')).not.toBeInTheDocument()
    expect(screen.getByTestId('option-Trocar Admin.')).toBeInTheDocument()
  })

  it('não deve mostrar a troca de admin. para conta que não é backoffice', () => {
    mockAccountType = 'condominium'
    renderMenu(true)
    expect(screen.queryByTestId('option-Trocar Admin.')).not.toBeInTheDocument()
    expect(screen.queryByTestId('option-Inativar')).not.toBeInTheDocument()
    expect(screen.getByTestId('row-options')).toHaveAttribute('data-count', '1')
  })

  it('deve navegar para a troca de administrador do condomínio', () => {
    renderMenu(true)
    fireEvent.click(screen.getByTestId('option-Trocar Admin.'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/condominiums/agents/change-admin/condo-1',
      { state: { from: '/condominiums/lista?offset=20' } },
    )
  })

  it('deve pedir confirmação antes de inativar', () => {
    renderMenu()
    expect(screen.queryByTestId('delete-modal')).not.toBeInTheDocument()

    fireEvent.click(screen.getByTestId('option-Inativar'))
    expect(screen.getByTestId('delete-modal')).toBeInTheDocument()
  })

  it('deve inativar o agente ao confirmar', async () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Inativar'))
    fireEvent.click(screen.getByTestId('delete-confirm'))
    await act(async () => {})

    expect(mockDeleteAgent).toHaveBeenCalledWith('agent-1')
  })

  it('deve fechar o modal e rebuscar após inativar', async () => {
    jest.useFakeTimers()
    try {
      renderMenu()
      fireEvent.click(screen.getByTestId('option-Inativar'))
      fireEvent.click(screen.getByTestId('delete-confirm'))
      await act(async () => {})

      expect(screen.queryByTestId('delete-modal')).not.toBeInTheDocument()
      expect(mockRefetch).not.toHaveBeenCalled()

      act(() => {
        jest.advanceTimersByTime(850)
      })
      expect(mockRefetch).toHaveBeenCalledTimes(1)
    } finally {
      jest.useRealTimers()
    }
  })

  it('deve cancelar a inativação sem chamar o serviço', () => {
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Inativar'))
    fireEvent.click(screen.getByTestId('delete-close'))

    expect(mockDeleteAgent).not.toHaveBeenCalled()
    expect(screen.queryByTestId('delete-modal')).not.toBeInTheDocument()
  })

  it('deve travar o modal durante a inativação', () => {
    ;(useAgentsActions as jest.Mock).mockReturnValue({
      deleteAgent: mockDeleteAgent,
      loadingDelete: true,
      postAgentActivate: mockActivateAgent,
      loadingActivate: false,
    })
    renderMenu()
    fireEvent.click(screen.getByTestId('option-Inativar'))
    expect(screen.getByTestId('delete-modal')).toHaveAttribute(
      'data-loading',
      'true',
    )
  })
})
