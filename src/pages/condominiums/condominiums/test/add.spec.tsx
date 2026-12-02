/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import CondominiumsAdd from '../add'
import { useCondominiumsForm } from '../services'

const mockNavigate = jest.fn()

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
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
  name: 'Condomínio Alfa',
  cnpj: '52593802000156',
  description: 'Residencial',
  cep: '01001000',
  rua: 'Praça da Sé',
  numero: '10',
  complemento: '',
  bairro: 'Sé',
  cidade: 'São Paulo',
  uf: 'SP',
  pais: 'Brasil',
  deliveryPassword: true,
  validityMinutes: 1440,
}

jest.mock('../components', () => ({
  FormCondominium: ({ initialValues, onSubmit, loading }: any) => (
    <div data-loading={loading} data-testid="form-condominium">
      <pre data-testid="initial-values">{JSON.stringify(initialValues)}</pre>
      <button
        data-testid="form-submit"
        onClick={() => onSubmit(submittedValues)}
      >
        Salvar
      </button>
    </div>
  ),
}))

jest.mock('../services', () => ({
  useCondominiumsForm: jest.fn(),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) },
}))

const mockPostCondominiums = jest.fn(() => Promise.resolve())

const renderComponent = () =>
  render(
    <BrowserRouter>
      <CondominiumsAdd />
    </BrowserRouter>,
  )

const getInitialValues = () =>
  JSON.parse(screen.getByTestId('initial-values').textContent || '{}')

beforeEach(() => {
  jest.clearAllMocks()
  ;(useCondominiumsForm as jest.Mock).mockReturnValue({
    postCondominiums: mockPostCondominiums,
    loadingForm: false,
  })
})

describe('CondominiumsAdd', () => {
  it('deve renderizar o título "Incluir Condomínio"', () => {
    renderComponent()
    expect(screen.getByText('Incluir Condomínio')).toBeInTheDocument()
  })

  it('deve iniciar o formulário com os campos vazios', () => {
    renderComponent()
    const values = getInitialValues()
    expect(values.name).toBe('')
    expect(values.cnpj).toBe('')
    expect(values.description).toBe('')
    expect(values.cep).toBe('')
  })

  it('deve iniciar o país como Brasil', () => {
    renderComponent()
    expect(getInitialValues().pais).toBe('Brasil')
  })

  it('deve iniciar a validade da credencial em 12 horas', () => {
    renderComponent()
    expect(getInitialValues().validityMinutes).toBe(720)
  })

  it('deve iniciar a senha de entrega desligada', () => {
    renderComponent()
    expect(getInitialValues().deliveryPassword).toBe(false)
  })

  it('deve chamar postCondominiums com os valores do formulário', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => {
      expect(mockPostCondominiums).toHaveBeenCalledWith(submittedValues)
    })
  })

  it('deve voltar para a listagem após salvar', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/condominiums/condominiums')
    })
  })

  it('deve repassar o carregamento do envio ao formulário', () => {
    ;(useCondominiumsForm as jest.Mock).mockReturnValue({
      postCondominiums: mockPostCondominiums,
      loadingForm: true,
    })
    renderComponent()
    expect(screen.getByTestId('form-condominium')).toHaveAttribute(
      'data-loading',
      'true',
    )
  })
})
