/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import AgentsInviteAccept from '../invite'
import { useConfirmInvite, useGetTerms } from '../services'

const mockNavigate = jest.fn()

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useParams: () => ({ token: 'token-123' }),
}))

jest.mock('@/components/wrappers-view/auth', () => ({
  AuthWrapper: ({ children, loading }: any) => (
    <div data-testid="auth-wrapper" data-loading={loading}>
      {children}
    </div>
  ),
}))

jest.mock('../invite/components/terms-of-use', () => ({
  TermsOfUse: ({ terms, loading, onAgree }: any) => (
    <div data-testid="terms" data-loading={loading}>
      <span data-testid="terms-content">{terms}</span>
      <button data-testid="agree" onClick={onAgree}>
        Aceito
      </button>
    </div>
  ),
}))

const submittedValues = {
  token: 'token-123',
  email: 'Maria@Condo.COM',
  password: 'Senha@123',
  confirmPassword: 'Senha@123',
}

jest.mock('../invite/components/form-confirm-invite', () => ({
  FormConfirmInvite: ({ initialValues, onSubmit }: any) => (
    <div data-testid="form-confirm">
      <pre data-testid="initial-values">{JSON.stringify(initialValues)}</pre>
      <button
        data-testid="form-submit"
        onClick={() => onSubmit(submittedValues)}
      >
        Confirmar
      </button>
    </div>
  ),
}))

jest.mock('../services', () => ({
  useConfirmInvite: jest.fn(),
  useGetTerms: jest.fn(),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) },
}))

const mockConfirmInvite = jest.fn<Promise<void>, [any]>(() => Promise.resolve())

const setTerms = (termsOfUse: unknown, loadingTerms = false) => {
  ;(useGetTerms as jest.Mock).mockReturnValue({ termsOfUse, loadingTerms })
}

const renderComponent = () =>
  render(
    <BrowserRouter>
      <AgentsInviteAccept />
    </BrowserRouter>,
  )

const agreeTerms = () => fireEvent.click(screen.getByTestId('agree'))

beforeEach(() => {
  jest.clearAllMocks()
  setTerms('Termos de uso do condomínio')
  ;(useConfirmInvite as jest.Mock).mockReturnValue({
    confirmInvite: mockConfirmInvite,
    loadingConfirm: false,
  })
})

describe('AgentsInviteAccept', () => {
  it('deve começar pelos termos de uso', () => {
    renderComponent()
    expect(screen.getByTestId('terms')).toBeInTheDocument()
    expect(screen.queryByTestId('form-confirm')).not.toBeInTheDocument()
  })

  it('deve exibir os termos carregados', () => {
    renderComponent()
    expect(screen.getByTestId('terms-content')).toHaveTextContent(
      'Termos de uso do condomínio',
    )
  })

  it('deve repassar o carregamento dos termos', () => {
    setTerms(undefined, true)
    renderComponent()
    expect(screen.getByTestId('terms')).toHaveAttribute('data-loading', 'true')
  })

  it('deve avançar para o cadastro após o aceite', () => {
    renderComponent()
    agreeTerms()
    expect(screen.queryByTestId('terms')).not.toBeInTheDocument()
    expect(screen.getByTestId('form-confirm')).toBeInTheDocument()
  })

  it('deve levar o token da rota para o formulário', () => {
    renderComponent()
    agreeTerms()
    const values = JSON.parse(
      screen.getByTestId('initial-values').textContent || '{}',
    )
    expect(values.token).toBe('token-123')
    expect(values.email).toBe('')
    expect(values.password).toBe('')
    expect(values.confirmPassword).toBe('')
  })

  it('deve confirmar o convite com o e-mail em minúsculas', async () => {
    renderComponent()
    agreeTerms()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => {
      expect(mockConfirmInvite).toHaveBeenCalledWith({
        token: 'token-123',
        email: 'maria@condo.com',
        password: 'Senha@123',
      })
    })
  })

  it('não deve enviar a confirmação de senha ao backend', async () => {
    renderComponent()
    agreeTerms()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => expect(mockConfirmInvite).toHaveBeenCalled())
    expect(
      (mockConfirmInvite.mock.calls[0][0] as any).confirmPassword,
    ).toBeUndefined()
  })

  it('deve levar ao login após a confirmação', async () => {
    renderComponent()
    agreeTerms()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/authentication/login')
    })
  })

  it('deve repassar o carregamento do envio ao wrapper', () => {
    ;(useConfirmInvite as jest.Mock).mockReturnValue({
      confirmInvite: mockConfirmInvite,
      loadingConfirm: true,
    })
    renderComponent()
    agreeTerms()
    expect(screen.getByTestId('auth-wrapper')).toHaveAttribute(
      'data-loading',
      'true',
    )
  })
})
