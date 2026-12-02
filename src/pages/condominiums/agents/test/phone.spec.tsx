/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import AgentsPhone from '../phone'
import { useCondoPhoneForm } from '../services'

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
  condos: 'condo-1',
  phone: '(11) 3333-4444',
  profileId: 'profile-1',
  docType: 'CNPJ',
  document: '52593802000156',
  useManagementApp: true,
  canUseSupport: false,
}

jest.mock('../components', () => ({
  FormCondoPhone: ({ initialValues, onSubmit, loading }: any) => (
    <div data-testid="form-phone" data-loading={loading}>
      <pre data-testid="initial-values">{JSON.stringify(initialValues)}</pre>
      <button
        data-testid="form-submit"
        onClick={() => onSubmit(submittedValues)}
      >
        Salvar
      </button>
      <button
        data-testid="form-submit-celular"
        onClick={() => onSubmit({ ...submittedValues, phone: '(11) 99999-8888' })}
      >
        Salvar celular
      </button>
    </div>
  ),
}))

jest.mock('../services', () => ({
  useCondoPhoneForm: jest.fn(),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) },
}))

const mockPostCondoPhone = jest.fn<Promise<void>, [any]>(() =>
  Promise.resolve(),
)

const renderComponent = () =>
  render(
    <BrowserRouter>
      <AgentsPhone />
    </BrowserRouter>,
  )

const getInitialValues = () =>
  JSON.parse(screen.getByTestId('initial-values').textContent || '{}')

const getPayload = () => mockPostCondoPhone.mock.calls[0][0] as any

beforeEach(() => {
  jest.clearAllMocks()
  ;(useCondoPhoneForm as jest.Mock).mockReturnValue({
    postCondoPhone: mockPostCondoPhone,
    loadingForm: false,
  })
})

describe('AgentsPhone', () => {
  it('deve renderizar o título "Adicionar Telefone"', () => {
    renderComponent()
    expect(screen.getByText('Adicionar Telefone')).toBeInTheDocument()
  })

  it('deve amarrar o telefone ao condomínio da rota', () => {
    renderComponent()
    expect(getInitialValues().condos).toBe('condo-1')
  })

  it('deve iniciar o telefone do condomínio como CNPJ', () => {
    renderComponent()
    expect(getInitialValues().docType).toBe('CNPJ')
  })

  it('deve iniciar os demais campos vazios e desligados', () => {
    renderComponent()
    const values = getInitialValues()
    expect(values.phone).toBe('')
    expect(values.document).toBe('')
    expect(values.profileId).toBe('')
    expect(values.useManagementApp).toBe(false)
    expect(values.canUseSupport).toBe(false)
  })

  it('deve enviar o telefone fixo com o DDI 55 e 8 dígitos', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => expect(mockPostCondoPhone).toHaveBeenCalled())
    expect(getPayload().phone).toBe('551133334444')
    expect(getPayload().phone).toHaveLength(12)
  })

  it('deve enviar o celular com o DDI 55 e 9 dígitos', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit-celular'))

    await waitFor(() => expect(mockPostCondoPhone).toHaveBeenCalled())
    expect(getPayload().phone).toBe('5511999998888')
    expect(getPayload().phone).toHaveLength(13)
  })

  it('deve enviar o condomínio como lista', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => expect(mockPostCondoPhone).toHaveBeenCalled())
    expect(getPayload().condos).toEqual(['condo-1'])
  })

  it('deve preservar perfil, documento e permissões no envio', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => expect(mockPostCondoPhone).toHaveBeenCalled())
    expect(getPayload()).toMatchObject({
      profileId: 'profile-1',
      docType: 'CNPJ',
      document: '52593802000156',
      useManagementApp: true,
      canUseSupport: false,
    })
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
    ;(useCondoPhoneForm as jest.Mock).mockReturnValue({
      postCondoPhone: mockPostCondoPhone,
      loadingForm: true,
    })
    renderComponent()
    expect(screen.getByTestId('form-phone')).toHaveAttribute(
      'data-loading',
      'true',
    )
  })
})
