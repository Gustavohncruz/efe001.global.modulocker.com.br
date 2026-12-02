/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { act, fireEvent, render, screen } from '@testing-library/react'
import CondoModulockerEdit from '../edit'
import { useGetModulockerBySerial, useModulockerForm } from '../services'

const mockNavigate = jest.fn()

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useParams: () => ({ serialNumber: 'SN001' }),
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
  ModulockerFormSkeleton: () => <div data-testid="form-skeleton" />,
  ModulockerStep: ({ initialValues, onSubmit, confirmLabel, loading }: any) => (
    <div data-testid="modulocker-step" data-loading={loading}>
      <pre data-testid="initial-values">{JSON.stringify(initialValues)}</pre>
      <button
        data-testid="form-submit"
        onClick={() =>
          onSubmit({ ownerId: 'owner-2', description: 'Portaria Nova' })
        }
      >
        {confirmLabel}
      </button>
    </div>
  ),
}))

jest.mock('../services', () => ({
  useGetModulockerBySerial: jest.fn(),
  useModulockerForm: jest.fn(),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) },
}))

const mockPutModulocker = jest.fn(() => Promise.resolve())

const mockModulocker = {
  id: 'ml-1',
  serialNumber: 'SN001',
  description: 'Portaria',
  mlGroup: { ownerId: 'owner-1' },
}

const setModulocker = (modulocker: unknown, loadingModulocker = false) => {
  ;(useGetModulockerBySerial as jest.Mock).mockReturnValue({
    modulocker,
    loadingModulocker,
  })
}

const renderComponent = () =>
  render(
    <BrowserRouter>
      <CondoModulockerEdit />
    </BrowserRouter>,
  )

beforeEach(() => {
  jest.clearAllMocks()
  setModulocker(mockModulocker)
  ;(useModulockerForm as jest.Mock).mockReturnValue({
    putModulocker: mockPutModulocker,
    savingModulocker: false,
  })
})

describe('CondoModulockerEdit', () => {
  it('deve renderizar o título "Editar Modulocker"', () => {
    renderComponent()
    expect(screen.getByText('Editar Modulocker')).toBeInTheDocument()
  })

  it('deve buscar o modulocker pelo serial da rota', () => {
    renderComponent()
    expect(useGetModulockerBySerial).toHaveBeenCalledWith('SN001')
  })

  it('deve exibir o skeleton enquanto o modulocker carrega', () => {
    setModulocker(undefined, true)
    renderComponent()
    expect(screen.getByTestId('form-skeleton')).toBeInTheDocument()
    expect(screen.queryByTestId('modulocker-step')).not.toBeInTheDocument()
  })

  it('não deve renderizar o formulário quando o modulocker não existe', () => {
    setModulocker(undefined)
    renderComponent()
    expect(screen.queryByTestId('modulocker-step')).not.toBeInTheDocument()
    expect(screen.queryByTestId('form-skeleton')).not.toBeInTheDocument()
  })

  it('deve mapear o grupo e a descrição para os valores iniciais', () => {
    renderComponent()
    const values = JSON.parse(
      screen.getByTestId('initial-values').textContent || '{}',
    )
    expect(values).toEqual({ ownerId: 'owner-1', description: 'Portaria' })
  })

  it('deve iniciar vazio quando o modulocker não tem grupo', () => {
    setModulocker({ id: 'ml-1' })
    renderComponent()
    const values = JSON.parse(
      screen.getByTestId('initial-values').textContent || '{}',
    )
    expect(values).toEqual({ ownerId: '', description: '' })
  })

  it('deve rotular a ação como Salvar', () => {
    renderComponent()
    expect(screen.getByTestId('form-submit')).toHaveTextContent('Salvar')
  })

  it('deve atualizar o modulocker com o id do cadastro', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))
    await act(async () => {})

    expect(mockPutModulocker).toHaveBeenCalledWith({
      id: 'ml-1',
      ownerId: 'owner-2',
      description: 'PORTARIA NOVA',
    })
  })

  it('deve voltar para a listagem após atualizar', async () => {
    renderComponent()
    fireEvent.click(screen.getByTestId('form-submit'))
    await act(async () => {})

    expect(mockNavigate).toHaveBeenCalledWith('/condominiums/modulockers')
  })

  it('deve repassar o carregamento do envio ao formulário', () => {
    ;(useModulockerForm as jest.Mock).mockReturnValue({
      putModulocker: mockPutModulocker,
      savingModulocker: true,
    })
    renderComponent()
    expect(screen.getByTestId('modulocker-step')).toHaveAttribute(
      'data-loading',
      'true',
    )
  })
})
