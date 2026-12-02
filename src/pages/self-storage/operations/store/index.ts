import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Operation, DataBillingPeriods, OperationSettingResponse } from '../types'

type StepStatus = 'success' | 'error' | undefined

interface WizardStore {
  activeStep: number
  stepStatus: StepStatus[]
  setActiveStep: (step: number) => void
  setStepStatus: (index: number, status: StepStatus) => void
  resetWizard: () => void
}

interface OperationDataStore {
  operation: Operation
  billingPeriods: DataBillingPeriods[]
  responseData: OperationSettingResponse
  setOperation: (data: Partial<Operation>) => void
  setBillingPeriods: (data: DataBillingPeriods[]) => void
  setResponseData: (mode: 'set' | 'reset', data?: OperationSettingResponse) => void
  startData: () => void
  clearData: () => void
}

export const initialDataOperation: Operation = {
  name: '',
  ownerId: '',
  ownerName: '',
  hasPayment: true,
  pixEnabled: true,
  creditCardEnabled: true,
  debitCardEnabled: true,
  hasLimitTime: false,
  gvOperationMode: 0,
  showMultipleAskToFinish: false,
  daysSettings: [],
}

const initialDataResponse: OperationSettingResponse = {
  id: '',
  ownerId: '',
  ownerName: '',
  name: '',
  hasPayment: true,
  pixEnabled: true,
  creditCardEnabled: true,
  debitCardEnabled: true,
  hasLimitTime: false,
  showMultipleAskToFinish: false,
  gvOperationMode: '',
  createdAt: '',
  state: 'inactive',
  billingPeriods: [],
  daysSettings: [],
}

const wizardStore = create<WizardStore>((set) => ({
  activeStep: 0,
  stepStatus: [undefined, undefined, undefined],
  setActiveStep: (step) => set({ activeStep: step }),
  setStepStatus: (index, status) =>
    set((state) => ({
      stepStatus: state.stepStatus.map((s, i) => (i === index ? status : s)) as StepStatus[],
    })),
  resetWizard: () =>
    set({ activeStep: 0, stepStatus: [undefined, undefined, undefined] }),
}))

const operationDataStore = create(
  persist<OperationDataStore>(
    (set, get) => ({
      operation: initialDataOperation,
      billingPeriods: [],
      responseData: initialDataResponse,
      setOperation: (data) => {
        const { operation } = get()
        set({ operation: { ...operation, ...data } })
      },
      setBillingPeriods: (data) => set({ billingPeriods: [...data] }),
      setResponseData: (mode, data) =>
        set({ responseData: mode === 'reset' ? initialDataResponse : data! }),
      startData: () =>
        set({
          operation: initialDataOperation,
          billingPeriods: [],
          responseData: initialDataResponse,
        }),
      // Zerar o estado não apaga o registro persistido: `persist` regrava a cada
      // `set`. Só `clearStorage` remove a chave do localStorage ao fim do wizard.
      clearData: () => {
        set({
          operation: initialDataOperation,
          billingPeriods: [],
          responseData: initialDataResponse,
        })
        operationDataStore.persist.clearStorage()
      },
    }),
    { name: 'ML-SSOP' }
  )
)

export const useOperationsWizardStore = () => {
  const wizard = {
    activeStep: wizardStore((s) => s.activeStep),
    stepStatus: wizardStore((s) => s.stepStatus),
    setActiveStep: wizardStore((s) => s.setActiveStep),
    setStepStatus: wizardStore((s) => s.setStepStatus),
    resetWizard: wizardStore((s) => s.resetWizard),
  }
  const data = {
    operation: operationDataStore((s) => s.operation),
    billingPeriods: operationDataStore((s) => s.billingPeriods),
    responseData: operationDataStore((s) => s.responseData),
    setOperation: operationDataStore((s) => s.setOperation),
    setBillingPeriods: operationDataStore((s) => s.setBillingPeriods),
    setResponseData: operationDataStore((s) => s.setResponseData),
    startData: operationDataStore((s) => s.startData),
    clearData: operationDataStore((s) => s.clearData),
  }
  return { wizard, data }
}
