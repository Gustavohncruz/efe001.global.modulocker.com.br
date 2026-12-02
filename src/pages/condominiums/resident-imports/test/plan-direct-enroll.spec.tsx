import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import {
  IMPORT_INVITE_STATE,
  RESIDENT_IMPORT_PLAN_STATUS,
  type IImportInvite,
  type IResidentImportPlan
} from '@/pages/condominiums/types'
import { PlanOutcome } from '../components/plan-outcome'
import { destinationLabel } from '../constants'
import { planEnrollsDirectly } from '../helpers/plan-rows'

beforeAll(() => {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
})

const wrap = (node: ReactNode) =>
  render(appThemeWrapper(<MemoryRouter>{node}</MemoryRouter>))

const invite: IImportInvite = {
  id: 'i1',
  phone: '5511999990000',
  link: 'https://modulocker.app.br/sign-on-condo/i1',
  residents: [{ name: 'MARIA SOUZA', kindValues: ['A', '101'] }],
  state: IMPORT_INVITE_STATE.Waiting,
  notifiedAt: '2026-10-01T10:00:00.000Z',
  expiresAt: '2999-01-01T00:00:00.000Z'
}

/**
 * @param overrides campos do plano que o caso troca
 */
const plan = (
  overrides: Partial<IResidentImportPlan> = {}
): IResidentImportPlan => ({
  id: 'p1',
  code: 'IMP-1',
  condo: { id: 'c1', name: 'Residencial X', directResidentEnroll: true },
  filename: 'moradores.xlsx',
  fileSize: 100,
  status: RESIDENT_IMPORT_PLAN_STATUS.Approved,
  createdAt: '2026-10-01T10:00:00.000Z',
  ...overrides
})

describe('desfecho do plano com cadastro direto', () => {
  it('mostra o lote sem falar em fluxo antigo nem listar convites', () => {
    const onOpenBatch = jest.fn()

    wrap(
      <PlanOutcome
        plan={plan({ residentImportId: 'b1' })}
        kindNames={['Bloco', 'Apto']}
        condominiumId="c1"
        onOpenBatch={onOpenBatch}
        onRenew={jest.fn()}
      />
    )

    expect(
      screen.getByText(
        'As pessoas novas desta planilha foram cadastradas direto, num lote.'
      )
    ).toBeInTheDocument()
    expect(screen.queryByText(/fluxo antigo/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Convites \(/)).not.toBeInTheDocument()

    fireEvent.click(screen.getByText('Ver lote da importação'))
    expect(onOpenBatch).toHaveBeenCalled()
  })

  it('mostra o lote e os convites no plano misto', () => {
    wrap(
      <PlanOutcome
        plan={plan({ residentImportId: 'b1', invites: [invite] })}
        kindNames={['Bloco', 'Apto']}
        condominiumId="c1"
        onOpenBatch={jest.fn()}
        onRenew={jest.fn()}
      />
    )

    expect(screen.getByText('Ver lote da importação')).toBeInTheDocument()
    expect(screen.getByText('Convites (1)')).toBeInTheDocument()
  })

  it('lista os convites do plano sem lote', () => {
    wrap(
      <PlanOutcome
        plan={plan({ invites: [invite] })}
        kindNames={['Bloco', 'Apto']}
        condominiumId="c1"
        onOpenBatch={jest.fn()}
        onRenew={jest.fn()}
      />
    )

    expect(screen.queryByText('Ver lote da importação')).not.toBeInTheDocument()
    expect(screen.getByText('Convites (1)')).toBeInTheDocument()
  })
})

describe('modo de cadastro do plano', () => {
  it('só cadastra direto com a flag ligada, como o approve do backend', () => {
    expect(planEnrollsDirectly(plan())).toBe(true)
    expect(
      planEnrollsDirectly(
        plan({ condo: { id: 'c1', directResidentEnroll: false } })
      )
    ).toBe(false)
    expect(planEnrollsDirectly(plan({ condo: { id: 'c1' } }))).toBe(false)
  })

  it('troca "Convidar" por "Cadastrar" só no cadastro direto', () => {
    expect(destinationLabel('invite', true)).toBe('Cadastrar')
    expect(destinationLabel('invite', false)).toBe('Convidar')
    expect(destinationLabel('existing', true)).toBe('Já cadastrado')
  })
})
