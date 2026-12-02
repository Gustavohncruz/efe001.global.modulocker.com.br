/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { act, fireEvent, render, screen } from '@testing-library/react'
import CondoModulockerAdd from '../add'
import { useModulockerForm } from '../services'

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
  StepTabs: ({ steps, activeStep }: any) => (
    <div data-testid="step-tabs" data-active={activeStep}>
      {steps.map((step: any, i: number) => (
        <div key={i} data-testid={`step-${i}`} data-status={step.status ?? ''}>
          <span>{step.title}</span>
        </div>
      ))}
      <div data-testid="step-content">{steps[activeStep].content}</div>
    </div>
  ),
}))

jest.mock('@/components/common', () => ({
  InfoBanner: ({ children }: any) => <div>{children}</div>,
}))

jest.mock('../components', () => ({
  ModulockerStep: ({ initialValues, onSubmit }: any) => (
    <div data-testid="modulocker-step">
      <pre data-testid="step-values">{JSON.stringify(initialValues)}</pre>
      <button
        data-testid="submit-data"
        onClick={() =>
          onSubmit({ ownerId: 'owner-1', description: 'Portaria' })
        }
      >
        Avançar
      </button>
    </div>
  ),
  SetSelectorStep: ({ onSubmit, onBack, loading }: any) => (
    <div data-testid="set-step" data-loading={loading}>
      <button
        data-testid="submit-set"
        onClick={() => onSubmit({ id: 'set-1' })}
      >
        Salvar
      </button>
      <button data-testid="back" onClick={onBack}>
        Voltar
      </button>
    </div>
  ),
}))

jest.mock('../services', () => ({
  useModulockerForm: jest.fn(),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) },
}))

const mockPostModulocker = jest.fn(() => Promise.resolve())

const renderComponent = () =>
  render(
    <BrowserRouter>
      <CondoModulockerAdd />
    </BrowserRouter>,
  )

const fillFirstStep = () => fireEvent.click(screen.getByTestId('submit-data'))

beforeEach(() => {
  jest.clearAllMocks()
  ;(useModulockerForm as jest.Mock).mockReturnValue({
    postModulocker: mockPostModulocker,
    savingModulocker: false,
  })
})

describe('CondoModulockerAdd', () => {
  it('deve renderizar o título "Incluir Modulocker"', () => {
    renderComponent()
    expect(screen.getByText('Incluir Modulocker')).toBeInTheDocument()
  })

  it('deve começar pela etapa do modulocker', () => {
    renderComponent()
    expect(screen.getByTestId('step-tabs')).toHaveAttribute('data-active', '0')
    expect(screen.getByTestId('modulocker-step')).toBeInTheDocument()
  })

  it('deve nomear as duas etapas', () => {
    renderComponent()
    expect(screen.getByText('Modulocker')).toBeInTheDocument()
    expect(screen.getByText('Configurações')).toBeInTheDocument()
  })

  it('deve iniciar a etapa com os campos vazios', () => {
    renderComponent()
    const values = JSON.parse(
      screen.getByTestId('step-values').textContent || '{}',
    )
    expect(values).toEqual({ ownerId: '', description: '' })
  })

  it('deve avançar para a escolha do conjunto após a primeira etapa', () => {
    renderComponent()
    fillFirstStep()
    expect(screen.getByTestId('step-tabs')).toHaveAttribute('data-active', '1')
    expect(screen.getByTestId('set-step')).toBeInTheDocument()
  })

  it('deve marcar a primeira etapa como concluída', () => {
    renderComponent()
    fillFirstStep()
    expect(screen.getByTestId('step-0')).toHaveAttribute(
      'data-status',
      'success',
    )
  })

  it('deve voltar para a primeira etapa preservando os dados', () => {
    renderComponent()
    fillFirstStep()
    fireEvent.click(screen.getByTestId('back'))

    expect(screen.getByTestId('step-tabs')).toHaveAttribute('data-active', '0')
    const values = JSON.parse(
      screen.getByTestId('step-values').textContent || '{}',
    )
    expect(values).toEqual({ ownerId: 'owner-1', description: 'PORTARIA' })
  })

  it('deve salvar o modulocker com os dados das duas etapas', async () => {
    renderComponent()
    fillFirstStep()
    fireEvent.click(screen.getByTestId('submit-set'))
    await act(async () => {})

    expect(mockPostModulocker).toHaveBeenCalledWith({
      ownerId: 'owner-1',
      templateId: 'set-1',
      description: 'PORTARIA',
    })
  })

  it('deve voltar para a listagem após salvar', async () => {
    renderComponent()
    fillFirstStep()
    fireEvent.click(screen.getByTestId('submit-set'))
    await act(async () => {})

    expect(mockNavigate).toHaveBeenCalledWith('/condominiums/modulockers')
  })

  it('deve repassar o carregamento do envio à segunda etapa', () => {
    ;(useModulockerForm as jest.Mock).mockReturnValue({
      postModulocker: mockPostModulocker,
      savingModulocker: true,
    })
    renderComponent()
    fillFirstStep()
    expect(screen.getByTestId('set-step')).toHaveAttribute(
      'data-loading',
      'true',
    )
  })
})
