/* eslint-disable @typescript-eslint/no-explicit-any */

import { render, screen } from '@testing-library/react'
import { CondominiumCard } from '../components/condominium-card'
import { useLoginStore } from '@/store'
import type { ICondoCardData } from '../../types'

jest.mock('@/components/common', () => ({
  CodeValue: ({ children }: any) => (
    <span data-testid="code-value">{children}</span>
  ),
  EntityCard: ({ title, subtitle, headerAction, children, footer }: any) => (
    <div data-testid="entity-card">
      <div>{title}</div>
      {subtitle}
      {headerAction}
      {children}
      {footer}
    </div>
  ),
  EntityCardRow: ({ label, value }: any) => (
    <div>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  ),
  EntityCardDivider: () => <hr />,
}))

jest.mock('../components/context-menu', () => ({
  CondominiumsContextMenu: ({ data, transactionsOnly }: any) => (
    <div
      data-testid="context-menu"
      data-condo={data.id}
      data-transactions-only={String(transactionsOnly)}
    />
  ),
}))

jest.mock('../components/serial-number-actions', () => ({
  SerialNumberActions: ({ serialNumber, legacy }: any) => (
    <span data-testid="serial-actions" data-legacy={String(legacy)}>
      {serialNumber}
    </span>
  ),
}))

jest.mock('@/store/login.store', () => ({
  useLoginStore: jest.fn(),
}))

jest.mock('@/theme', () => ({
  useTheme: () => ({
    theme: {
      text: {
        primary: '#111',
        secondary: '#333',
        opacity: '#666',
        success: '#0a0',
        error: '#a00',
      },
      background: { primary: '#fff' },
      border: { secondary: '#ccc' },
      decoration: { main: '#FF6500', opacity: '#ffe3d1' },
    },
  }),
}))

const baseCondo: ICondoCardData = {
  id: 'condo-1',
  name: 'Condomínio Alfa',
  cnpj: '52593802000156',
  state: 'active',
  activated: true,
  activatedAt: '2026-03-10T14:30:00',
  agentsCount: 2,
  modulockersCount: 1,
  validityMinutes: 720,
  deliveryPsw: '1234',
  autoRenewExpiredDeliveries: true,
  modulockers: [
    { id: 'm1', description: 'PORTARIA', serialNumber: 'SN1', state: 'active' },
  ],
  masterAdmin: {
    id: 'admin-1',
    userId: 'user-1',
    name: 'Master',
    phone: '11999998888',
    email: 'master@condo.com',
    document: '12345678901',
  },
}

const setSession = (session: Record<string, unknown>) => {
  ;(useLoginStore as unknown as jest.Mock).mockReturnValue(session)
}

const renderCard = (data: Partial<ICondoCardData> = {}) =>
  render(<CondominiumCard data={{ ...baseCondo, ...data }} />)

beforeEach(() => {
  jest.clearAllMocks()
  setSession({
    currentAccount: { type: 'backoffice' },
    user: { id: 'user-9' },
  })
})

describe('CondominiumCard', () => {
  it('deve exibir o nome do condomínio', () => {
    renderCard()
    expect(screen.getByText('Condomínio Alfa')).toBeInTheDocument()
  })

  it('deve exibir o CNPJ formatado e os modulockers', () => {
    renderCard()
    expect(screen.getByText(/52\.593\.802\/0001-56/)).toBeInTheDocument()
    expect(screen.getByText(/Portaria/)).toBeInTheDocument()
  })

  it('deve indicar quando o condomínio não tem modulocker', () => {
    renderCard({ modulockers: [] })
    expect(screen.getAllByText(/Nenhum/)).toHaveLength(2)
  })

  it('deve exibir a senha de entrega mascarada', () => {
    renderCard()
    expect(screen.getByTestId('code-value')).toHaveTextContent('1234')
  })

  it('deve indicar a senha de entrega inativa', () => {
    renderCard({ deliveryPsw: '' })
    expect(screen.queryByTestId('code-value')).not.toBeInTheDocument()
    expect(screen.getByText('Inativo')).toBeInTheDocument()
  })

  it('deve exibir a validade da credencial em horas e dias', () => {
    renderCard()
    expect(screen.getByText('12 Horas · ≈ ½ dia')).toBeInTheDocument()
  })

  it('deve avisar quando não há prazo de validade', () => {
    renderCard({ validityMinutes: 0 })
    expect(screen.getByText('Sem prazo de validade')).toBeInTheDocument()
  })

  it('deve pluralizar a contagem de agentes', () => {
    renderCard()
    expect(screen.getByText(/2 Agentes/)).toBeInTheDocument()
  })

  it('deve usar o singular com um único agente', () => {
    renderCard({ agentsCount: 1 })
    expect(screen.getByText(/1 Agente/)).toBeInTheDocument()
  })

  it('deve exibir a renovação automática ativa', () => {
    renderCard()
    expect(screen.getByText(/Renovação automática/)).toBeInTheDocument()
    expect(screen.getByText('Habilitado')).toBeInTheDocument()
  })

  it('deve exibir a renovação automática inativa', () => {
    renderCard({ autoRenewExpiredDeliveries: false })
    expect(screen.getByText('-')).toBeInTheDocument()
  })

  it('deve tratar a renovação automática ausente como inativa', () => {
    renderCard({ autoRenewExpiredDeliveries: undefined })
    expect(screen.getByText('-')).toBeInTheDocument()
  })

  it('deve exibir o status do condomínio ativo', () => {
    renderCard()
    expect(screen.getByText('ATIVO')).toBeInTheDocument()
  })

  it('deve exibir o status do condomínio inativo', () => {
    renderCard({ state: 'inactive' })
    expect(screen.getByText('INATIVO')).toBeInTheDocument()
  })

  it('deve ignorar a ativação no Modulocker no status do card', () => {
    renderCard({ state: 'inactive', activated: true })
    expect(screen.getByText('INATIVO')).toBeInTheDocument()
  })

  it('deve exibir o menu de ações para a conta backoffice', () => {
    renderCard()
    expect(screen.getByTestId('context-menu')).toBeInTheDocument()
  })

  it('deve exibir o menu de ações para o master admin do condomínio', () => {
    setSession({ currentAccount: { type: 'condo' }, user: { id: 'user-1' } })
    renderCard()
    expect(screen.getByTestId('context-menu')).toBeInTheDocument()
  })

  it('deve esconder o menu de ações de quem não é backoffice nem master admin', () => {
    setSession({ currentAccount: { type: 'condo' }, user: { id: 'user-9' } })
    renderCard()
    expect(screen.queryByTestId('context-menu')).not.toBeInTheDocument()
  })

  it('deve exibir o menu completo para o master admin com conta condomanager', () => {
    setSession({
      currentAccount: { type: 'condomanager' },
      user: { id: 'user-1' },
    })
    renderCard()
    expect(screen.getByTestId('context-menu')).toHaveAttribute(
      'data-transactions-only',
      'false'
    )
  })

  it('deve limitar o menu às encomendas para o condomanager que não é master admin', () => {
    setSession({
      currentAccount: { type: 'condomanager' },
      user: { id: 'user-9' },
    })
    renderCard()
    expect(screen.getByTestId('context-menu')).toHaveAttribute(
      'data-transactions-only',
      'true'
    )
  })

  it('deve esconder o menu de ações sem usuário na sessão', () => {
    setSession({ currentAccount: { type: 'condo' }, user: undefined })
    renderCard()
    expect(screen.queryByTestId('context-menu')).not.toBeInTheDocument()
  })

  it('deve exibir as ações de painel e comandos no serial para backoffice', () => {
    renderCard()
    expect(screen.getByTestId('serial-actions')).toHaveTextContent('SN1')
  })

  it('deve exibir o serial sem ações para quem não é backoffice', () => {
    setSession({ currentAccount: { type: 'condo' }, user: { id: 'user-1' } })
    renderCard()
    expect(screen.queryByTestId('serial-actions')).not.toBeInTheDocument()
    expect(screen.getByText('SN1')).toBeInTheDocument()
  })

  it('deve indicar ao serial que o condomínio é legado', () => {
    renderCard({ version: 'legacy' } as Partial<ICondoCardData>)
    expect(screen.getByTestId('serial-actions')).toHaveAttribute(
      'data-legacy',
      'true'
    )
  })
})
