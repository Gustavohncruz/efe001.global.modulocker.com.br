/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import CondominiumsEdit from '../edit'
import { useCondominiumsForm } from '../services'
import { useServicesCondoContext } from '../../helpers/condo-context'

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

jest.mock('../components', () => ({
  FormCondominium: ({ initialValues, onSubmit, loading }: any) => (
    <div data-loading={loading} data-testid="form-condominium">
      <pre data-testid="initial-values">{JSON.stringify(initialValues)}</pre>
      <button
        data-testid="form-submit"
        onClick={() =>
          onSubmit({ ...initialValues, name: 'Condomínio Editado' })
        }
      >
        Salvar
      </button>
    </div>
  ),
}))

jest.mock('../services', () => ({
  useCondominiumsForm: jest.fn(),
}))

jest.mock('../../helpers/condo-context', () => ({
  useServicesCondoContext: jest.fn(),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) },
}))

const mockPutCondominiums = jest.fn(() => Promise.resolve())

const mockCondo = {
  id: 'condo-1',
  name: 'Condomínio Alfa',
  cnpj: '52593802000156',
  description: 'Residencial',
  cep: '01001000',
  rua: 'Praça da Sé',
  numero: '10',
  complemento: 'Bloco A',
  bairro: 'Sé',
  cidade: 'São Paulo',
  uf: 'SP',
  pais: 'Brasil',
  useDeliveryPsw: true,
  autoRenewExpiredDeliveries: true,
  validityMinutes: 1440,
}

const setCondo = (condo: unknown, loadingCondo = false) => {
  ;(useServicesCondoContext as jest.Mock).mockReturnValue({
    condo,
    condoName: 'Condomínio Alfa',
    loadingCondo,
  })
}

const renderComponent = () =>
  render(
    <BrowserRouter>
      <CondominiumsEdit />
    </BrowserRouter>,
  )

const getInitialValues = () =>
  JSON.parse(screen.getByTestId('initial-values').textContent || '{}')

beforeEach(() => {
  jest.clearAllMocks()
  setCondo(mockCondo)
  ;(useCondominiumsForm as jest.Mock).mockReturnValue({
    putCondominiums: mockPutCondominiums,
    loadingForm: false,
  })
})

describe('CondominiumsEdit', () => {
  it('deve renderizar o título "Editar Condomínio"', () => {
    renderComponent()
    expect(screen.getByText('Editar Condomínio')).toBeInTheDocument()
  })

  it('deve mapear o condomínio carregado para os valores iniciais', () => {
    renderComponent()
    const values = getInitialValues()
    expect(values).toMatchObject({
      name: 'Condomínio Alfa',
      description: 'Residencial',
      cep: '01001000',
      rua: 'Praça da Sé',
      numero: '10',
      complemento: 'Bloco A',
      bairro: 'Sé',
      cidade: 'São Paulo',
      uf: 'SP',
      pais: 'Brasil',
    })
  })

  it('deve mapear useDeliveryPsw para o campo de senha de entrega', () => {
    renderComponent()
    expect(getInitialValues().deliveryPassword).toBe(true)
  })

  it('deve mapear a renovação automática gravada no cadastro', () => {
    renderComponent()
    expect(getInitialValues().autoRenewExpiredDeliveries).toBe(true)
  })

  it('deve assumir renovação automática desligada quando o cadastro não traz o campo', () => {
    setCondo({ ...mockCondo, autoRenewExpiredDeliveries: undefined })
    renderComponent()
    expect(getInitialValues().autoRenewExpiredDeliveries).toBe(false)
  })

  it('deve manter a validade gravada no cadastro', () => {
    renderComponent()
    expect(getInitialValues().validityMinutes).toBe(1440)
  })

  it('deve cair para 12 horas quando o cadastro não tem validade', () => {
    setCondo({ ...mockCondo, validityMinutes: 0 })
    renderComponent()
    expect(getInitialValues().validityMinutes).toBe(720)
  })

  it('deve recompor os zeros à esquerda do CNPJ numérico', () => {
    setCondo({ ...mockCondo, cnpj: '5959310000122' })
    renderComponent()
    expect(getInitialValues().cnpj).toBe('05959310000122')
  })

  it('deve limpar a máscara do CNPJ gravado', () => {
    setCondo({ ...mockCondo, cnpj: '52.593.802/0001-56' })
    renderComponent()
    expect(getInitialValues().cnpj).toBe('52593802000156')
  })

  it('deve manter o CNPJ alfanumérico sem padding', () => {
    setCondo({ ...mockCondo, cnpj: '12ABC34501DE35' })
    renderComponent()
    expect(getInitialValues().cnpj).toBe('12ABC34501DE35')
  })

  it('deve iniciar com os campos vazios enquanto o condomínio não chega', () => {
    setCondo(undefined, true)
    renderComponent()
    const values = getInitialValues()
    expect(values.name).toBe('')
    expect(values.cnpj).toBe('')
    expect(values.pais).toBe('Brasil')
    expect(values.validityMinutes).toBe(720)
  })

  it('deve repassar o carregamento do condomínio ao formulário', () => {
    setCondo(undefined, true)
    renderComponent()
    expect(screen.getByTestId('form-condominium')).toHaveAttribute(
      'data-loading',
      'true',
    )
  })

  it('deve repassar o carregamento do envio ao formulário', () => {
    ;(useCondominiumsForm as jest.Mock).mockReturnValue({
      putCondominiums: mockPutCondominiums,
      loadingForm: true,
    })
    renderComponent()
    expect(screen.getByTestId('form-condominium')).toHaveAttribute(
      'data-loading',
      'true',
    )
  })

  it('deve chamar putCondominiums com o registro atual e os novos valores', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => {
      expect(mockPutCondominiums).toHaveBeenCalledWith(
        mockCondo,
        expect.objectContaining({ name: 'Condomínio Editado' }),
      )
    })
  })

  it('deve voltar para a listagem após atualizar', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/condominiums/condominiums')
    })
  })

  it('deve ignorar o envio enquanto o condomínio não foi carregado', () => {
    setCondo(undefined, true)
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))

    expect(mockPutCondominiums).not.toHaveBeenCalled()
    expect(mockNavigate).not.toHaveBeenCalled()
  })
})
