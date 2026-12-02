/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import { AgentsList } from '../list'
import { useGetAgentsService } from '../services'
import {
  useServicesCondoAdmin,
  useServicesCondoContext,
} from '../../helpers/condo-context'
import { useListingFilters } from '@/contexts/filters-context'
import { useLoginStore } from '@/store'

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
      <div data-testid="breadcrumbs">
        {contentHeader?.breadcrumbs?.join(' / ')}
      </div>
      {children}
    </div>
  ),
  PageContent: ({ children }: any) => <div>{children}</div>,
}))

jest.mock('@/components/common', () => ({
  AddItemButton: ({ onClick, label, permission }: any) => (
    <button
      data-testid={`add-button-${label}`}
      data-permission={permission?.join(',')}
      onClick={onClick}
    >
      {label}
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
  RefreshButton: ({ onClick, loading }: any) => (
    <button
      data-testid="refresh-button"
      data-loading={loading}
      onClick={onClick}
    >
      Refresh
    </button>
  ),
  Search: ({ filters, filterPills }: any) => (
    <div
      data-testid="search"
      data-filters={filters}
      data-pills={(filterPills?.options ?? [])
        .map((option: any) => option.label)
        .join(',')}
    />
  ),
}))

jest.mock('../components', () => ({
  AgentCard: ({ data, refetch }: any) => (
    <button
      data-testid={`agent-card-${data.id}`}
      data-is-admin={String(data.isAdmin)}
      onClick={() => refetch()}
    >
      {data.agentName}
    </button>
  ),
}))

jest.mock('@/contexts/filters-context', () => ({
  useListingFilters: jest.fn(),
}))

jest.mock('@/store/login.store', () => ({
  useLoginStore: jest.fn(),
}))

jest.mock('../services', () => ({
  useGetAgentsService: jest.fn(),
}))

jest.mock('../../helpers/condo-context', () => ({
  useServicesCondoAdmin: jest.fn(),
  useServicesCondoContext: jest.fn(),
}))

const mockGetAgents = jest.fn()

const mockAgents = [
  {
    id: 'agent-1',
    condoId: 'condo-1',
    condoName: 'CONDOMÍNIO ALFA',
    agentName: 'Maria Souza',
    docType: 'CPF',
    document: '12345678909',
    phone: '5511999998888',
    state: 'active',
  },
  {
    id: 'agent-2',
    condoId: 'condo-1',
    condoName: 'CONDOMÍNIO ALFA',
    agentName: 'João Lima',
    docType: 'CPF',
    document: '98765432100',
    phone: '5511988887777',
    state: 'active',
  },
]

const setSession = (session: Record<string, unknown>) => {
  ;(useLoginStore as unknown as jest.Mock).mockReturnValue(session)
}

const setAgents = (overrides: Record<string, unknown> = {}) => {
  ;(useGetAgentsService as jest.Mock).mockReturnValue({
    agentsData: mockAgents,
    agentsInfo: { total: 2, offset: 0, limit: 10 },
    getAgents: mockGetAgents,
    loadingAgents: false,
    refreshingAgents: false,
    ...overrides,
  })
}

const setAdmin = (adminData: unknown, loadingAdmin = false) => {
  ;(useServicesCondoAdmin as jest.Mock).mockReturnValue({
    adminData,
    loadingAdmin,
  })
}

const setCondoName = (condoName: string) => {
  ;(useServicesCondoContext as jest.Mock).mockReturnValue({ condoName })
}

const renderComponent = () =>
  render(
    <BrowserRouter>
      <AgentsList />
    </BrowserRouter>,
  )

beforeEach(() => {
  jest.clearAllMocks()
  ;(useListingFilters as jest.Mock).mockReturnValue({
    activeFilters: { offset: 0, limit: 10 },
  })
  setSession({
    currentAccount: { type: 'backoffice', profile: 'devops' },
    user: { id: 'user-9' },
  })
  setAdmin({ userId: 'user-1' })
  setAgents()
  setCondoName('Condomínio Alfa')
})

describe('AgentsList', () => {
  it('deve renderizar o título da tela', () => {
    renderComponent()
    expect(screen.getByText('Agentes')).toBeInTheDocument()
  })

  it('deve exibir o condomínio da listagem no breadcrumb', () => {
    renderComponent()
    expect(screen.getByTestId('breadcrumbs')).toHaveTextContent(
      'Condomínios / Condomínio Alfa',
    )
  })

  it('deve exibir o condomínio no breadcrumb mesmo com a lista vazia', () => {
    setAgents({ agentsData: [] })
    renderComponent()
    expect(screen.getByTestId('breadcrumbs')).toHaveTextContent(
      'Condomínios / Condomínio Alfa',
    )
  })

  it('deve manter só "Condomínios" enquanto o condomínio não chega', () => {
    setCondoName('')
    renderComponent()
    expect(screen.getByTestId('breadcrumbs')).toHaveTextContent(/^Condomínios$/)
  })

  it('deve buscar os agentes do condomínio da rota', () => {
    renderComponent()
    expect(useGetAgentsService).toHaveBeenCalledWith(
      { offset: 0, limit: 10 },
      undefined,
      'condo-1',
    )
  })

  it('deve renderizar um card por agente', () => {
    renderComponent()
    expect(screen.getByTestId('card-count')).toHaveTextContent('2')
    expect(screen.getByTestId('agent-card-agent-1')).toBeInTheDocument()
    expect(screen.getByTestId('agent-card-agent-2')).toBeInTheDocument()
  })

  it('deve repassar o total da paginação', () => {
    renderComponent()
    expect(screen.getByTestId('card-list')).toHaveAttribute('data-total', '2')
  })

  it('deve renderizar a listagem vazia sem quebrar', () => {
    setAgents({ agentsData: undefined, agentsInfo: undefined })
    renderComponent()
    expect(screen.getByTestId('card-count')).toHaveTextContent('0')
  })

  it('deve exibir o skeleton enquanto os agentes carregam', () => {
    setAgents({ loadingAgents: true })
    renderComponent()
    expect(screen.getByTestId('cards-loading')).toBeInTheDocument()
  })

  it('deve exibir o skeleton enquanto o administrador carrega', () => {
    setAdmin(undefined, true)
    renderComponent()
    expect(screen.getByTestId('cards-loading')).toBeInTheDocument()
  })

  it('deve marcar o agente como administrador quando o usuário logado é o admin', () => {
    setSession({ currentAccount: { type: 'condo' }, user: { id: 'user-1' } })
    renderComponent()
    expect(screen.getByTestId('agent-card-agent-1')).toHaveAttribute(
      'data-is-admin',
      'true',
    )
  })

  it('não deve marcar como administrador quem não é o admin do condomínio', () => {
    renderComponent()
    expect(screen.getByTestId('agent-card-agent-1')).toHaveAttribute(
      'data-is-admin',
      'false',
    )
  })

  it('não deve marcar como administrador sem usuário na sessão', () => {
    setSession({ currentAccount: { type: 'condo' }, user: undefined })
    renderComponent()
    expect(screen.getByTestId('agent-card-agent-1')).toHaveAttribute(
      'data-is-admin',
      'false',
    )
  })

  it('deve rebuscar ao clicar em atualizar', () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('refresh-button'))
    expect(mockGetAgents).toHaveBeenCalledTimes(1)
  })

  it('deve marcar o botão de atualizar durante a revalidação', () => {
    setAgents({ refreshingAgents: true })
    renderComponent()
    expect(screen.getByTestId('refresh-button')).toHaveAttribute(
      'data-loading',
      'true',
    )
  })

  it('deve passar o refetch para o card', () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('agent-card-agent-1'))
    expect(mockGetAgents).toHaveBeenCalledTimes(1)
  })

  it('deve registrar a busca da tela de agentes', () => {
    renderComponent()
    expect(screen.getByTestId('search')).toHaveAttribute(
      'data-filters',
      'CONDO_AGENTS',
    )
  })

  it('deve oferecer as pílulas de estado na busca', () => {
    renderComponent()
    expect(screen.getByTestId('search')).toHaveAttribute(
      'data-pills',
      'Ativos,Inativos,Bloqueados',
    )
  })

  it('deve exibir as inclusões para o devops do backoffice', () => {
    setAgents({ agentsData: [{ ...mockAgents[0], masterAdmin: true }] })
    renderComponent()
    expect(screen.getByTestId('add-button-+ Agente')).toBeInTheDocument()
    expect(screen.getByTestId('add-button-+ Telefone')).toBeInTheDocument()
  })

  it('deve exibir as inclusões para o suporte sem administrador master', () => {
    setSession({
      currentAccount: { type: 'backoffice', profile: 'suporte' },
      user: { id: 'user-9' },
    })
    renderComponent()
    expect(screen.getByTestId('add-button-+ Agente')).toBeInTheDocument()
    expect(screen.getByTestId('add-button-+ Telefone')).toBeInTheDocument()
  })

  it('deve exibir as inclusões do suporte sem administrador master mesmo sem agente ativo', () => {
    setSession({
      currentAccount: { type: 'backoffice', profile: 'suporte' },
      user: { id: 'user-9' },
    })
    setAgents({ agentsData: [{ ...mockAgents[0], state: 'inactive' }] })
    renderComponent()
    expect(screen.getByTestId('add-button-+ Agente')).toBeInTheDocument()
    expect(screen.getByTestId('add-button-+ Telefone')).toBeInTheDocument()
  })

  it('deve esconder as inclusões do suporte quando há administrador master', () => {
    setSession({
      currentAccount: { type: 'backoffice', profile: 'suporte' },
      user: { id: 'user-9' },
    })
    setAgents({ agentsData: [{ ...mockAgents[0], masterAdmin: true }] })
    renderComponent()
    expect(screen.queryByTestId('add-button-+ Agente')).not.toBeInTheDocument()
    expect(
      screen.queryByTestId('add-button-+ Telefone'),
    ).not.toBeInTheDocument()
  })

  it('deve esconder as inclusões dos demais perfis do backoffice', () => {
    setSession({
      currentAccount: { type: 'backoffice', profile: 'comercial' },
      user: { id: 'user-9' },
    })
    renderComponent()
    expect(screen.queryByTestId('add-button-+ Agente')).not.toBeInTheDocument()
  })

  it('deve exibir as inclusões para o administrador do condomínio', () => {
    setSession({ currentAccount: { type: 'condo' }, user: { id: 'user-1' } })
    renderComponent()
    expect(screen.getByTestId('add-button-+ Agente')).toBeInTheDocument()
  })

  it('deve esconder as inclusões de quem não administra o condomínio', () => {
    setSession({ currentAccount: { type: 'condo' }, user: { id: 'user-9' } })
    renderComponent()
    expect(screen.queryByTestId('add-button-+ Agente')).not.toBeInTheDocument()
    expect(
      screen.queryByTestId('add-button-+ Telefone'),
    ).not.toBeInTheDocument()
  })

  it('deve restringir as inclusões ao backoffice e ao gestor do condomínio', () => {
    renderComponent()
    expect(screen.getByTestId('add-button-+ Agente')).toHaveAttribute(
      'data-permission',
      'backoffice,condomanager',
    )
  })

  it('deve navegar para a inclusão de agente do condomínio', () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('add-button-+ Agente'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/condominiums/agents/add/condo-1',
      { state: { from: '/condominiums/lista?offset=20' } },
    )
  })

  it('deve navegar para a inclusão de telefone do condomínio', () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('add-button-+ Telefone'))
    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/condominiums/agents/phone/condo-1',
      { state: { from: '/condominiums/lista?offset=20' } },
    )
  })
})
