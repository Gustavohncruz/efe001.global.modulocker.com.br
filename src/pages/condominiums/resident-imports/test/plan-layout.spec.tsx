import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import {
  IMPORT_INVITE_STATE,
  type IImportInvite,
  type IPlanRow,
  type ImportInviteState
} from '@/pages/condominiums/types'
import { InviteCard } from '../components/invite-card'
import { PlanInvites } from '../components/plan-invites'
import { PlanRowActions } from '../components/plan-row-actions'
import { PlanSendBar } from '../components/plan-send-bar'

beforeAll(() => {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
})

const wrap = (node: ReactNode) =>
  render(appThemeWrapper(<MemoryRouter>{node}</MemoryRouter>))

/**
 * @param expiresAt data ISO do vencimento
 */
const invite = (
  id: string,
  state: ImportInviteState,
  expiresAt = '2999-01-01T00:00:00.000Z',
  name = 'MARIA SOUZA'
): IImportInvite => ({
  id,
  phone: '5511999990000',
  link: `https://modulocker.app.br/sign-on-condo/${id}`,
  residents: [{ name, kindValues: ['A', '101'] }],
  state,
  notifiedAt: '2026-10-01T10:00:00.000Z',
  expiresAt
})

describe('cartão do convite', () => {
  it('mostra pessoa, unidade e a ação de copiar', () => {
    wrap(
      <InviteCard
        invite={invite('i1', IMPORT_INVITE_STATE.Waiting)}
        kindNames={['Bloco', 'Apto']}
        condominiumId="c1"
        onRenew={jest.fn()}
      />
    )

    expect(screen.getByText('Maria Souza')).toBeInTheDocument()
    expect(screen.getByText('Bloco A · Apto 101')).toBeInTheDocument()
    expect(screen.getByText('Copiar link')).toBeInTheDocument()
  })

  it('aguardando com o prazo vencido aparece como vencido', () => {
    wrap(
      <InviteCard
        invite={invite(
          'i1',
          IMPORT_INVITE_STATE.Waiting,
          '2000-01-01T00:00:00.000Z'
        )}
        kindNames={['Bloco', 'Apto']}
        condominiumId="c1"
        onRenew={jest.fn()}
      />
    )

    expect(screen.getByText('Copiar e renovar')).toBeInTheDocument()
    expect(screen.queryByText('Aguardando')).not.toBeInTheDocument()
  })
})

describe('lista de convites', () => {
  const invites = [
    invite('i1', IMPORT_INVITE_STATE.Waiting, undefined, 'ANA'),
    invite('i2', IMPORT_INVITE_STATE.Acked, undefined, 'BRUNO'),
    invite('i3', IMPORT_INVITE_STATE.NotAcked, undefined, 'CARLA')
  ]

  const setup = () =>
    wrap(
      <PlanInvites
        invites={invites}
        kindNames={['Bloco', 'Apto']}
        condominiumId="c1"
        onRenew={jest.fn()}
      />
    )

  it('as pílulas mostram a contagem de cada filtro', () => {
    setup()

    expect(screen.getByText('Todos 3')).toBeInTheDocument()
    expect(screen.getByText('Aguardando 1')).toBeInTheDocument()
    expect(screen.getByText('Aceitos 1')).toBeInTheDocument()
    expect(screen.getByText('Recusados ou vencidos 1')).toBeInTheDocument()
  })

  it('a pílula filtra os cartões', () => {
    setup()

    fireEvent.click(screen.getByText('Aceitos 1'))

    expect(screen.getByText('Bruno')).toBeInTheDocument()
    expect(screen.queryByText('Ana')).not.toBeInTheDocument()
    expect(screen.queryByText('Carla')).not.toBeInTheDocument()
  })
})

describe('ações da linha da planilha', () => {
  const row = (decision?: 'Keep' | 'Drop') =>
    ({
      id: 7,
      rowIndex: 7,
      verdict: 'Approved',
      decision,
      errors: []
    }) as unknown as IPlanRow

  it('linha que entra mostra corrigir e deixar de fora', () => {
    const onEdit = jest.fn()
    const onDecide = jest.fn()
    const data = row()
    wrap(<PlanRowActions row={data} onEdit={onEdit} onDecide={onDecide} />)

    fireEvent.click(screen.getByLabelText('Corrigir'))
    expect(onEdit).toHaveBeenCalledWith(data)
    fireEvent.click(screen.getByLabelText('Deixar de fora'))
    expect(onDecide).toHaveBeenCalledWith(data, 'Drop')
  })

  it('linha deixada de fora oferece trazer de volta', () => {
    const onDecide = jest.fn()
    const data = row('Drop')
    wrap(<PlanRowActions row={data} onEdit={jest.fn()} onDecide={onDecide} />)

    expect(screen.queryByLabelText('Deixar de fora')).not.toBeInTheDocument()
    fireEvent.click(screen.getByLabelText('Trazer de volta'))
    expect(onDecide).toHaveBeenCalledWith(data, 'Keep')
  })
})

describe('barra de envio no celular', () => {
  it('bloqueada mostra o motivo e não envia', () => {
    const onSend = jest.fn()
    wrap(
      <PlanSendBar
        label="Enviar 3 convites"
        disabled
        blockedReason="Salve o agrupamento antes de enviar os convites."
        onSend={onSend}
      />
    )

    expect(
      screen.getByText('Enviar 3 convites').closest('button')
    ).toBeDisabled()
    expect(
      screen.getByText('Salve o agrupamento antes de enviar os convites.')
    ).toBeInTheDocument()
  })

  it('liberada envia', () => {
    const onSend = jest.fn()
    wrap(
      <PlanSendBar label="Enviar 3 convites" disabled={false} onSend={onSend} />
    )

    fireEvent.click(screen.getByText('Enviar 3 convites'))
    expect(onSend).toHaveBeenCalled()
  })
})
