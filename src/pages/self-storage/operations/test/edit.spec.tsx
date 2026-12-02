/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { act, render, screen, waitFor } from '@testing-library/react'
import GuardaVolumesOperationsEdit from '../edit'
import { buildOperationSteps } from '../components'
import { useOperationsWizardStore } from '../store'
import { usePutOperationService } from '../services'
import { useLoginStore } from '@/store'
import type { OperationStepsConfig } from '../components/operation-steps'
import type { IOperationFormValues, OperationSettingResponse } from '../types'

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

jest.mock('../components/view-operation', () => ({
  ViewOperation: ({ data }: any) => (
    <div data-testid="view-operation">{data?.name}</div>
  )
}))

jest.mock('../store', () => ({
  useOperationsWizardStore: jest.fn()
}))

jest.mock('../services', () => ({
  usePutOperationService: jest.fn()
}))

jest.mock('@/store/login.store', () => ({
  useLoginStore: jest.fn()
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { promise: jest.fn((promise: Promise<any>) => promise) }
}))

const mockPutOperation = jest.fn(() => Promise.resolve())
const mockResetWizard = jest.fn()
const mockSetStepStatus = jest.fn()
const mockSetActiveStep = jest.fn()
const mockSetOperation = jest.fn()
const mockClearData = jest.fn()

const responseData: OperationSettingResponse = {
  id: 'op-1',
  name: 'Operação A',
  ownerId: 'owner-1',
  ownerName: 'Empresa A',
  hasPayment: true,
  pixEnabled: true,
  creditCardEnabled: false,
  debitCardEnabled: true,
  hasLimitTime: true,
  showMultipleAskToFinish: true,
  gvOperationMode: 'MultipleDoorOpenings',
  state: 'active',
  createdAt: '2025-08-03T10:00:00.000Z',
  daysSettings: [
    { allDays: true, start: '2025-08-03T07:00:00', end: '2025-08-03T18:00:00' }
  ],
  billingPeriods: [
    { box: 'M', price: 500, periodTime: 1, periodUnit: 'Hora', periodUnitId: 'u-hora' }
  ],
  extraBilling: [
    { box: 'M', price: 300, periodTime: 2, periodUnit: 'Hora', periodUnitId: 'u-hora' }
  ]
}

const storedOperation = {
  id: 'op-1',
  name: 'Operação A',
  ownerId: 'owner-1',
  ownerName: 'Empresa A',
  gvOperationMode: 1,
  hasPayment: true,
  pixEnabled: true,
  creditCardEnabled: false,
  debitCardEnabled: true,
  hasLimitTime: true,
  showMultipleAskToFinish: true,
  daysSettings: responseData.daysSettings
}

const formValues: IOperationFormValues = {
  name: 'Operação Editada',
  owner: 'owner-1_Empresa A',
  operationMode: '1',
  showMultipleAskToFinish: true,
  hasPayment: true,
  pixEnabled: true,
  creditCardEnabled: false,
  debitCardEnabled: true,
  hasLimitTime: true
}

const setAccountType = (type: string) => {
  ;(useLoginStore as jest.Mock).mockReturnValue({ currentAccount: { type } })
}

const setStore = (data: Partial<OperationSettingResponse> = responseData) => {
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
      responseData: data,
      setOperation: mockSetOperation,
      clearData: mockClearData
    }
  })
}

const lastConfig = (): OperationStepsConfig => {
  const calls = (buildOperationSteps as jest.Mock).mock.calls
  return calls[calls.length - 1][0]
}

const renderComponent = () =>
  render(
    <BrowserRouter>
      <GuardaVolumesOperationsEdit />
    </BrowserRouter>
  )

beforeEach(() => {
  jest.clearAllMocks()
  setAccountType('backoffice')
  setStore()
  ;(usePutOperationService as jest.Mock).mockReturnValue({
    putOperation: mockPutOperation,
    operationLoading: false
  })
})

describe('GuardaVolumesOperationsEdit', () => {
  describe('Renderização', () => {
    it('deve renderizar o título "Editar Operação"', () => {
      renderComponent()
      expect(screen.getByText('Editar Operação')).toBeInTheDocument()
    })

    it('deve renderizar as etapas do wizard para conta que edita', () => {
      renderComponent()
      expect(screen.getByTestId('step-tabs')).toBeInTheDocument()
      expect(screen.queryByTestId('view-operation')).not.toBeInTheDocument()
    })

    it('deve zerar as etapas ao abrir', () => {
      renderComponent()
      expect(mockResetWizard).toHaveBeenCalled()
    })

    it('deve limpar a store ao sair da tela', async () => {
      const { unmount } = renderComponent()
      mockClearData.mockClear()
      unmount()
      await waitFor(() => expect(mockClearData).toHaveBeenCalled())
    })
  })

  describe('Somente leitura para gvowner', () => {
    it('deve exibir a visualização em vez do wizard', () => {
      setAccountType('gvowner')
      renderComponent()
      expect(screen.getByTestId('view-operation')).toBeInTheDocument()
      expect(screen.queryByTestId('step-tabs')).not.toBeInTheDocument()
    })

    it('deve repassar a operação para a visualização', () => {
      setAccountType('gvowner')
      renderComponent()
      expect(screen.getByTestId('view-operation').textContent).toBe('Operação A')
    })
  })

  describe('Valores iniciais', () => {
    it('deve montar os valores do formulário a partir da operação', () => {
      renderComponent()
      expect(lastConfig().operationInitialValues).toEqual({
        name: 'Operação A',
        owner: 'owner-1_Empresa A',
        operationMode: '1',
        showMultipleAskToFinish: true,
        hasPayment: true,
        pixEnabled: true,
        creditCardEnabled: false,
        debitCardEnabled: true,
        hasLimitTime: true
      })
    })

    it('deve carregar o período de operação já cadastrado', () => {
      renderComponent()
      expect(lastConfig().scheduleSetting).toEqual(responseData.daysSettings)
    })

    it('deve normalizar o box dos períodos de cobrança e dar chave interna', () => {
      renderComponent()
      const [period] = lastConfig().dataBillingPeriod
      expect(period.box).toBe(1)
      expect(period.uid).toBeTruthy()
    })

    it('deve carregar a tarifa adicional existente por box', () => {
      renderComponent()
      expect(lastConfig().billingTax).toEqual([
        {
          box: 1,
          price: 300,
          periodTime: 2,
          periodUnit: 'Hora',
          periodUnitId: 'u-hora'
        }
      ])
    })

    it('deve começar sem a etapa de cobrança quando a operação não cobra', () => {
      setStore({ ...responseData, hasPayment: false })
      renderComponent()
      expect(screen.queryByText('Período de Cobrança')).not.toBeInTheDocument()
    })
  })

  describe('Etapa de operação sem cobrança', () => {
    it('deve salvar direto, apagando períodos e tarifa adicional', async () => {
      renderComponent()
      await act(async () => {
        lastConfig().onOperationSubmit({ ...formValues, hasPayment: false })
      })

      expect(mockPutOperation).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'op-1',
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
    it('deve guardar a operação com o id e avançar para a cobrança', async () => {
      renderComponent()
      await act(async () => {
        lastConfig().onOperationSubmit(formValues)
      })

      expect(mockSetOperation).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'op-1',
          name: 'Operação Editada',
          ownerId: 'owner-1',
          gvOperationMode: 1
        })
      )
      expect(mockSetStepStatus).toHaveBeenCalledWith(0, 'success')
      expect(mockSetActiveStep).toHaveBeenCalledWith(1)
      expect(mockPutOperation).not.toHaveBeenCalled()
    })

    it('deve preservar os valores editados ao trocar de etapa', async () => {
      renderComponent()
      await act(async () => {
        lastConfig().onOperationSubmit(formValues)
      })
      expect(lastConfig().operationInitialValues.name).toBe('Operação Editada')
    })
  })

  describe('Etapa de período de cobrança', () => {
    it('deve enviar os períodos sem a chave interna uid', async () => {
      renderComponent()
      await act(async () => {
        lastConfig().onBillingSubmit()
      })

      const [payload] = mockPutOperation.mock.calls[0] as any[]
      expect(payload.billingPeriods[0]).not.toHaveProperty('uid')
      expect(payload.billingPeriods[0]).toMatchObject({ box: 1, price: 500 })
    })

    it('deve enviar a tarifa adicional quando não é preço único', async () => {
      renderComponent()
      await act(async () => {
        lastConfig().onBillingSubmit()
      })

      expect(mockPutOperation).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'op-1',
          hasExtraTax: true,
          extraBilling: [
            {
              box: 1,
              price: 300,
              periodTime: 2,
              periodUnit: 'Hora',
              periodUnitId: 'u-hora'
            }
          ]
        })
      )
    })

    it('deve enviar sem tarifa adicional quando a cobrança é preço único', async () => {
      setStore({
        ...responseData,
        billingPeriods: [{ box: 'M', price: 500, periodUnit: 'Preço único' }]
      })
      renderComponent()
      await act(async () => {
        lastConfig().onBillingSubmit()
      })

      expect(mockPutOperation).toHaveBeenCalledWith(
        expect.objectContaining({ hasExtraTax: false, extraBilling: [] })
      )
    })

    it('deve marcar a etapa como concluída e voltar para a listagem', async () => {
      renderComponent()
      await act(async () => {
        lastConfig().onBillingSubmit()
      })

      expect(mockSetStepStatus).toHaveBeenCalledWith(1, 'success')
      expect(mockClearData).toHaveBeenCalled()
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
})
