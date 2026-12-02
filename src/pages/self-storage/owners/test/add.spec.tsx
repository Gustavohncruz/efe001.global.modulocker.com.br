/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import GuardaVolumesOwnersAdd from '../add'
import { useServiceOwners } from '../services'

const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}))

jest.mock('@/components/wrappers-view', () => ({
  ContentWrapper: ({ children, contentHeader }: any) => (
    <div>
      {contentHeader && <div>{contentHeader.title}</div>}
      {children}
    </div>
  ),
  PageContent: ({ children }: any) => <div>{children}</div>
}))

const submittedValues = {
  name: 'Nova Empresa',
  cnpj: '52593802000156',
  fantasyName: 'Fantasia',
  email: '',
  zipcode: '01001000',
  street: 'Rua A',
  number: '10',
  complement: '',
  neighborhood: 'Centro',
  city: 'São Paulo',
  uf: 'SP',
  supportPhone: '11999998888'
}

jest.mock('../components', () => ({
  FormOwner: ({ initialValues, formSubmit }: any) => (
    <div>
      <pre data-testid="initial-values">{JSON.stringify(initialValues)}</pre>
      <button data-testid="form-submit" onClick={() => formSubmit(submittedValues)}>
        Salvar
      </button>
    </div>
  )
}))

jest.mock('../services', () => ({
  useServiceOwners: jest.fn()
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) }
}))

const mockPostOwner = jest.fn(() => Promise.resolve())

const renderComponent = () =>
  render(
    <BrowserRouter>
      <GuardaVolumesOwnersAdd />
    </BrowserRouter>
  )

beforeEach(() => {
  jest.clearAllMocks()
  ;(useServiceOwners as jest.Mock).mockReturnValue({ postOwner: mockPostOwner })
})

describe('GuardaVolumesOwnersAdd', () => {
  it('deve renderizar o título "Incluir Empresa"', () => {
    renderComponent()
    expect(screen.getByText('Incluir Empresa')).toBeInTheDocument()
  })

  it('deve iniciar o formulário com valores vazios', () => {
    renderComponent()
    const initialValues = JSON.parse(
      screen.getByTestId('initial-values').textContent || '{}'
    )
    expect(initialValues.name).toBe('')
    expect(initialValues.cnpj).toBe('')
    expect(initialValues.supportPhone).toBe('')
  })

  it('deve chamar postOwner com os valores ao submeter', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => {
      expect(mockPostOwner).toHaveBeenCalledWith(submittedValues)
    })
  })

  it('deve navegar para a listagem após salvar', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/guarda-volumes/owners')
    })
  })
})
