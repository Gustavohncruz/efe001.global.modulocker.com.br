/* eslint-disable @typescript-eslint/no-explicit-any */

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import toast from 'react-hot-toast'
import { appThemeWrapper } from '@/theme'
import { FormOperation } from '../components/form-operation'
import { useLoginStore } from '@/store'
import { useGetOwner } from '@/services/self-storage'
import type { DataBillingPeriods, IOperationFormValues } from '../types'

jest.mock('@/components/wrappers-view', () => {
  const { Formik, Form } = jest.requireActual('formik')
  return {
    FormWrapper: ({
      children,
      onCancel,
      onBack,
      confirmLabel = 'Salvar',
      cancelLabel = 'Cancelar',
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      loading,
      ...formikProps
    }: any) => (
      <Formik {...formikProps}>
        <Form>
          <div>{children}</div>
          {onBack && (
            <button type="button" onClick={onBack}>
              Voltar
            </button>
          )}
          {onCancel && (
            <button type="button" onClick={onCancel}>
              {cancelLabel}
            </button>
          )}
          <button type="submit">{confirmLabel}</button>
        </Form>
      </Formik>
    )
  }
})

jest.mock('@/components/common', () => ({
  Modal: ({ open, title, text, onClose, onConfirm }: any) =>
    open ? (
      <div data-testid="modal">
        <span>{title}</span>
        <span>{text}</span>
        <button data-testid="modal-confirm" onClick={onConfirm}>
          Confirmar
        </button>
        <button data-testid="modal-close" onClick={onClose}>
          Cancelar
        </button>
      </div>
    ) : null,
  Tooltip: ({ children }: any) => <>{children}</>
}))

jest.mock('@/services/self-storage', () => ({
  useGetOwner: jest.fn()
}))

jest.mock('../components/schedule-setting', () => ({
  ScheduleSetting: ({ errorValidation }: any) => (
    <div data-testid="schedule-setting" data-error={String(Boolean(errorValidation))} />
  )
}))

jest.mock('@/store/login.store', () => ({
  useLoginStore: jest.fn()
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { error: jest.fn() }
}))

const baseValues: IOperationFormValues = {
  name: 'Operação A',
  owner: 'owner-1_Empresa A',
  operationMode: '0',
  showMultipleAskToFinish: false,
  hasPayment: true,
  pixEnabled: true,
  creditCardEnabled: true,
  debitCardEnabled: true,
  hasLimitTime: false
}

const setAccountType = (type: string) => {
  ;(useLoginStore as jest.Mock).mockReturnValue({ currentAccount: { type } })
}

interface RenderOptions {
  initialValues?: Partial<IOperationFormValues>
  scheduleSetting?: React.ComponentProps<typeof FormOperation>['scheduleSetting']
  existingBillingPeriods?: DataBillingPeriods[]
  confirmLabel?: string
}

const renderForm = ({
  initialValues = {},
  scheduleSetting = [],
  existingBillingPeriods = [],
  confirmLabel
}: RenderOptions = {}) => {
  const formSubmit = jest.fn()
  const onCancel = jest.fn()
  const onHasPaymentChange = jest.fn()
  const setScheduleSetting = jest.fn()

  render(
    appThemeWrapper(
      <FormOperation
        initialValues={{ ...baseValues, ...initialValues }}
        scheduleSetting={scheduleSetting}
        setScheduleSetting={setScheduleSetting}
        existingBillingPeriods={existingBillingPeriods}
        formSubmit={formSubmit}
        onHasPaymentChange={onHasPaymentChange}
        onCancel={onCancel}
        confirmLabel={confirmLabel}
      />
    )
  )

  return { formSubmit, onCancel, onHasPaymentChange, setScheduleSetting }
}

const switchOf = (label: string) =>
  screen.getByText(label).parentElement!.querySelector(
    '[role="switch"]'
  ) as HTMLButtonElement

const toggle = async (label: string) => {
  await act(async () => {
    fireEvent.click(switchOf(label))
  })
}

const submit = async (label = 'Próximo') => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: label }))
  })
}

const singlePricePeriod: DataBillingPeriods = {
  box: 0,
  price: 500,
  periodUnit: 'Preço único',
  justForPeriod: true
}

beforeEach(() => {
  jest.clearAllMocks()
  setAccountType('backoffice')
  ;(useGetOwner as jest.Mock).mockReturnValue({
    data: {
      data: [
        { id: 'owner-1', name: 'Empresa A' },
        { id: 'owner-2', name: 'Empresa B' }
      ]
    }
  })
})

describe('FormOperation', () => {
  describe('Renderização', () => {
    it('deve renderizar nome, modalidade e as flags da operação', () => {
      renderForm()
      expect(screen.getByText('Nome')).toBeInTheDocument()
      expect(screen.getByText('Modalidade')).toBeInTheDocument()
      expect(screen.getByText('Cobrar tarifas')).toBeInTheDocument()
      expect(screen.getByText('Limitar operação')).toBeInTheDocument()
    })

    it('deve exibir o campo de empresa apenas para backoffice', () => {
      renderForm()
      expect(screen.getByText('Empresa')).toBeInTheDocument()
    })

    it('não deve exibir o campo de empresa para conta que não é backoffice', () => {
      setAccountType('gvmanager')
      renderForm()
      expect(screen.queryByText('Empresa')).not.toBeInTheDocument()
    })

    it('deve listar as empresas vindas do serviço', async () => {
      renderForm({ initialValues: { owner: '' } })
      await act(async () => {
        fireEvent.click(screen.getByText('Selecionar empresa...'))
      })

      expect(screen.getByText('Empresa A')).toBeInTheDocument()
      expect(screen.getByText('Empresa B')).toBeInTheDocument()
    })

    it('deve exibir a empresa já escolhida', () => {
      renderForm()
      expect(screen.getByText('Empresa A')).toBeInTheDocument()
    })

    it('deve usar o rótulo de confirmação informado', () => {
      renderForm({ confirmLabel: 'Salvar' })
      expect(screen.getByRole('button', { name: 'Salvar' })).toBeInTheDocument()
    })
  })

  describe('Modalidade', () => {
    it('não deve exibir a pergunta de continuidade na modalidade única', () => {
      renderForm()
      expect(
        screen.queryByText(/Deseja continuar utilizando este box\?/)
      ).not.toBeInTheDocument()
    })

    it('deve exibir a pergunta de continuidade na modalidade livre', () => {
      renderForm({ initialValues: { operationMode: '1' } })
      expect(
        screen.getByText(/Deseja continuar utilizando este box\?/)
      ).toBeInTheDocument()
    })

    it('deve ligar a pergunta de continuidade ao escolher a modalidade', async () => {
      renderForm({ initialValues: { operationMode: '', showMultipleAskToFinish: false } })
      await act(async () => {
        fireEvent.click(screen.getByText('Selecionar modalidade...'))
      })
      await act(async () => {
        fireEvent.click(screen.getByText('Livre'))
      })

      const question = screen.getByText(/Deseja continuar utilizando este box\?/)
      expect(
        question.parentElement!.querySelector('[role="switch"]')
      ).toHaveAttribute('aria-checked', 'true')
    })
  })

  describe('Meios de pagamento', () => {
    it('deve exibir os meios de pagamento quando cobra tarifas', () => {
      renderForm()
      expect(screen.getByText('Meios de Pagamento')).toBeInTheDocument()
      expect(screen.getByText('Pix')).toBeInTheDocument()
      expect(screen.getByText('Cartão de Crédito')).toBeInTheDocument()
      expect(screen.getByText('Cartão de Débito')).toBeInTheDocument()
    })

    it('não deve exibir os meios de pagamento sem cobrança', () => {
      renderForm({ initialValues: { hasPayment: false } })
      expect(screen.queryByText('Meios de Pagamento')).not.toBeInTheDocument()
    })

    it('deve permitir desligar um meio quando ainda restam outros', async () => {
      renderForm()
      await toggle('Pix')
      expect(switchOf('Pix')).toHaveAttribute('aria-checked', 'false')
      expect(toast.error).not.toHaveBeenCalled()
    })

    it('deve impedir desligar o último meio de pagamento habilitado', async () => {
      renderForm({
        initialValues: { creditCardEnabled: false, debitCardEnabled: false }
      })
      await toggle('Pix')

      expect(toast.error).toHaveBeenCalledWith(
        'Deve haver pelo menos um meio de pagamento habilitado.'
      )
      expect(switchOf('Pix')).toHaveAttribute('aria-checked', 'true')
    })

    it('deve permitir religar um meio desligado', async () => {
      renderForm({ initialValues: { pixEnabled: false } })
      await toggle('Pix')
      expect(switchOf('Pix')).toHaveAttribute('aria-checked', 'true')
    })
  })

  describe('Desligar a cobrança de tarifas', () => {
    it('deve aplicar direto quando não há período cadastrado', async () => {
      const { onHasPaymentChange } = renderForm()
      await toggle('Cobrar tarifas')

      expect(screen.queryByTestId('modal')).not.toBeInTheDocument()
      expect(onHasPaymentChange).toHaveBeenCalledWith(false)
      expect(screen.queryByText('Meios de Pagamento')).not.toBeInTheDocument()
    })

    it('deve pedir confirmação quando há períodos cadastrados', async () => {
      const { onHasPaymentChange } = renderForm({
        existingBillingPeriods: [{ box: 0, price: 500 }]
      })
      await toggle('Cobrar tarifas')

      expect(screen.getByTestId('modal')).toBeInTheDocument()
      expect(
        screen.getByText(
          'Existe(m) período(s) de cobrança cadastrado(s). Ao desativar a cobrança de tarifas, e salvar as informações, todos os períodos serão excluídos.'
        )
      ).toBeInTheDocument()
      expect(onHasPaymentChange).not.toHaveBeenCalled()
      expect(screen.getByText('Meios de Pagamento')).toBeInTheDocument()
    })

    it('deve desligar a cobrança ao confirmar o aviso', async () => {
      const { onHasPaymentChange } = renderForm({
        existingBillingPeriods: [{ box: 0, price: 500 }]
      })
      await toggle('Cobrar tarifas')
      await act(async () => {
        fireEvent.click(screen.getByTestId('modal-confirm'))
      })

      expect(onHasPaymentChange).toHaveBeenCalledWith(false)
      expect(switchOf('Cobrar tarifas')).toHaveAttribute('aria-checked', 'false')
      expect(screen.queryByText('Meios de Pagamento')).not.toBeInTheDocument()
    })

    it('deve manter a cobrança ao cancelar o aviso', async () => {
      const { onHasPaymentChange } = renderForm({
        existingBillingPeriods: [{ box: 0, price: 500 }]
      })
      await toggle('Cobrar tarifas')
      await act(async () => {
        fireEvent.click(screen.getByTestId('modal-close'))
      })

      expect(onHasPaymentChange).not.toHaveBeenCalled()
      expect(switchOf('Cobrar tarifas')).toHaveAttribute('aria-checked', 'true')
      expect(screen.getByText('Meios de Pagamento')).toBeInTheDocument()
    })

    it('deve religar todos os meios de pagamento ao voltar a cobrar', async () => {
      renderForm({
        initialValues: { hasPayment: false, pixEnabled: false, creditCardEnabled: false }
      })
      await toggle('Cobrar tarifas')

      expect(switchOf('Pix')).toHaveAttribute('aria-checked', 'true')
      expect(switchOf('Cartão de Crédito')).toHaveAttribute('aria-checked', 'true')
    })
  })

  describe('Limitar operação', () => {
    it('não deve exibir o período de operação quando não é limitada', () => {
      renderForm()
      expect(screen.queryByTestId('schedule-setting')).not.toBeInTheDocument()
    })

    it('deve exibir o período de operação ao limitar', async () => {
      renderForm()
      await toggle('Limitar operação')
      expect(screen.getByTestId('schedule-setting')).toBeInTheDocument()
    })

    it('deve desligar direto quando não há cobrança de preço único', async () => {
      renderForm({ initialValues: { hasLimitTime: true } })
      await toggle('Limitar operação')

      expect(screen.queryByTestId('modal')).not.toBeInTheDocument()
      expect(switchOf('Limitar operação')).toHaveAttribute('aria-checked', 'false')
    })

    it('deve pedir confirmação para desligar com cobrança de preço único', async () => {
      renderForm({
        initialValues: { hasLimitTime: true },
        existingBillingPeriods: [singlePricePeriod]
      })
      await toggle('Limitar operação')

      expect(screen.getByTestId('modal')).toBeInTheDocument()
      expect(
        screen.getByText(
          'Existe(m) período(s) de cobrança cadastrado(s) com preço único. Ao desativar o campo limitar operação, e salvar as informações, todos os períodos serão excluídos.'
        )
      ).toBeInTheDocument()
      expect(switchOf('Limitar operação')).toHaveAttribute('aria-checked', 'true')
    })

    it('deve desligar ao confirmar o aviso de preço único', async () => {
      renderForm({
        initialValues: { hasLimitTime: true },
        existingBillingPeriods: [singlePricePeriod]
      })
      await toggle('Limitar operação')
      await act(async () => {
        fireEvent.click(screen.getByTestId('modal-confirm'))
      })

      expect(switchOf('Limitar operação')).toHaveAttribute('aria-checked', 'false')
      expect(screen.queryByTestId('schedule-setting')).not.toBeInTheDocument()
    })

    it('deve manter ligado ao cancelar o aviso de preço único', async () => {
      renderForm({
        initialValues: { hasLimitTime: true },
        existingBillingPeriods: [singlePricePeriod]
      })
      await toggle('Limitar operação')
      await act(async () => {
        fireEvent.click(screen.getByTestId('modal-close'))
      })

      expect(switchOf('Limitar operação')).toHaveAttribute('aria-checked', 'true')
      expect(screen.getByTestId('schedule-setting')).toBeInTheDocument()
    })
  })

  describe('Validação', () => {
    it('deve exigir o nome da operação', async () => {
      const { formSubmit } = renderForm({ initialValues: { name: '' } })
      await submit()

      await waitFor(() => {
        expect(screen.getByText('Nome é obrigatório')).toBeInTheDocument()
      })
      expect(formSubmit).not.toHaveBeenCalled()
    })

    it('deve exigir a modalidade', async () => {
      const { formSubmit } = renderForm({ initialValues: { operationMode: '' } })
      await submit()

      await waitFor(() => {
        expect(screen.getByText('Modalidade é obrigatória')).toBeInTheDocument()
      })
      expect(formSubmit).not.toHaveBeenCalled()
    })

    it('deve exigir a empresa para backoffice', async () => {
      const { formSubmit } = renderForm({ initialValues: { owner: '' } })
      await submit()

      await waitFor(() => {
        expect(
          screen.getByText('É obrigatório escolher uma empresa para a operação')
        ).toBeInTheDocument()
      })
      expect(formSubmit).not.toHaveBeenCalled()
    })

    it('deve liberar o envio depois de escolher a empresa', async () => {
      const { formSubmit } = renderForm({ initialValues: { owner: '' } })
      await submit()
      await waitFor(() => {
        expect(
          screen.getByText('É obrigatório escolher uma empresa para a operação')
        ).toBeInTheDocument()
      })

      await act(async () => {
        fireEvent.click(screen.getByText('Selecionar empresa...'))
      })
      await act(async () => {
        fireEvent.click(screen.getByText('Empresa B'))
      })
      await submit()

      await waitFor(() => {
        expect(formSubmit).toHaveBeenCalledWith(
          expect.objectContaining({ owner: 'owner-2_Empresa B' })
        )
      })
      expect(
        screen.queryByText('É obrigatório escolher uma empresa para a operação')
      ).not.toBeInTheDocument()
    })

    it('não deve exigir a empresa para conta que não é backoffice', async () => {
      setAccountType('gvmanager')
      const { formSubmit } = renderForm({ initialValues: { owner: '' } })
      await submit()

      await waitFor(() => {
        expect(formSubmit).toHaveBeenCalledTimes(1)
      })
    })

    it('deve bloquear o envio da operação limitada sem período cadastrado', async () => {
      const { formSubmit } = renderForm({
        initialValues: { hasLimitTime: true },
        scheduleSetting: []
      })
      await submit()

      expect(formSubmit).not.toHaveBeenCalled()
      await waitFor(() => {
        expect(screen.getByTestId('schedule-setting').getAttribute('data-error')).toBe(
          'true'
        )
      })
    })

    it('deve permitir o envio da operação limitada com período cadastrado', async () => {
      const { formSubmit } = renderForm({
        initialValues: { hasLimitTime: true },
        scheduleSetting: [
          { allDays: true, start: '2025-08-03T07:00:00', end: '2025-08-03T18:00:00' }
        ]
      })
      await submit()

      await waitFor(() => {
        expect(formSubmit).toHaveBeenCalledTimes(1)
      })
      expect(screen.getByTestId('schedule-setting').getAttribute('data-error')).toBe(
        'false'
      )
    })
  })

  describe('Submissão', () => {
    it('deve enviar os valores do formulário', async () => {
      const { formSubmit } = renderForm()
      await submit()

      await waitFor(() => {
        expect(formSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'Operação A',
            owner: 'owner-1_Empresa A',
            operationMode: '0',
            hasPayment: true
          })
        )
      })
    })

    it('deve enviar as flags alteradas na tela', async () => {
      const { formSubmit } = renderForm()
      await toggle('Pix')
      await submit()

      await waitFor(() => {
        expect(formSubmit).toHaveBeenCalledWith(
          expect.objectContaining({ pixEnabled: false })
        )
      })
    })
  })

  describe('Cancelamento', () => {
    it('deve chamar onCancel ao clicar em Cancelar', () => {
      const { onCancel } = renderForm()
      fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
      expect(onCancel).toHaveBeenCalled()
    })
  })
})
