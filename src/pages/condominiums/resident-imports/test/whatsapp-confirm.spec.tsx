/* eslint-disable @typescript-eslint/no-explicit-any */

import type { ReactNode } from 'react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import toast from 'react-hot-toast'
import { appThemeWrapper } from '@/theme'
import type { IPlanRow, IResidentImportPlan } from '@/pages/condominiums/types'
import { PlanRowActions } from '../components/plan-row-actions'
import { PlanRowFilters } from '../components/plan-row-filters'
import { confirmWhatsappRows } from '../helpers/confirm-whatsapp'
import ResidentImportPlan from '../plan'
import { useServicesResidentImportPlan } from '../services'

jest.mock('../services', () => ({
  useServicesResidentImportPlan: jest.fn()
}))

jest.mock('@/components/wrappers-view', () => ({
  ContentWrapper: ({ children }: any) => <div>{children}</div>,
  PageContent: ({ children }: any) => <div>{children}</div>
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    promise: jest.fn((promise: Promise<any>) => promise),
    loading: jest.fn(() => 'toast-id'),
    success: jest.fn(),
    error: jest.fn()
  }
}))

beforeAll(() => {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
})

beforeEach(() => jest.clearAllMocks())

const LANDLINE = 'TELEFONE_FIXO_CONFIRMAR_WHATSAPP'
const NO_NINTH_DIGIT = 'CELULAR_SEM_NONO_DIGITO_CONFIRMAR_WHATSAPP'

const wrap = (node: ReactNode) =>
  render(appThemeWrapper(<MemoryRouter>{node}</MemoryRouter>))

const row = (id: number, errors: string[] = [], phone = '1133334444') =>
  ({
    id,
    rowIndex: id,
    sheet: 'Plan1',
    name: `MORADOR ${id}`,
    phone,
    location: {},
    verdict: errors.length ? 'Rejected' : 'Approved',
    errors,
    signals: []
  }) as IPlanRow

describe('confirmar WhatsApp na linha', () => {
  it('aparece só na linha com telefone fixo a confirmar', () => {
    const onConfirmWhatsapp = jest.fn()
    const data = row(3, [LANDLINE])
    wrap(
      <PlanRowActions
        row={data}
        onEdit={jest.fn()}
        onDecide={jest.fn()}
        onConfirmWhatsapp={onConfirmWhatsapp}
      />
    )

    fireEvent.click(screen.getByLabelText('Confirmar WhatsApp'))
    expect(onConfirmWhatsapp).toHaveBeenCalledWith(data)
  })

  it('aparece também no celular sem o nono dígito', () => {
    const onConfirmWhatsapp = jest.fn()
    const data = row(5, [NO_NINTH_DIGIT], '1191234567')
    wrap(
      <PlanRowActions
        row={data}
        onEdit={jest.fn()}
        onDecide={jest.fn()}
        onConfirmWhatsapp={onConfirmWhatsapp}
      />
    )

    fireEvent.click(screen.getByLabelText('Confirmar WhatsApp'))
    expect(onConfirmWhatsapp).toHaveBeenCalledWith(data)
  })

  it('linha sem o erro não oferece a confirmação', () => {
    wrap(
      <PlanRowActions
        row={row(3)}
        onEdit={jest.fn()}
        onDecide={jest.fn()}
        onConfirmWhatsapp={jest.fn()}
      />
    )

    expect(
      screen.queryByLabelText('Confirmar WhatsApp')
    ).not.toBeInTheDocument()
  })
})

describe('confirmar WhatsApp de todas', () => {
  const filters = (pending: number, onConfirmWhatsappAll = jest.fn()) =>
    wrap(
      <PlanRowFilters
        filter="all"
        search=""
        direct={false}
        onFilter={jest.fn()}
        onSearch={jest.fn()}
        whatsappPending={pending}
        onConfirmWhatsappAll={onConfirmWhatsappAll}
      />
    )

  it('mostra a contagem e dispara a ação', () => {
    const onConfirmWhatsappAll = jest.fn()
    filters(2, onConfirmWhatsappAll)

    fireEvent.click(screen.getByText('Confirmar WhatsApp de todas (2)'))
    expect(onConfirmWhatsappAll).toHaveBeenCalled()
  })

  it('sem telefone a confirmar, a ação não aparece', () => {
    filters(0)

    expect(
      screen.queryByText(/Confirmar WhatsApp de todas/)
    ).not.toBeInTheDocument()
  })
})

describe('confirmação em massa', () => {
  it('manda a confirmação de cada linha com no máximo 3 ao mesmo tempo', async () => {
    const rows = [1, 2, 3, 4, 5, 6, 7].map((id) => row(id, [LANDLINE]))
    let inFlight = 0
    let peak = 0
    const patch = jest.fn(async (rowId: number) => {
      inFlight += 1
      peak = Math.max(peak, inFlight)
      await new Promise((resolve) => setTimeout(resolve, 5))
      inFlight -= 1
      return { id: rowId }
    })
    const onProgress = jest.fn()

    const result = await confirmWhatsappRows(rows, patch, onProgress)

    expect(result).toEqual({ confirmed: 7, failed: 0 })
    expect(peak).toBe(3)
    expect(patch).toHaveBeenCalledTimes(7)
    expect(patch).toHaveBeenCalledWith(1, { phoneWhatsappConfirmed: true })
    expect(onProgress).toHaveBeenLastCalledWith(7)
  })

  it('conta como falha a rejeição e a resposta vazia', async () => {
    const rows = [1, 2, 3, 4].map((id) => row(id, [LANDLINE]))
    const patch = jest.fn(async (rowId: number) => {
      if (rowId === 2) throw new Error('400')
      if (rowId === 3) return undefined
      return { id: rowId }
    })

    const result = await confirmWhatsappRows(rows, patch)

    expect(result).toEqual({ confirmed: 2, failed: 2 })
  })
})

describe('tela do plano', () => {
  const plan = {
    id: 'p1',
    code: 'IMP-1',
    condo: { id: 'c1', name: 'Condomínio Teste' },
    filename: 'moradores.xlsx',
    fileSize: 100,
    status: 'Review',
    report: {
      total: 3,
      approved: 1,
      approvedWithSignals: 0,
      rejected: 2,
      duplicates: 0,
      sheets: ['Plan1'],
      globalSignals: [],
      codeDistribution: {}
    },
    rows: [
      row(1),
      row(2, [LANDLINE]),
      row(3, [NO_NINTH_DIGIT], '1191234567'),
      { ...row(4, [LANDLINE], '1155556666'), decision: 'Drop' }
    ],
    conformance: [],
    createdAt: '2026-11-01T10:00:00.000Z'
  } as unknown as IResidentImportPlan

  const setup = (current: IResidentImportPlan = plan) => {
    const patchRow = jest.fn(async (_planId: string, rowId: number) => ({
      id: rowId
    }))
    const getPlan = jest.fn(async () => current)

    ;(useServicesResidentImportPlan as jest.Mock).mockReturnValue({
      plan: current,
      planNotFound: false,
      planFailed: false,
      unitKinds: [],
      getPlan,
      loadingPlan: false,
      refreshingPlan: false,
      patchRow,
      savingRow: false,
      savingConformance: false,
      approving: false,
      discarding: false,
      canceling: false,
      downloading: false
    })

    render(
      appThemeWrapper(
        <MemoryRouter initialEntries={['/c1/plan/p1']}>
          <Routes>
            <Route
              path="/:condominiumId/plan/:planId"
              element={<ResidentImportPlan />}
            />
          </Routes>
        </MemoryRouter>
      )
    )

    return { patchRow, getPlan }
  }

  it('confirma o WhatsApp de uma linha pelo PATCH e atualiza o plano', async () => {
    const { patchRow, getPlan } = setup()

    expect(screen.getAllByLabelText('Confirmar WhatsApp')).toHaveLength(3)

    fireEvent.click(screen.getAllByLabelText('Confirmar WhatsApp')[0])

    expect(
      screen.getByText('Confirma que 11 3333 4444 recebe WhatsApp?')
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }))

    await waitFor(() =>
      expect(patchRow).toHaveBeenCalledWith('p1', 2, {
        phoneWhatsappConfirmed: true
      })
    )
    await waitFor(() => expect(getPlan).toHaveBeenCalled())
    expect(toast.promise).toHaveBeenCalled()
  })

  it('linha deixada de fora ainda pode ser confirmada sozinha', async () => {
    const { patchRow } = setup()

    fireEvent.click(screen.getAllByLabelText('Confirmar WhatsApp')[2])
    expect(
      screen.getByText('Confirma que 11 5555 6666 recebe WhatsApp?')
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }))

    await waitFor(() =>
      expect(patchRow).toHaveBeenCalledWith('p1', 4, {
        phoneWhatsappConfirmed: true
      })
    )
  })

  it('a ação em massa ignora as linhas deixadas de fora', () => {
    setup({
      ...plan,
      rows: [
        row(2, [NO_NINTH_DIGIT], '1191234567'),
        { ...row(4, [LANDLINE], '1155556666'), decision: 'Drop' }
      ]
    } as IResidentImportPlan)

    fireEvent.click(screen.getByText('Confirmar WhatsApp de todas (1)'))

    expect(
      screen.getByText('Confirma que o telefone recebe WhatsApp?')
    ).toBeInTheDocument()
  })

  it('sem linha a confirmar fora as deixadas de fora, a ação em massa some', () => {
    setup({
      ...plan,
      rows: [row(1), { ...row(4, [LANDLINE], '1155556666'), decision: 'Drop' }]
    } as IResidentImportPlan)

    expect(screen.getByLabelText('Confirmar WhatsApp')).toBeInTheDocument()
    expect(
      screen.queryByText(/Confirmar WhatsApp de todas/)
    ).not.toBeInTheDocument()
  })

  it('confirma todas as linhas que entram e resume o resultado', async () => {
    const { patchRow, getPlan } = setup()

    expect(
      screen.getAllByText('celular sem o nono dígito — confirmar WhatsApp')
        .length
    ).toBeGreaterThan(0)

    fireEvent.click(screen.getByText('Confirmar WhatsApp de todas (2)'))

    const text = screen.getByText(
      'Confirma que os 2 telefones recebem WhatsApp?'
    )
    expect(text).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }))

    await waitFor(() => expect(getPlan).toHaveBeenCalled())
    expect(patchRow).toHaveBeenCalledTimes(2)
    expect(patchRow).not.toHaveBeenCalledWith('p1', 4, expect.anything())
    expect(patchRow).toHaveBeenCalledWith('p1', 2, {
      phoneWhatsappConfirmed: true
    })
    expect(patchRow).toHaveBeenCalledWith('p1', 3, {
      phoneWhatsappConfirmed: true
    })
    expect(toast.success).toHaveBeenCalledWith('2 confirmadas.', {
      id: 'toast-id'
    })
  })
})
