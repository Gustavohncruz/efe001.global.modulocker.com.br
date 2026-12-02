/* eslint-disable @typescript-eslint/no-explicit-any */

import { render, screen } from '@testing-library/react'
import { buildOperationSteps } from '../components/operation-steps'
import type { OperationStepsConfig } from '../components/operation-steps'

jest.mock('../components/form-operation', () => ({
  FormOperation: ({ confirmLabel, existingBillingPeriods }: any) => (
    <div
      data-testid="form-operation"
      data-confirm-label={confirmLabel}
      data-periods={existingBillingPeriods?.length ?? 0}
    />
  )
}))

jest.mock('../components/form-billing-period', () => ({
  FormBillingPeriod: ({ confirmLabel, hasLimitTime, onBack }: any) => (
    <div
      data-testid="form-billing"
      data-confirm-label={confirmLabel}
      data-has-limit-time={String(hasLimitTime)}
    >
      <button data-testid="billing-back" onClick={onBack}>
        Voltar
      </button>
    </div>
  )
}))

const mockSetActiveStep = jest.fn()

const buildConfig = (
  overrides: Partial<OperationStepsConfig> = {}
): OperationStepsConfig => ({
  stepStatus: [undefined, undefined, undefined],
  loading: false,
  operationInitialValues: {
    name: '',
    owner: '',
    operationMode: '0',
    showMultipleAskToFinish: false,
    hasPayment: true,
    pixEnabled: true,
    creditCardEnabled: true,
    debitCardEnabled: true,
    hasLimitTime: false
  },
  scheduleSetting: [],
  setScheduleSetting: jest.fn(),
  hasPayment: true,
  hasLimitTime: false,
  dataBillingPeriod: [],
  setDataBillingPeriod: jest.fn(),
  billingTax: [],
  setBillingTax: jest.fn(),
  onOperationSubmit: jest.fn(),
  onBillingSubmit: jest.fn(),
  onHasPaymentChange: jest.fn(),
  setActiveStep: mockSetActiveStep,
  onCancel: jest.fn(),
  ...overrides
})

beforeEach(() => jest.clearAllMocks())

describe('buildOperationSteps', () => {
  it('deve montar as duas etapas quando a operação cobra tarifas', () => {
    const steps = buildOperationSteps(buildConfig({ hasPayment: true }))
    expect(steps.map((s) => s.title)).toEqual(['Operação', 'Período de Cobrança'])
  })

  it('deve montar apenas a etapa de operação quando não há cobrança', () => {
    const steps = buildOperationSteps(buildConfig({ hasPayment: false }))
    expect(steps.map((s) => s.title)).toEqual(['Operação'])
  })

  it('deve repassar o status de cada etapa', () => {
    const steps = buildOperationSteps(
      buildConfig({ stepStatus: ['success', 'error', undefined] })
    )
    expect(steps[0].status).toBe('success')
    expect(steps[1].status).toBe('error')
  })

  it('deve rotular o botão da primeira etapa como "Próximo" quando há cobrança', () => {
    const [step] = buildOperationSteps(buildConfig({ hasPayment: true }))
    render(<>{step.content}</>)
    expect(
      screen.getByTestId('form-operation').getAttribute('data-confirm-label')
    ).toBe('Próximo')
  })

  it('deve rotular o botão da primeira etapa como "Salvar" sem cobrança', () => {
    const [step] = buildOperationSteps(buildConfig({ hasPayment: false }))
    render(<>{step.content}</>)
    expect(
      screen.getByTestId('form-operation').getAttribute('data-confirm-label')
    ).toBe('Salvar')
  })

  it('deve repassar os períodos já cadastrados para a etapa de operação', () => {
    const [step] = buildOperationSteps(
      buildConfig({ dataBillingPeriod: [{ box: 0 }, { box: 1 }] })
    )
    render(<>{step.content}</>)
    expect(screen.getByTestId('form-operation').getAttribute('data-periods')).toBe('2')
  })

  it('deve repassar hasLimitTime e o rótulo Salvar para a etapa de cobrança', () => {
    const steps = buildOperationSteps(buildConfig({ hasLimitTime: true }))
    render(<>{steps[1].content}</>)
    const billing = screen.getByTestId('form-billing')
    expect(billing.getAttribute('data-has-limit-time')).toBe('true')
    expect(billing.getAttribute('data-confirm-label')).toBe('Salvar')
  })

  it('deve voltar para a primeira etapa a partir da etapa de cobrança', () => {
    const steps = buildOperationSteps(buildConfig())
    render(<>{steps[1].content}</>)
    screen.getByTestId('billing-back').click()
    expect(mockSetActiveStep).toHaveBeenCalledWith(0)
  })
})
