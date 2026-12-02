/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import AgentsAdd from '../add'
import { useAgentForm } from '../services'

const mockNavigate = jest.fn()

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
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

const submittedValues = {
  name: 'maria souza',
  docType: 'CPF',
  document: '12345678909',
  phone: '(11) 99999-8888',
  condos: 'condo-1',
  profileId: 'profile-1',
  company: 'empresa alfa',
  companyCnpj: '52593802000156',
  useManagementApp: true,
  canUseSupport: false,
  masterAdmin: false,
  isCondoPhone: false,
}

jest.mock('../components', () => ({
  FormAgent: ({ initialValues, onSubmit, condoId, loading }: any) => (
    <div data-testid="form-agent" data-condo={condoId} data-loading={loading}>
      <pre data-testid="initial-values">{JSON.stringify(initialValues)}</pre>
      <button
        data-testid="form-submit"
        onClick={() => onSubmit(submittedValues)}
      >
        Salvar
      </button>
      <button
        data-testid="form-submit-fixo"
        onClick={() => onSubmit({ ...submittedValues, phone: '(11) 3333-4444' })}
      >
        Salvar fixo
      </button>
      <button
        data-testid="form-submit-minimo"
        onClick={() =>
          onSubmit({
            ...submittedValues,
            company: '',
            companyCnpj: '',
            isCondoPhone: undefined,
          })
        }
      >
        Salvar sem empresa
      </button>
    </div>
  ),
}))

jest.mock('../services', () => ({
  useAgentForm: jest.fn(),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) },
}))

const mockPostAgent = jest.fn<Promise<void>, [any]>(() => Promise.resolve())

const renderComponent = () =>
  render(
    <BrowserRouter>
      <AgentsAdd />
    </BrowserRouter>,
  )

const getInitialValues = () =>
  JSON.parse(screen.getByTestId('initial-values').textContent || '{}')

const getPayload = () => mockPostAgent.mock.calls[0][0] as any

beforeEach(() => {
  jest.clearAllMocks()
  ;(useAgentForm as jest.Mock).mockReturnValue({
    postAgent: mockPostAgent,
    loadingForm: false,
  })
})

describe('AgentsAdd', () => {
  it('deve renderizar o título "Adicionar Agente"', () => {
    renderComponent()
    expect(screen.getByText('Adicionar Agente')).toBeInTheDocument()
  })

  it('deve amarrar o formulário ao condomínio da rota', () => {
    renderComponent()
    expect(screen.getByTestId('form-agent')).toHaveAttribute(
      'data-condo',
      'condo-1',
    )
    expect(getInitialValues().condos).toBe('condo-1')
  })

  it('deve iniciar o formulário com CPF e campos vazios', () => {
    renderComponent()
    const values = getInitialValues()
    expect(values.docType).toBe('CPF')
    expect(values.name).toBe('')
    expect(values.document).toBe('')
    expect(values.phone).toBe('')
    expect(values.profileId).toBe('')
  })

  it('deve iniciar os interruptores desligados', () => {
    renderComponent()
    const values = getInitialValues()
    expect(values.useManagementApp).toBe(false)
    expect(values.canUseSupport).toBe(false)
    expect(values.masterAdmin).toBe(false)
    expect(values.isCondoPhone).toBe(false)
  })

  it('deve normalizar o nome antes de enviar', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => expect(mockPostAgent).toHaveBeenCalled())
    expect(getPayload().name).toBe('Maria Souza')
  })

  it('deve enviar o telefone com o DDI 55 e o celular de 9 dígitos', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => expect(mockPostAgent).toHaveBeenCalled())
    expect(getPayload().phone).toBe('5511999998888')
    expect(getPayload().phone).toHaveLength(13)
  })

  it('deve enviar o telefone fixo com o DDI 55 e 8 dígitos', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit-fixo'))

    await waitFor(() => expect(mockPostAgent).toHaveBeenCalled())
    expect(getPayload().phone).toBe('551133334444')
    expect(getPayload().phone).toHaveLength(12)
  })

  it('deve enviar o condomínio como lista', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => expect(mockPostAgent).toHaveBeenCalled())
    expect(getPayload().condos).toEqual(['condo-1'])
  })

  it('deve normalizar o nome da empresa', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => expect(mockPostAgent).toHaveBeenCalled())
    expect(getPayload().company).toBe('Empresa Alfa')
  })

  it('deve omitir empresa e CNPJ quando vêm vazios', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit-minimo'))

    await waitFor(() => expect(mockPostAgent).toHaveBeenCalled())
    expect(getPayload().company).toBeUndefined()
    expect(getPayload().companyCnpj).toBeUndefined()
  })

  it('deve enviar isCondoPhone como falso quando não informado', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit-minimo'))

    await waitFor(() => expect(mockPostAgent).toHaveBeenCalled())
    expect(getPayload().isCondoPhone).toBe(false)
  })

  it('deve voltar para os agentes do condomínio após salvar', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        '/condominiums/condominiums/agents/condo-1',
      )
    })
  })

  it('deve repassar o carregamento do envio ao formulário', () => {
    ;(useAgentForm as jest.Mock).mockReturnValue({
      postAgent: mockPostAgent,
      loadingForm: true,
    })
    renderComponent()
    expect(screen.getByTestId('form-agent')).toHaveAttribute(
      'data-loading',
      'true',
    )
  })
})
