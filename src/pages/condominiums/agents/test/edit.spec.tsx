/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import AgentsEdit from '../edit'
import { useAgentForm, useGetAgentByIdService } from '../services'

const mockNavigate = jest.fn()

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useParams: () => ({ agentId: 'agent-1' }),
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

jest.mock('../components', () => ({
  FormAgent: ({ initialValues, onSubmit, condoId, loading }: any) => (
    <div data-testid="form-agent" data-condo={condoId} data-loading={loading}>
      <pre data-testid="initial-values">{JSON.stringify(initialValues)}</pre>
      <button
        data-testid="form-submit"
        onClick={() =>
          onSubmit({ ...initialValues, name: 'maria de souza lima' })
        }
      >
        Salvar
      </button>
    </div>
  ),
}))

jest.mock('../services', () => ({
  useAgentForm: jest.fn(),
  useGetAgentByIdService: jest.fn(),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) },
}))

const mockPutAgent = jest.fn<Promise<void>, [any]>(() => Promise.resolve())

const mockAgent = {
  id: 'agent-1',
  condoId: 'condo-1',
  agentName: 'Maria Souza',
  docType: 'CPF',
  document: '12345678909',
  phone: '5511999998888',
  profileId: 'profile-1',
  company: 'Empresa Alfa',
  companyCnpj: '52593802000156',
  useManagementApp: true,
  useSupport: true,
  masterAdmin: false,
  disabled: true,
}

const setAgent = (agent: unknown, loadingAgent = false) => {
  ;(useGetAgentByIdService as jest.Mock).mockReturnValue({
    agent,
    loadingAgent,
  })
}

const renderComponent = () =>
  render(
    <BrowserRouter>
      <AgentsEdit />
    </BrowserRouter>,
  )

const getInitialValues = () =>
  JSON.parse(screen.getByTestId('initial-values').textContent || '{}')

const getPayload = () => mockPutAgent.mock.calls[0][0] as any

beforeEach(() => {
  jest.clearAllMocks()
  setAgent(mockAgent)
  ;(useAgentForm as jest.Mock).mockReturnValue({
    putAgent: mockPutAgent,
    loadingForm: false,
  })
})

describe('AgentsEdit', () => {
  it('deve renderizar o título "Editar Agente"', () => {
    renderComponent()
    expect(screen.getByText('Editar Agente')).toBeInTheDocument()
  })

  it('deve mapear o agente carregado para os valores iniciais', () => {
    renderComponent()
    expect(getInitialValues()).toMatchObject({
      id: 'agent-1',
      name: 'Maria Souza',
      docType: 'CPF',
      document: '12345678909',
      condos: 'condo-1',
      profileId: 'profile-1',
      company: 'Empresa Alfa',
      companyCnpj: '52593802000156',
    })
  })

  it('deve mapear useSupport para o campo de acesso ao suporte', () => {
    renderComponent()
    expect(getInitialValues().canUseSupport).toBe(true)
  })

  it('deve remover o DDI do telefone gravado', () => {
    renderComponent()
    expect(getInitialValues().phone).toBe('11999998888')
  })

  it('deve manter o telefone local sem DDI', () => {
    setAgent({ ...mockAgent, phone: '11999998888' })
    renderComponent()
    expect(getInitialValues().phone).toBe('11999998888')
  })

  it('deve limpar a formatação do telefone gravado', () => {
    setAgent({ ...mockAgent, phone: '+55 (11) 99999-8888' })
    renderComponent()
    expect(getInitialValues().phone).toBe('11999998888')
  })

  it('deve amarrar o formulário ao condomínio do agente', () => {
    renderComponent()
    expect(screen.getByTestId('form-agent')).toHaveAttribute(
      'data-condo',
      'condo-1',
    )
  })

  it('deve iniciar vazio enquanto o agente não chega', () => {
    setAgent(undefined, true)
    renderComponent()
    const values = getInitialValues()
    expect(values.name).toBe('')
    expect(values.docType).toBe('CPF')
    expect(values.phone).toBe('')
  })

  it('deve repassar o carregamento do agente ao formulário', () => {
    setAgent(undefined, true)
    renderComponent()
    expect(screen.getByTestId('form-agent')).toHaveAttribute(
      'data-loading',
      'true',
    )
  })

  it('deve repassar o carregamento do envio ao formulário', () => {
    ;(useAgentForm as jest.Mock).mockReturnValue({
      putAgent: mockPutAgent,
      loadingForm: true,
    })
    renderComponent()
    expect(screen.getByTestId('form-agent')).toHaveAttribute(
      'data-loading',
      'true',
    )
  })

  it('deve atualizar o telefone com o DDI 55 e o celular de 9 dígitos', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => expect(mockPutAgent).toHaveBeenCalled())
    expect(getPayload().phone).toBe('5511999998888')
    expect(getPayload().phone).toHaveLength(13)
  })

  it('deve atualizar o telefone fixo com o DDI 55 e 8 dígitos', async () => {
    setAgent({ ...mockAgent, phone: '551133334444' })
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => expect(mockPutAgent).toHaveBeenCalled())
    expect(getPayload().phone).toBe('551133334444')
    expect(getPayload().phone).toHaveLength(12)
  })

  it('não deve duplicar o DDI quando o agente já vem com 55', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => expect(mockPutAgent).toHaveBeenCalled())
    expect(getPayload().phone.startsWith('5555')).toBe(false)
  })

  it('deve normalizar o nome antes de atualizar', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => expect(mockPutAgent).toHaveBeenCalled())
    expect(getPayload().name).toBe('Maria De Souza Lima')
  })

  it('deve preservar o bloqueio do agente no envio', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => expect(mockPutAgent).toHaveBeenCalled())
    expect(getPayload().disabled).toBe(true)
  })

  it('deve enviar o condomínio como lista', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => expect(mockPutAgent).toHaveBeenCalled())
    expect(getPayload().condos).toEqual(['condo-1'])
  })

  it('deve voltar para os agentes do condomínio após atualizar', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        '/condominiums/condominiums/agents/condo-1',
      )
    })
  })
})
