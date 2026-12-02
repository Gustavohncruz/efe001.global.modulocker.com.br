/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { act, fireEvent, render, screen } from '@testing-library/react'
import AgentsChangeAdmin from '../change-admin'
import {
  useChangeAdmin,
  useGetAgentByIdService,
  useGetAgentsService,
} from '../services'
import { useServicesCondoAdmin } from '../../helpers/condo-context'
import type { INewAgentResponse } from '../../types'

const mockNavigate = jest.fn()

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useLocation: () => ({ pathname: '/condominiums/lista', search: '?offset=20' }),
  useParams: () => ({ condominiumId: 'condo-1' }),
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
  AddItemButton: ({ onClick, label, permission }: any) => (
    <button
      data-testid="invite-button"
      data-permission={permission?.join(',')}
      onClick={onClick}
    >
      {label}
    </button>
  ),
  Modal: ({ open, text, confirmText, onConfirm, onClose, loading }: any) =>
    open ? (
      <div data-testid="confirm-modal" data-loading={loading}>
        <span data-testid="confirm-text">{text}</span>
        <button data-testid="confirm-transfer" onClick={onConfirm}>
          {confirmText}
        </button>
        <button data-testid="close-transfer" onClick={onClose}>
          Cancelar
        </button>
      </div>
    ) : null,
}))

jest.mock('@/components/form', () => ({
  Button: ({ label, onClick, disabled }: any) => (
    <button data-testid="confirm-button" disabled={disabled} onClick={onClick}>
      {label}
    </button>
  ),
}))

jest.mock('../components', () => ({
  AdminTransferPanel: ({
    currentAdmin,
    currentAdminPhone,
    options,
    loading,
    value,
    onChange,
    detail,
  }: any) => (
    <div data-testid="transfer-panel" data-loading={loading}>
      <span data-testid="current-admin">{currentAdmin?.name}</span>
      <span data-testid="current-phone">{currentAdminPhone}</span>
      <span data-testid="options">
        {options.map((option: any) => option.label).join('|')}
      </span>
      <span data-testid="selected">{value}</span>
      <span data-testid="detail-name">{detail?.name ?? ''}</span>
      {options.map((option: any) => (
        <button
          key={option.value}
          data-testid={`select-${option.value}`}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  ),
}))

jest.mock('../services', () => ({
  useChangeAdmin: jest.fn(),
  useGetAgentByIdService: jest.fn(),
  useGetAgentsService: jest.fn(),
}))

jest.mock('../../helpers/condo-context', () => ({
  useServicesCondoAdmin: jest.fn(),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) },
}))

const mockChangeAdmin = jest.fn(() => Promise.resolve())

const eligible = {
  id: 'agent-2',
  condoId: 'condo-1',
  agentName: 'João Lima',
  profileName: 'Portaria',
  docType: 'CPF',
  document: '12345678909',
  phone: '5511988887777',
  masterAdmin: false,
  disabled: false,
  useManagementApp: true,
  useSupport: true,
} as unknown as INewAgentResponse

const setAgents = (
  agentsData: INewAgentResponse[] = [eligible],
  loadingAgents = false,
) => {
  ;(useGetAgentsService as jest.Mock).mockReturnValue({
    agentsData,
    loadingAgents,
  })
}

const setSelectedAgent = (agent?: INewAgentResponse, loadingAgent = false) => {
  ;(useGetAgentByIdService as jest.Mock).mockReturnValue({
    agent,
    loadingAgent,
  })
}

const renderComponent = () =>
  render(
    <BrowserRouter>
      <AgentsChangeAdmin />
    </BrowserRouter>,
  )

const selectNewAdmin = () =>
  fireEvent.click(screen.getByTestId('select-agent-2'))

beforeEach(() => {
  jest.clearAllMocks()
  ;(useServicesCondoAdmin as jest.Mock).mockReturnValue({
    adminData: {
      userId: 'user-1',
      name: 'Maria Souza',
      phone: '5511999998888',
    },
    loadingAdmin: false,
  })
  setAgents()
  setSelectedAgent(eligible)
  ;(useChangeAdmin as jest.Mock).mockReturnValue({
    changeAdmin: mockChangeAdmin,
    loadingChangeAdmin: false,
  })
})

describe('AgentsChangeAdmin', () => {
  it('deve renderizar o título da transferência', () => {
    renderComponent()
    expect(
      screen.getByText('Transferência de Administrador'),
    ).toBeInTheDocument()
  })

  it('deve exibir o administrador atual com o telefone formatado', () => {
    renderComponent()
    expect(screen.getByTestId('current-admin')).toHaveTextContent('Maria Souza')
    expect(screen.getByTestId('current-phone')).toHaveTextContent(
      '11 99999 8888',
    )
  })

  it('deve buscar todos os agentes do condomínio de uma vez', () => {
    renderComponent()
    expect(useGetAgentsService).toHaveBeenCalledWith(
      { offset: 0, limit: 9999 },
      undefined,
      'condo-1',
    )
  })

  it('deve oferecer apenas os agentes elegíveis', () => {
    setAgents([
      eligible,
      { ...eligible, id: 'agent-3', disabled: true } as INewAgentResponse,
    ])
    renderComponent()
    expect(screen.getByTestId('options')).toHaveTextContent(
      'João Lima - (11 98888 7777)',
    )
    expect(screen.queryByTestId('select-agent-3')).not.toBeInTheDocument()
  })

  it('não deve exibir detalhes antes de escolher o novo administrador', () => {
    renderComponent()
    expect(screen.getByTestId('detail-name')).toHaveTextContent('')
  })

  it('deve exibir os detalhes do administrador escolhido', () => {
    renderComponent()
    selectNewAdmin()
    expect(screen.getByTestId('selected')).toHaveTextContent('agent-2')
    expect(screen.getByTestId('detail-name')).toHaveTextContent('João Lima')
  })

  it('deve manter a confirmação desabilitada sem escolha', () => {
    renderComponent()
    expect(screen.getByTestId('confirm-button')).toBeDisabled()
  })

  it('deve habilitar a confirmação após a escolha', () => {
    renderComponent()
    selectNewAdmin()
    expect(screen.getByTestId('confirm-button')).not.toBeDisabled()
  })

  it('deve manter a confirmação desabilitada enquanto algo carrega', () => {
    setAgents([eligible], true)
    renderComponent()
    selectNewAdmin()
    expect(screen.getByTestId('confirm-button')).toBeDisabled()
  })

  it('deve pedir confirmação antes de transferir', () => {
    renderComponent()
    selectNewAdmin()
    fireEvent.click(screen.getByTestId('confirm-button'))

    expect(screen.getByTestId('confirm-modal')).toBeInTheDocument()
    expect(screen.getByTestId('confirm-text')).toHaveTextContent('JOÃO LIMA')
  })

  it('deve transferir a administração ao confirmar', async () => {
    renderComponent()
    selectNewAdmin()
    fireEvent.click(screen.getByTestId('confirm-button'))
    fireEvent.click(screen.getByTestId('confirm-transfer'))
    await act(async () => {})

    expect(mockChangeAdmin).toHaveBeenCalledWith({
      condoId: 'condo-1',
      newAdminId: 'agent-2',
    })
  })

  it('deve voltar para os agentes após transferir', async () => {
    renderComponent()
    selectNewAdmin()
    fireEvent.click(screen.getByTestId('confirm-button'))
    fireEvent.click(screen.getByTestId('confirm-transfer'))
    await act(async () => {})

    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/condominiums/agents/condo-1',
    )
  })

  it('deve cancelar a transferência sem chamar o serviço', () => {
    renderComponent()
    selectNewAdmin()
    fireEvent.click(screen.getByTestId('confirm-button'))
    fireEvent.click(screen.getByTestId('close-transfer'))

    expect(mockChangeAdmin).not.toHaveBeenCalled()
    expect(screen.queryByTestId('confirm-modal')).not.toBeInTheDocument()
  })

  it('deve restringir o convite ao backoffice', () => {
    renderComponent()
    expect(screen.getByTestId('invite-button')).toHaveAttribute(
      'data-permission',
      'backoffice',
    )
  })

  it('deve navegar para o convite de administrador', () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('invite-button'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/condominiums/agents/change-admin/invite/condo-1',
      { state: { from: '/condominiums/lista?offset=20' } },
    )
  })
})
