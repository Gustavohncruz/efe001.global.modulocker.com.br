/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { act, render, screen, waitFor } from '@testing-library/react'
import GuardaVolumesOperationsAdd from '../add'
import { buildOperationSteps } from '../components'
import { useOperationsWizardStore } from '../store'
import { usePostOperationService } from '../services'
import type { OperationStepsConfig } from '../components/operation-steps'
import type { IOperationFormValues } from '../types'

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

jest.mock('../components', () => ({
  StepTabs: ({ steps, activeStep }: any) => (
    <div data-testid="step-tabs" data-active-step={activeStep}>
      {steps.map((step: any) => (
        <span key={step.title}>{step.title}</span>
      ))}
    </div>
  ),
  buildOperationSteps: jest.fn(({ hasPayment }: OperationStepsConfig) =>
    hasPayment
      ? [{ title: 'Operação' }, { title: 'Período de Cobrança' }]
      : [{ title: 'Operação' }]
  )
}))

jest.mock('../store', () => ({
  useOperationsWizardStore: jest.fn()
}))

jest.mock('../services', () => ({
  usePostOperationService: jest.fn()
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) }
}))

const mockPostOperation = jest.fn(() => Promise.resolve())
const mockResetWizard = jest.fn()
const mockSetStepStatus = jest.fn()
const mockSetActiveStep = jest.fn()
const mockSetOperation = jest.fn()
const mockSetBillingPeriods = jest.fn()
const mockStartData = jest.fn()
const mockClearData = jest.fn()

const storedOperation = {
  name: 'Operação A',
  ownerId: 'owner-1',
  ownerName: 'Empresa A',
  gvOperationMode: 0,
  hasPayment: true,
  pixEnabled: true,
  creditCardEnabled: true,
  debitCardEnabled: true,
  hasLimitTime: true,
  showMultipleAskToFinish: false,
  daysSettings: []
}

const formValues: IOperationFormValues = {
  name: 'Operação A',
  owner: 'owner-1_Empresa A',
  operationMode: '0',
  showMultipleAskToFinish: false,
  hasPayment: true,
  pixEnabled: true,
  creditCardEnabled: true,
  debitCardEnabled: true,
  hasLimitTime: true
}

const lastConfig = (): OperationStepsConfig => {
  const calls = (buildOperationSteps as jest.Mock).mock.calls
  return calls[calls.length - 1][0]
}

const renderComponent = () =>
  render(
    <BrowserRouter>
      <GuardaVolumesOperationsAdd />
    </BrowserRouter>
  )

beforeEach(() => {
  jest.clearAllMocks()
  ;(useOperationsWizardStore as jest.Mock).mockReturnValue({
    wizard: {
      activeStep: 0,
      stepStatus: [undefined, undefined, undefined],
      resetWizard: mockResetWizard,
      setStepStatus: mockSetStepStatus,
      setActiveStep: mockSetActiveStep
    },
    data: {
      operation: storedOperation,
      setOperation: mockSetOperation,
      setBillingPeriods: mockSetBillingPeriods,
      startData: mockStartData,
      clearData: mockClearData
    }
  })
  ;(usePostOperationService as jest.Mock).mockReturnValue({
    postOperation: mockPostOperation,
    operationLoading: false
  })
})

describe('GuardaVolumesOperationsAdd', () => {
  describe('Renderização', () => {
    it('deve renderizar o título "Incluir Tarifa"', () => {
      renderComponent()
      expect(screen.getByText('Incluir Tarifa')).toBeInTheDocument()
    })

    it('deve renderizar as etapas do wizard', () => {
      renderComponent()
      expect(screen.getByTestId('step-tabs')).toBeInTheDocument()
      expect(screen.getByText('Operação')).toBeInTheDocument()
      expect(screen.getByText('Período de Cobrança')).toBeInTheDocument()
    })

    it('deve zerar o wizard e a store ao abrir', () => {
      renderComponent()
      expect(mockResetWizard).toHaveBeenCalled()
      expect(mockStartData).toHaveBeenCalled()
    })

    it('deve começar com os valores padrão do formulário', () => {
      renderComponent()
      expect(lastConfig().operationInitialValues).toEqual({
        name: '',
        owner: '',
        operationMode: '0',
        showMultipleAskToFinish: false,
        hasPayment: true,
        pixEnabled: true,
        creditCardEnabled: true,
        debitCardEnabled: true,
        hasLimitTime: true
      })
    })

    it('deve limpar a store ao sair da tela', async () => {
      const { unmount } = renderComponent()
      mockClearData.mockClear()
      unmount()
      await waitFor(() => expect(mockClearData).toHaveBeenCalled())
    })
  })

  describe('Etapa de operação sem cobrança', () => {
    it('deve salvar direto, sem períodos nem tarifa adicional', async () => {
      renderComponent()
      await act(async () => {
        lastConfig().onOperationSubmit({ ...formValues, hasPayment: false })
      })

      expect(mockPostOperation).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Operação A',
          ownerId: 'owner-1',
          ownerName: 'Empresa A',
          hasPayment: false,
          hasExtraTax: false,
          billingPeriods: [],
          extraBilling: []
        })
      )
      expect(mockSetActiveStep).not.toHaveBeenCalled()
    })

    it('deve limpar a store e voltar para a listagem após salvar', async () => {
      renderComponent()
      await act(async () => {
        lastConfig().onOperationSubmit({ ...formValues, hasPayment: false })
      })

      expect(mockClearData).toHaveBeenCalled()
      expect(mockNavigate).toHaveBeenCalledWith('/guarda-volumes/operations')
    })
  })

  describe('Etapa de operação com cobrança', () => {
    it('deve guardar a operação e avançar para a etapa de cobrança', async () => {
      renderComponent()
      await act(async () => {
        lastConfig().onOperationSubmit(formValues)
      })

      expect(mockSetOperation).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Operação A',
          ownerId: 'owner-1',
          gvOperationMode: 0
        })
      )
      expect(mockSetBillingPeriods).toHaveBeenCalledWith([])
      expect(mockSetStepStatus).toHaveBeenCalledWith(0, 'success')
      expect(mockSetActiveStep).toHaveBeenCalledWith(1)
      expect(mockPostOperation).not.toHaveBeenCalled()
    })

    it('deve preservar os valores preenchidos ao trocar de etapa', async () => {
      renderComponent()
      await act(async () => {
        lastConfig().onOperationSubmit({ ...formValues, name: 'Editada' })
      })
      expect(lastConfig().operationInitialValues.name).toBe('Editada')
    })

    it('deve repassar o período de operação informado na etapa', async () => {
      renderComponent()
      const schedule = [
        { allDays: true, start: '2025-08-03T07:00:00', end: '2025-08-03T18:00:00' }
      ]
      await act(async () => {
        lastConfig().setScheduleSetting(schedule)
      })
      await act(async () => {
        lastConfig().onOperationSubmit({ ...formValues, hasPayment: false })
      })

      expect(mockPostOperation).toHaveBeenCalledWith(
        expect.objectContaining({ daysSettings: schedule })
      )
    })
  })

  describe('Etapa de período de cobrança', () => {
    const periods = [
      {
        uid: 'row-1',
        box: 0,
        price: 500,
        periodTime: 1,
        periodUnit: 'Hora',
        periodUnitId: 'u-hora'
      }
    ]

    it('deve enviar os períodos sem a chave interna uid', async () => {
      renderComponent()
      await act(async () => {
        lastConfig().setDataBillingPeriod(periods)
      })
      await act(async () => {
        lastConfig().onBillingSubmit()
      })

      const [payload] = mockPostOperation.mock.calls[0] as any[]
      expect(payload.billingPeriods[0]).not.toHaveProperty('uid')
      expect(payload.billingPeriods[0]).toMatchObject({ box: 0, price: 500 })
    })

    it('deve enviar a tarifa adicional quando não é preço único', async () => {
      renderComponent()
      const extra = [
        { box: 0, price: 300, periodTime: 1, periodUnit: 'Hora', periodUnitId: 'u-hora' }
      ]
      await act(async () => {
        lastConfig().setDataBillingPeriod(periods)
        lastConfig().setBillingTax(extra)
      })
      await act(async () => {
        lastConfig().onBillingSubmit()
      })

      expect(mockPostOperation).toHaveBeenCalledWith(
        expect.objectContaining({ hasExtraTax: true, extraBilling: extra })
      )
    })

    it('deve enviar sem tarifa adicional quando a cobrança é preço único', async () => {
      renderComponent()
      await act(async () => {
        lastConfig().setDataBillingPeriod([
          { uid: 'row-1', box: 0, price: 500, periodUnit: 'Preço único' }
        ])
        lastConfig().setBillingTax([{ box: 0, price: 300 }])
      })
      await act(async () => {
        lastConfig().onBillingSubmit()
      })

      expect(mockPostOperation).toHaveBeenCalledWith(
        expect.objectContaining({ hasExtraTax: false, extraBilling: [] })
      )
    })

    it('deve enviar junto os dados da operação guardados na store', async () => {
      renderComponent()
      await act(async () => {
        lastConfig().setDataBillingPeriod(periods)
      })
      await act(async () => {
        lastConfig().onBillingSubmit()
      })

      expect(mockPostOperation).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Operação A', ownerId: 'owner-1' })
      )
    })

    it('deve marcar a etapa como concluída e voltar para a listagem', async () => {
      renderComponent()
      await act(async () => {
        lastConfig().onBillingSubmit()
      })

      expect(mockSetStepStatus).toHaveBeenCalledWith(1, 'success')
      expect(mockNavigate).toHaveBeenCalledWith('/guarda-volumes/operations')
    })
  })

  describe('Cancelamento', () => {
    it('deve limpar a store e voltar para a listagem', () => {
      renderComponent()
      act(() => {
        lastConfig().onCancel()
      })
      expect(mockClearData).toHaveBeenCalled()
      expect(mockNavigate).toHaveBeenCalledWith('/guarda-volumes/operations')
    })
  })

  describe('Etapas visíveis', () => {
    it('deve esconder a etapa de cobrança ao desligar "Cobrar tarifas"', async () => {
      renderComponent()
      await act(async () => {
        lastConfig().onHasPaymentChange(false)
      })
      expect(screen.queryByText('Período de Cobrança')).not.toBeInTheDocument()
    })
  })
})
