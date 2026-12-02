/* eslint-disable @typescript-eslint/no-explicit-any */

import { render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import type { ITransactionMenuAccess } from '@/pages/condominiums/helpers'
import type { ILegacyTransactionsResponse } from '../../types'
import { LegacyTransactionsContextMenu } from '../components/context-menu'

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
  useLocation: () => ({ pathname: '/condominiums/transactions', search: '' })
}))

jest.mock('../components/action-dialogs', () => ({
  LegacyTransactionActionDialogs: () => null
}))

jest.mock('@/components/common', () => ({
  ...jest.requireActual('@/components/common'),
  RowOptions: ({ items }: any) => (
    <div data-testid="row-options">
      {items.map((item: any) => (
        <span key={item.label}>{item.label}</span>
      ))}
    </div>
  )
}))

const transaction = {
  id: 'tx-1',
  actions: ['Cancel', 'Collect', 'Renew', 'Append']
} as ILegacyTransactionsResponse

const ALLOWED = ['cancel', 'collect', 'renew', 'append'] as const
const ACTION_LABELS = ['Cancelar', 'Coletar', 'Renovar', 'Adicionar']

const renderMenu = (access: ITransactionMenuAccess) =>
  render(
    appThemeWrapper(
      <LegacyTransactionsContextMenu data={transaction} access={access} />
    )
  )

describe('LegacyTransactionsContextMenu', () => {
  it('não renderiza sem ações nem Detalhes liberados', () => {
    renderMenu({ actions: [], showDetails: false })

    expect(screen.queryByTestId('row-options')).not.toBeInTheDocument()
  })

  it('mostra só as ações quando Detalhes não é liberado', () => {
    renderMenu({ actions: [...ALLOWED], showDetails: false })

    ACTION_LABELS.forEach((label) =>
      expect(screen.getByText(label)).toBeInTheDocument()
    )
    expect(screen.queryByText('Detalhes')).not.toBeInTheDocument()
  })

  it('mostra as ações e Detalhes quando ambos são liberados', () => {
    renderMenu({ actions: [...ALLOWED], showDetails: true })

    ;['Detalhes', ...ACTION_LABELS].forEach((label) =>
      expect(screen.getByText(label)).toBeInTheDocument()
    )
  })

  it('esconde as ações que a conta não pode usar', () => {
    renderMenu({ actions: ['cancel'], showDetails: false })

    expect(screen.getByText('Cancelar')).toBeInTheDocument()
    expect(screen.queryByText('Coletar')).not.toBeInTheDocument()
  })
})
