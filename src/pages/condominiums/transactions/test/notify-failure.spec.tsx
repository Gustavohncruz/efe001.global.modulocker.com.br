import { render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import type { ITransactionsResponse } from '@/pages/condominiums/types/transactions'
import { TransactionRow } from '../components/transaction-row'

const resident = (name: string) => ({ name, phone: '5511999990000' })

const transaction = (
  fields: Partial<ITransactionsResponse>
): ITransactionsResponse =>
  ({
    id: 'del-1',
    code: 'LYI4591151',
    condoDescription: 'Condominio Isla',
    mlDescription: 'Armario',
    transactionState: 'WAITING_PICKUP',
    fsmState: 'DELIVERY_NOTIFY_RESIDENT_FAILED',
    tag: 14,
    size: 'P',
    createdAt: '2026-11-17T14:42:32.000Z',
    expiresAt: '2026-11-18T06:00:00.000Z',
    notifyResidentFailed: false,
    residents: [resident('Fulano')],
    unit: [],
    ...fields
  }) as ITransactionsResponse

describe('aviso de falha ao notificar o morador', () => {
  it('destinatário único: falhou ao notificar o morador', () => {
    render(
      appThemeWrapper(
        <TransactionRow
          transaction={transaction({ notifyResidentFailed: true })}
        />
      )
    )

    expect(
      screen.getByLabelText('Falhou ao notificar o morador')
    ).toBeInTheDocument()
  })

  it('vários destinatários: falhou ao notificar todos os moradores', () => {
    render(
      appThemeWrapper(
        <TransactionRow
          transaction={transaction({
            notifyResidentFailed: true,
            residents: [resident('Fulano'), resident('Ciclano')]
          })}
        />
      )
    )

    expect(
      screen.getByLabelText('Falhou ao notificar todos os moradores')
    ).toBeInTheDocument()
  })

  it('sem falha não mostra o aviso', () => {
    render(appThemeWrapper(<TransactionRow transaction={transaction({})} />))

    expect(
      screen.queryByLabelText(/Falhou ao notificar/)
    ).not.toBeInTheDocument()
  })
})
