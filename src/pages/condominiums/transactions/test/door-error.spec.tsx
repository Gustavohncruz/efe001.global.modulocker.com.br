/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import { FiltersProvider, useListingFilters } from '@/contexts/filters-context'
import { appThemeWrapper } from '@/theme'
import type { ITransactionsResponse } from '@/pages/condominiums/types/transactions'
import { TransactionsFilters } from '../components'
import { TransactionRow } from '../components/transaction-row'

jest.mock('@/services/condominiums', () => ({
  useGetCondominiums: () => ({ data: { data: [] } })
}))

jest.mock('@/hooks/useEnumFilterOptions', () => ({
  useEnumFilterOptions: (_p: any, _a: any, fallback: any) => fallback
}))

const DELIVERY_TOOLTIP = 'Falha ao abrir a porta na entrega'
const PICKUP_TOOLTIP = 'Falha ao abrir a porta na retirada'

const transaction = (
  fields: Partial<ITransactionsResponse>
): ITransactionsResponse =>
  ({
    id: 'del-1',
    code: 'LYI4591151',
    condoDescription: 'Condominio Isla',
    mlDescription: 'Armario',
    transactionState: 'FINISHED',
    fsmState: 'PICKED_FINISHED',
    tag: 14,
    size: 'P',
    createdAt: '2026-11-17T14:42:32.000Z',
    expiresAt: '2026-11-18T06:00:00.000Z',
    doorErrorOnDelivery: false,
    doorErrorOnPickup: false,
    residents: [],
    unit: [],
    ...fields
  }) as ITransactionsResponse

const renderRow = (fields: Partial<ITransactionsResponse>) =>
  render(appThemeWrapper(<TransactionRow transaction={transaction(fields)} />))

describe('ícones de falha de abertura na listagem', () => {
  it('sem falha nenhum ícone aparece', () => {
    renderRow({})

    expect(screen.queryByLabelText(DELIVERY_TOOLTIP)).not.toBeInTheDocument()
    expect(screen.queryByLabelText(PICKUP_TOOLTIP)).not.toBeInTheDocument()
  })

  it('falha na entrega mostra só o ícone da entrega', () => {
    renderRow({ doorErrorOnDelivery: true })

    expect(screen.getByLabelText(DELIVERY_TOOLTIP)).toBeInTheDocument()
    expect(screen.queryByLabelText(PICKUP_TOOLTIP)).not.toBeInTheDocument()
  })

  it('falha na retirada mostra só o ícone da retirada', () => {
    renderRow({ doorErrorOnPickup: true })

    expect(screen.queryByLabelText(DELIVERY_TOOLTIP)).not.toBeInTheDocument()
    expect(screen.getByLabelText(PICKUP_TOOLTIP)).toBeInTheDocument()
  })

  it('com as duas falhas os dois ícones aparecem, mesmo com a encomenda concluída', () => {
    renderRow({ doorErrorOnDelivery: true, doorErrorOnPickup: true })

    expect(screen.getByText('Retirada')).toBeInTheDocument()
    expect(screen.getByLabelText(DELIVERY_TOOLTIP)).toBeInTheDocument()
    expect(screen.getByLabelText(PICKUP_TOOLTIP)).toBeInTheDocument()
  })
})

describe('filtro de falha de abertura', () => {
  // Os filtros ativos moram na URL, que sobrevive de um caso para o outro.
  beforeEach(() => window.history.pushState({}, '', '/'))

  const Probe = () => {
    const { activeFilters } = useListingFilters()
    return <pre data-testid="filters">{JSON.stringify(activeFilters)}</pre>
  }

  const setup = () =>
    render(
      appThemeWrapper(
        <BrowserRouter>
          <FiltersProvider>
            <Probe />
            <TransactionsFilters open />
          </FiltersProvider>
        </BrowserRouter>
      )
    )

  const filters = () =>
    JSON.parse(screen.getByTestId('filters').textContent || '{}')

  const button = (label: string) =>
    screen.getAllByRole('button', { name: label })[0]

  it('uma falha sozinha filtra com eq', () => {
    setup()

    fireEvent.click(button('Falha na entrega'))
    expect(filters()['doorError[eq]']).toBe('DELIVERY')
    expect(filters()['doorError[in]']).toBeUndefined()

    fireEvent.click(button('Falha na entrega'))
    fireEvent.click(button('Falha na retirada'))
    expect(filters()['doorError[eq]']).toBe('PICKUP')
  })

  it('as duas juntas filtram com in e voltam a eq ao desmarcar uma', () => {
    setup()

    fireEvent.click(button('Falha na entrega'))
    fireEvent.click(button('Falha na retirada'))
    expect(filters()['doorError[in]']).toBe('DELIVERY,PICKUP')
    expect(filters()['doorError[eq]']).toBeUndefined()

    fireEvent.click(button('Falha na entrega'))
    expect(filters()['doorError[eq]']).toBe('PICKUP')
    expect(filters()['doorError[in]']).toBeUndefined()
  })

  it('convive com o status e sai ao desmarcar', () => {
    setup()

    fireEvent.click(button('Aguard. retirada'))
    fireEvent.click(button('Falha na retirada'))
    expect(filters()['transactionState[eq]']).toBe('WAITING_PICKUP')
    expect(filters()['doorError[eq]']).toBe('PICKUP')

    fireEvent.click(button('Falha na retirada'))
    expect(filters()['doorError[eq]']).toBeUndefined()
    expect(filters()['transactionState[eq]']).toBe('WAITING_PICKUP')
  })
})
