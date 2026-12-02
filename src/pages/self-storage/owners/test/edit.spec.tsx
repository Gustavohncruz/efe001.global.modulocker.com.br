/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import GuardaVolumesOwnersEdit from '../edit'
import { useGetOwnersByIdService, useServiceOwners } from '../services'
import { useLoginStore } from '@/store'

const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useParams: () => ({ ownerId: 'owner-1' })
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

const capturedSubmit = { fn: undefined as undefined | ((values: any) => void) }

jest.mock('../components', () => ({
  FormOwner: ({ initialValues, formSubmit }: any) => {
    capturedSubmit.fn = formSubmit
    return (
      <div>
        <pre data-testid="initial-values">{JSON.stringify(initialValues)}</pre>
        <button
          data-testid="form-submit"
          onClick={() => formSubmit({ name: 'Editada', supportPhone: '1199998888' })}
        >
          Salvar
        </button>
      </div>
    )
  }
}))

jest.mock('../services', () => ({
  useGetOwnersByIdService: jest.fn(),
  useServiceOwners: jest.fn()
}))

jest.mock('@/store/login.store', () => ({
  useLoginStore: jest.fn()
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) }
}))

const mockPutOwner = jest.fn(() => Promise.resolve())

const mockOwner = {
  id: 'owner-1',
  name: 'Empresa A',
  cnpj: '52593802000156',
  fantasyName: 'Fantasia A',
  email: 'a@a.com',
  supportPhone: '11999998888',
  address: {
    zipcode: '01001000',
    street: 'Rua A',
    number: '10',
    complement: 'Sala 1',
    neighborhood: 'Centro',
    city: 'São Paulo',
    province: { uf: 'SP' }
  }
}

const setAccountType = (type: string) => {
  ;(useLoginStore as jest.Mock).mockReturnValue({ currentAccount: { type } })
}

const renderComponent = () =>
  render(
    <BrowserRouter>
      <GuardaVolumesOwnersEdit />
    </BrowserRouter>
  )

const getInitialValues = () =>
  JSON.parse(screen.getByTestId('initial-values').textContent || '{}')

beforeEach(() => {
  jest.clearAllMocks()
  capturedSubmit.fn = undefined
  setAccountType('backoffice')
  ;(useGetOwnersByIdService as jest.Mock).mockReturnValue({
    ownersData: mockOwner,
    loadingSsOwners: false
  })
  ;(useServiceOwners as jest.Mock).mockReturnValue({ putOwner: mockPutOwner })
})

describe('GuardaVolumesOwnersEdit', () => {
  it('deve renderizar o título "Editar Empresa"', () => {
    renderComponent()
    expect(screen.getByText('Editar Empresa')).toBeInTheDocument()
  })

  it('deve mapear os dados da empresa para os valores iniciais', () => {
    renderComponent()
    const values = getInitialValues()
    expect(values.name).toBe('Empresa A')
    expect(values.cnpj).toBe('52593802000156')
    expect(values.zipcode).toBe('01001000')
    expect(values.street).toBe('Rua A')
    expect(values.city).toBe('São Paulo')
    expect(values.uf).toBe('SP')
    expect(values.supportPhone).toBe('11999998888')
  })

  it('deve travar os campos de endereço por padrão', () => {
    renderComponent()
    const { disabledFields } = getInitialValues()
    expect(disabledFields).toMatchObject({
      street: true,
      neighborhood: true,
      city: true,
      uf: true
    })
  })

  it('deve travar campos adicionais quando a conta é gvowner', () => {
    setAccountType('gvowner')
    renderComponent()
    const { disabledFields } = getInitialValues()
    expect(disabledFields).toMatchObject({
      name: true,
      cnpj: true,
      fantasyName: true,
      email: true,
      zipcode: true,
      number: true,
      complement: true
    })
  })

  it('deve chamar putOwner com a empresa atual e os novos valores', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => {
      expect(mockPutOwner).toHaveBeenCalledWith(
        mockOwner,
        expect.objectContaining({ name: 'Editada' })
      )
    })
  })

  it('deve navegar para a listagem após atualizar', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/guarda-volumes/owners')
    })
  })
})
