/* eslint-disable @typescript-eslint/no-explicit-any */

import { act, fireEvent, render, screen } from '@testing-library/react'
import { AgentCard } from '../components/agent-card'
import { useAgentsActions } from '../services'
import { useLoginStore } from '@/store'
import type { INewAgentResponse } from '../../types'

jest.mock('@/components/common', () => ({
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
      <div data-testid="block-modal" data-loading={loading}>
        <span data-testid="block-modal-text">{text}</span>
        <button data-testid="block-confirm" onClick={onConfirm}>
          {confirmText}
        </button>
        <button data-testid="block-close" onClick={onClose}>
          Cancelar
        </button>
        <span>{title}</span>
      </div>
    ) : null,
  Tooltip: ({ text, children }: any) => (
    <span data-testid={`tooltip-${text}`}>{children}</span>
  ),
}))

jest.mock('@/components/form', () => ({
  Switch: ({ checked, onCheck }: any) => (
    <button
      data-testid="switch"
      data-checked={String(checked)}
      onClick={onCheck}
    >
      switch
    </button>
  ),
}))

jest.mock('../components/context-menu', () => ({
  AgentsContextMenu: ({ id, masterAdmin }: any) => (
    <div
      data-testid="context-menu"
      data-agent={id}
      data-master={String(masterAdmin)}
    />
  ),
}))

jest.mock('@/store/login.store', () => ({
  useLoginStore: jest.fn(),
}))

jest.mock('../services', () => ({
  useAgentsActions: jest.fn(),
}))

jest.mock('@/theme', () => ({
  useTheme: () => ({
    theme: {
      text: { primary: '#111', opacity: '#666', error: '#a00' },
      background: { primary: '#fff' },
      border: { secondary: '#ccc' },
      decoration: { main: '#FF6500', opacity: '#ffe3d1' },
    },
  }),
}))

const mockPostAgentHandler = jest.fn(() => Promise.resolve())
const mockRefetch = jest.fn()
const mockPatch = jest.fn()

const baseAgent = {
  id: 'agent-1',
  condoId: 'condo-1',
  agentName: 'Maria Souza',
  profileName: 'Portaria',
  docType: 'CPF',
  document: '12345678909',
  phone: '5511999998888',
  masterAdmin: false,
  disabled: false,
  useManagementApp: false,
  useSupport: false,
} as unknown as INewAgentResponse

const setAccountType = (type: string) => {
  ;(useLoginStore as unknown as jest.Mock).mockReturnValue({
    currentAccount: { type },
  })
}

const renderCard = (
  data: Partial<INewAgentResponse & { isAdmin?: boolean }> = {},
) =>
  render(
    <AgentCard
      data={{ ...baseAgent, ...data } as any}
      refetch={mockRefetch}
      onPatch={mockPatch}
    />,
  )

const switches = () => screen.getAllByTestId('switch')
const appSwitch = () => switches()[0]
const supportSwitch = () => switches()[1]
const blockSwitch = () => switches()[2]

beforeEach(() => {
  jest.clearAllMocks()
  setAccountType('backoffice')
  ;(useAgentsActions as jest.Mock).mockReturnValue({
    postAgentHandler: mockPostAgentHandler,
    loadingHandler: false,
  })
})

describe('AgentCard — apresentação', () => {
  it('deve exibir o nome e o perfil do agente', () => {
    renderCard()
    expect(screen.getByText('Maria Souza')).toBeInTheDocument()
    expect(screen.getByText('Portaria')).toBeInTheDocument()
  })

  it('deve exibir o documento formatado com o tipo', () => {
    renderCard()
    expect(screen.getByText('CPF: 123.456.789-09')).toBeInTheDocument()
  })

  it('deve exibir o telefone formatado', () => {
    renderCard()
    expect(screen.getByText('11 99999 8888')).toBeInTheDocument()
  })

  it('deve marcar o administrador do condomínio', () => {
    renderCard({ masterAdmin: true })
    expect(screen.getByTestId('tooltip-Administrador')).toBeInTheDocument()
  })

  it('não deve marcar como administrador o agente comum', () => {
    renderCard()
    expect(
      screen.queryByTestId('tooltip-Administrador'),
    ).not.toBeInTheDocument()
  })

  it('deve sinalizar o agente bloqueado', () => {
    renderCard({ disabled: true })
    expect(screen.getByTestId('tooltip-Bloqueado')).toBeInTheDocument()
  })

  it('deve refletir o estado dos três interruptores', () => {
    renderCard({ useManagementApp: true, useSupport: false, disabled: true })
    expect(appSwitch()).toHaveAttribute('data-checked', 'true')
    expect(supportSwitch()).toHaveAttribute('data-checked', 'false')
    expect(blockSwitch()).toHaveAttribute('data-checked', 'true')
  })
})

describe('AgentCard — menu de ações', () => {
  it('deve exibir o menu para o backoffice', () => {
    renderCard()
    expect(screen.getByTestId('context-menu')).toBeInTheDocument()
  })

  it('deve exibir o menu para o administrador do condomínio', () => {
    setAccountType('condo')
    renderCard({ isAdmin: true } as any)
    expect(screen.getByTestId('context-menu')).toBeInTheDocument()
  })

  it('deve esconder o menu dos demais agentes', () => {
    setAccountType('condo')
    renderCard()
    expect(screen.queryByTestId('context-menu')).not.toBeInTheDocument()
  })
})

describe('AgentCard — App Gestão e suporte', () => {
  it('deve habilitar o App Gestão do agente', async () => {
    renderCard()
    fireEvent.click(appSwitch())

    expect(mockPostAgentHandler).toHaveBeenCalledWith({
      endpoint: 'app',
      action: 'use',
      manager: 'agent-1',
      condo: 'condo-1',
    })
    await act(async () => {})
  })

  it('deve revogar o App Gestão já habilitado', async () => {
    renderCard({ useManagementApp: true })
    fireEvent.click(appSwitch())

    expect(mockPostAgentHandler).toHaveBeenCalledWith(
      expect.objectContaining({ endpoint: 'app', action: 'revoke' }),
    )
    await act(async () => {})
  })

  it('deve habilitar o acesso ao suporte', async () => {
    renderCard()
    fireEvent.click(supportSwitch())

    expect(mockPostAgentHandler).toHaveBeenCalledWith(
      expect.objectContaining({ endpoint: 'support', action: 'use' }),
    )
    await act(async () => {})
  })

  it('deve atualizar o suporte no cache sem rebuscar a listagem', async () => {
    renderCard()
    fireEvent.click(supportSwitch())
    await act(async () => {})
    expect(mockPatch).toHaveBeenCalledWith('agent-1', { useSupport: true })
    expect(mockRefetch).not.toHaveBeenCalled()
  })

  it('deve atualizar o App Gestão no cache sem rebuscar a listagem', async () => {
    renderCard({ useManagementApp: true })
    fireEvent.click(appSwitch())
    await act(async () => {})
    expect(mockPatch).toHaveBeenCalledWith('agent-1', {
      useManagementApp: false,
    })
    expect(mockRefetch).not.toHaveBeenCalled()
  })
})

describe('AgentCard — bloqueio', () => {
  it('deve pedir confirmação antes de bloquear', () => {
    renderCard()
    fireEvent.click(blockSwitch())

    expect(screen.getByTestId('block-modal')).toBeInTheDocument()
    expect(mockPostAgentHandler).not.toHaveBeenCalled()
  })

  it('deve citar o agente na confirmação do bloqueio', () => {
    renderCard()
    fireEvent.click(blockSwitch())
    expect(screen.getByTestId('block-modal-text')).toHaveTextContent(
      'Confirma o bloqueio de Maria Souza?',
    )
  })

  it('deve bloquear o agente ao confirmar', async () => {
    renderCard()
    fireEvent.click(blockSwitch())
    fireEvent.click(screen.getByTestId('block-confirm'))

    expect(mockPostAgentHandler).toHaveBeenCalledWith(
      expect.objectContaining({ endpoint: 'block', action: 'block' }),
    )
    await act(async () => {})
  })

  it('deve fechar a confirmação ao bloquear', async () => {
    renderCard()
    fireEvent.click(blockSwitch())
    fireEvent.click(screen.getByTestId('block-confirm'))
    await act(async () => {})
    expect(screen.queryByTestId('block-modal')).not.toBeInTheDocument()
  })

  it('deve cancelar o bloqueio sem chamar o serviço', () => {
    renderCard()
    fireEvent.click(blockSwitch())
    fireEvent.click(screen.getByTestId('block-close'))

    expect(mockPostAgentHandler).not.toHaveBeenCalled()
    expect(screen.queryByTestId('block-modal')).not.toBeInTheDocument()
  })

  it('deve desbloquear direto, sem confirmação', async () => {
    renderCard({ disabled: true })
    fireEvent.click(blockSwitch())

    expect(screen.queryByTestId('block-modal')).not.toBeInTheDocument()
    expect(mockPostAgentHandler).toHaveBeenCalledWith(
      expect.objectContaining({ endpoint: 'block', action: 'unblock' }),
    )
    await act(async () => {})
  })

  it('deve rebuscar a listagem após o bloqueio', async () => {
    renderCard({ disabled: true })
    fireEvent.click(blockSwitch())
    await act(async () => {})
    expect(mockRefetch).toHaveBeenCalledTimes(1)
    expect(mockPatch).not.toHaveBeenCalled()
  })
})
