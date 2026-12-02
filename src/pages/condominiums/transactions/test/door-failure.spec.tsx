import { fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import type {
  IDeliveryVideo,
  ITransactionDetailsResponse,
  ITransactionSteps,
  ITransactionsResponse
} from '@/pages/condominiums/types/transactions'
import {
  findFailedPickupSession,
  groupVideoSessions,
  lastPickupDoorError,
  resolveTransactionStatus
} from '../helpers'
import { TransactionRow } from '../components/transaction-row'
import { TransactionHeader } from '../details/components/transaction-header'
import { TransactionHistory } from '../details/components/transaction-history'

/**
 * @param at data ISO; vazio simula passo que ainda não aconteceu
 */
const step = (name: string, at = '2026-10-06T10:00:00.000Z'): ITransactionSteps => ({
  step: name,
  order: 0,
  at,
  args: {},
  title: name,
  description: ''
})

/**
 * @param startedAt início da gravação em epoch ms
 */
const video = (
  sessionId: string,
  kind: IDeliveryVideo['kind'],
  startedAt: number
): IDeliveryVideo => ({
  id: `${sessionId}-v`,
  sessionId,
  kind,
  position: 0,
  name: 'Frente',
  durationMs: 1000,
  width: 1,
  height: 1,
  firstSampleWallClockMs: String(startedAt),
  expiresAt: '2026-10-23T00:00:00.000Z',
  hasThumbnail: false
})

const details = (
  fields: Partial<ITransactionDetailsResponse>
): ITransactionDetailsResponse =>
  ({
    id: 'del-1',
    code: 'ZHP7568252',
    condoDescription: 'Condominio Isla',
    mlDescription: 'Armario',
    tag: 12,
    size: 'M',
    residents: [],
    unitKinds: [],
    steps: [],
    expiresAt: '2026-10-10T10:00:00.000Z',
    createdAt: '2026-10-05T10:00:00.000Z',
    ...fields
  }) as ITransactionDetailsResponse

describe('resolveTransactionStatus', () => {
  it('falha de porta na retirada aparece como aguardando retirada', () => {
    expect(
      resolveTransactionStatus('EXCEPTION_ON_DOOR_OPEN', 'PICKUP_DOOR_ERROR')
    ).toEqual({ status: 'WAITING_PICKUP', pickupDoorFailure: true })
  })

  it('falha de porta na entrega continua como falha de abertura', () => {
    expect(
      resolveTransactionStatus('EXCEPTION_ON_DOOR_OPEN', 'DELIVERY_DOOR_ERROR')
    ).toEqual({ status: 'EXCEPTION_ON_DOOR_OPEN', pickupDoorFailure: false })
  })

  it('os demais estados passam sem mudança', () => {
    expect(resolveTransactionStatus('FINISHED', 'PICKED_FINISHED')).toEqual({
      status: 'FINISHED',
      pickupDoorFailure: false
    })
  })
})

describe('gravação da retirada com falha', () => {
  it('pega o último passo de falha na retirada que já aconteceu', () => {
    const steps = [
      step('DOOR_ERROR_ON_PICKUP', '2026-10-06T10:00:00.000Z'),
      step('DOOR_ERROR_ON_PICKUP', '2026-10-06T11:00:00.000Z'),
      step('DOOR_ERROR_ON_PICKUP', '')
    ]

    expect(lastPickupDoorError(steps)?.at).toBe('2026-10-06T11:00:00.000Z')
  })

  it('escolhe a última retirada iniciada até a falha', () => {
    const failureAt = '2026-10-06T11:00:00.000Z'
    const limit = new Date(failureAt).getTime()
    const sessions = groupVideoSessions([
      video('depois', 'PICKUP', limit + 1),
      video('entrega', 'DELIVERY', limit - 3000),
      video('primeira', 'PICKUP', limit - 2000),
      video('segunda', 'PICKUP', limit - 1000)
    ])

    expect(sessions.map((session) => session.sessionId)).toEqual([
      'entrega',
      'primeira',
      'segunda',
      'depois'
    ])
    expect(findFailedPickupSession(sessions, failureAt)).toBe('segunda')
  })

  it('sem passo de falha nenhuma gravação é marcada', () => {
    const sessions = groupVideoSessions([video('retirada', 'PICKUP', 1)])

    expect(findFailedPickupSession(sessions, undefined)).toBeUndefined()
  })
})

describe('cabeçalho do detalhe', () => {
  it('mostra aguardando retirada e o aviso com o atalho para o vídeo', () => {
    const onShow = jest.fn()
    render(
      appThemeWrapper(
        <TransactionHeader
          data={details({
            transactionState: 'EXCEPTION_ON_DOOR_OPEN',
            fsmState: 'PICKUP_DOOR_ERROR',
            steps: [step('DOOR_ERROR_ON_PICKUP')]
          })}
          onShowPickupVideo={onShow}
        />
      )
    )

    expect(screen.getByText('Aguard. retirada')).toBeInTheDocument()
    expect(screen.getByText('Falha ao abrir a porta')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Ver vídeo da retirada'))
    expect(onShow).toHaveBeenCalled()
  })

  it('sem gravação da retirada o aviso não oferece o vídeo', () => {
    render(
      appThemeWrapper(
        <TransactionHeader
          data={details({
            transactionState: 'EXCEPTION_ON_DOOR_OPEN',
            fsmState: 'PICKUP_DOOR_ERROR'
          })}
        />
      )
    )

    expect(screen.getByText('Falha ao abrir a porta')).toBeInTheDocument()
    expect(screen.queryByText('Ver vídeo da retirada')).not.toBeInTheDocument()
  })

  it('falha na entrega mantém o status de falha e não mostra o aviso', () => {
    render(
      appThemeWrapper(
        <TransactionHeader
          data={details({
            transactionState: 'EXCEPTION_ON_DOOR_OPEN',
            fsmState: 'DELIVERY_DOOR_ERROR'
          })}
        />
      )
    )

    expect(screen.getByText('Falha abertura')).toBeInTheDocument()
    expect(screen.queryByText('Falha ao abrir a porta')).not.toBeInTheDocument()
  })
})

describe('histórico do detalhe', () => {
  it('o passo de falha na retirada leva ao vídeo', () => {
    const onShow = jest.fn()
    render(
      appThemeWrapper(
        <TransactionHistory
          steps={[step('WAITING_PICKUP'), step('DOOR_ERROR_ON_PICKUP')]}
          onShowPickupVideo={onShow}
        />
      )
    )

    fireEvent.click(screen.getByText('Ver vídeo'))
    expect(onShow).toHaveBeenCalled()
  })

  it('falha na entrega não oferece vídeo da retirada', () => {
    render(
      appThemeWrapper(
        <TransactionHistory
          steps={[step('DOOR_ERROR_ON_DELIVERY')]}
          onShowPickupVideo={jest.fn()}
        />
      )
    )

    expect(screen.queryByText('Ver vídeo')).not.toBeInTheDocument()
  })
})

describe('linha da listagem', () => {
  it('falha na retirada mostra aguardando retirada com o aviso', () => {
    render(
      appThemeWrapper(
        <TransactionRow
          transaction={
            {
              ...details({}),
              legacyCode: 1,
              unit: [],
              transactionState: 'EXCEPTION_ON_DOOR_OPEN',
              fsmState: 'PICKUP_DOOR_ERROR'
            } as unknown as ITransactionsResponse
          }
        />
      )
    )

    expect(screen.getByText('Aguard. retirada')).toBeInTheDocument()
    expect(screen.getByText('Falha ao abrir a porta')).toBeInTheDocument()
  })
})
