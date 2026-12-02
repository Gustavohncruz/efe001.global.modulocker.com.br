/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import AgentsInviteAdmin from '../invite-admin'
import { useInviteAdminForm } from '../services'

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
      <div data-testid="go-back">{contentHeader?.goBack}</div>
      {children}
    </div>
  ),
  PageContent: ({ children }: any) => <div>{children}</div>,
}))

const submittedValues = {
  name: 'joão lima',
  docType: 'CPF',
  document: '12345678909',
  phone: '(11) 99999-8888',
  condos: 'condo-1',
  profileId: 'profile-1',
  company: undefined,
  companyCnpj: undefined,
  useManagementApp: true,
  canUseSupport: true,
  masterAdmin: false,
  isCondoPhone: false,
}

jest.mock('../components', () => ({
  FormInviteAdmin: ({ initialValues, onSubmit, condoId, loading }: any) => (
    <div data-testid="form-invite" data-condo={condoId} data-loading={loading}>
      <pre data-testid="initial-values">{JSON.stringify(initialValues)}</pre>
      <button
        data-testid="form-submit"
        onClick={() => onSubmit(submittedValues)}
      >
        Enviar
      </button>
      <button
        data-testid="form-submit-fixo"
        onClick={() => onSubmit({ ...submittedValues, phone: '(11) 3333-4444' })}
      >
        Enviar fixo
      </button>
    </div>
  ),
}))

jest.mock('../services', () => ({
  useInviteAdminForm: jest.fn(),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) },
}))

const mockPostAgentAdmin = jest.fn<Promise<void>, [any]>(() =>
  Promise.resolve(),
)

const renderComponent = () =>
  render(
    <BrowserRouter>
      <AgentsInviteAdmin />
    </BrowserRouter>,
  )

const getInitialValues = () =>
  JSON.parse(screen.getByTestId('initial-values').textContent || '{}')

const getPayload = () => mockPostAgentAdmin.mock.calls[0][0] as any

beforeEach(() => {
  jest.clearAllMocks()
  ;(useInviteAdminForm as jest.Mock).mockReturnValue({
    postAgentAdmin: mockPostAgentAdmin,
    loadingForm: false,
  })
})

describe('AgentsInviteAdmin', () => {
  it('deve renderizar o título "Convidar Administrador"', () => {
    renderComponent()
    expect(screen.getByText('Convidar Administrador')).toBeInTheDocument()
  })

  it('deve voltar para a transferência de administrador', () => {
    renderComponent()
    expect(screen.getByTestId('go-back')).toHaveTextContent(
      '/condominiums/condominiums/agents/change-admin/condo-1',
    )
  })

  it('deve amarrar o convite ao condomínio da rota', () => {
    renderComponent()
    expect(screen.getByTestId('form-invite')).toHaveAttribute(
      'data-condo',
      'condo-1',
    )
    expect(getInitialValues().condos).toBe('condo-1')
  })

  it('deve já nascer com App Gestão e suporte habilitados', () => {
    renderComponent()
    const values = getInitialValues()
    expect(values.useManagementApp).toBe(true)
    expect(values.canUseSupport).toBe(true)
  })

  it('deve iniciar como CPF, sem marcar administrador', () => {
    renderComponent()
    const values = getInitialValues()
    expect(values.docType).toBe('CPF')
    expect(values.masterAdmin).toBe(false)
    expect(values.isCondoPhone).toBe(false)
  })

  it('deve normalizar o nome do convidado, sem acentos', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => expect(mockPostAgentAdmin).toHaveBeenCalled())
    expect(getPayload().name).toBe('Joao Lima')
  })

  it('deve enviar o telefone com o DDI 55 e o celular de 9 dígitos', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => expect(mockPostAgentAdmin).toHaveBeenCalled())
    expect(getPayload().phone).toBe('5511999998888')
    expect(getPayload().phone).toHaveLength(13)
  })

  it('deve enviar o telefone fixo com o DDI 55 e 8 dígitos', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit-fixo'))

    await waitFor(() => expect(mockPostAgentAdmin).toHaveBeenCalled())
    expect(getPayload().phone).toBe('551133334444')
    expect(getPayload().phone).toHaveLength(12)
  })

  it('deve enviar o condomínio como lista', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => expect(mockPostAgentAdmin).toHaveBeenCalled())
    expect(getPayload().condos).toEqual(['condo-1'])
  })

  it('deve voltar para os agentes do condomínio após enviar', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        '/condominiums/condominiums/agents/condo-1',
      )
    })
  })

  it('deve repassar o carregamento do envio ao formulário', () => {
    ;(useInviteAdminForm as jest.Mock).mockReturnValue({
      postAgentAdmin: mockPostAgentAdmin,
      loadingForm: true,
    })
    renderComponent()
    expect(screen.getByTestId('form-invite')).toHaveAttribute(
      'data-loading',
      'true',
    )
  })
})
