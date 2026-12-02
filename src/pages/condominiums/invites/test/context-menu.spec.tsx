/* eslint-disable @typescript-eslint/no-explicit-any */

import { fireEvent, render, screen } from '@testing-library/react'
import { InvitesContextMenu } from '../components/context-menu'
import type { IInviteResponse } from '../../types'

jest.mock('../services', () => ({
  useInviteActions: () => ({ resendInvite: jest.fn(), loadingResend: false })
}))

jest.mock('../components/invite-row', () => ({
  InviteRow: ({ invite, snapshot }: any) => (
    <div
      data-testid="row-snapshot"
      data-id={invite.id}
      data-snapshot={String(snapshot)}
    />
  )
}))

jest.mock('@/components/common', () => ({
  CardSnapshot: ({ active, children }: any) =>
    active ? <div data-testid="card-snapshot">{children}</div> : null,
  RowOptions: ({ items }: any) => (
    <div data-testid="row-options">
      {items.map((item: any, i: number) => (
        <button key={i} data-testid={`option-${item.label}`} onClick={item.fn}>
          {item.label}
        </button>
      ))}
    </div>
  ),
  Modal: () => null
}))

const invite = {
  id: 'inv-1',
  token: 'tk',
  expiresAt: '2000-01-01T00:00:00Z',
  activeted: true
} as unknown as IInviteResponse

describe('InvitesContextMenu', () => {
  it('deve copiar o card do convite em modo snapshot', () => {
    render(<InvitesContextMenu data={invite} />)
    expect(screen.queryByTestId('card-snapshot')).not.toBeInTheDocument()

    fireEvent.click(screen.getByTestId('option-Copiar'))

    expect(screen.getByTestId('row-snapshot')).toHaveAttribute(
      'data-snapshot',
      'true'
    )
    expect(screen.getByTestId('row-snapshot')).toHaveAttribute(
      'data-id',
      'inv-1'
    )
  })
})
