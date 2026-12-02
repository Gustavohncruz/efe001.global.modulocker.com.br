/* eslint-disable @typescript-eslint/no-explicit-any */

import { MemoryRouter } from 'react-router-dom'
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within
} from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import type {
  DeliveryInboxExhaustedRow,
  RetriggerResult
} from '@/pages/dashboard/types'
import OutboxEncomendasPage from '..'

const mockRefresh = jest.fn()
const mockEncerrar = jest.fn<Promise<RetriggerResult[]>, [string[]]>()
const mockRetrigger = jest.fn<Promise<RetriggerResult[]>, [string[]]>()
const mockListar = jest.fn()
const mockToastOk = jest.fn()

const linha = (inboxId: string, box: number): DeliveryInboxExhaustedRow => ({
  inboxId,
  deliveryId: `d-${inboxId}`,
  condominio: 'CONDOMINIO ISLA',
  modulocker: 'SALA DE ENCOMENDAS',
  serialNumber: '0D300CC1D00006',
  createdAt: '2026-10-09T12:16:21.000Z',
  box,
  destinatario: 'Fulano',
  attempts: 10,
  exhaustedAt: '2026-10-09T13:00:00.000Z',
  lastError: null
})

const linhas = [linha('inbox-1', 14), linha('inbox-2', 15)]

jest.mock('@/components/wrappers-view', () => ({
  ContentWrapper: ({ children }: any) => <div>{children}</div>,
  PageContent: ({ children }: any) => <div>{children}</div>
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    promise: (
      promise: Promise<unknown>,
      opts: { success: (value: unknown) => string }
    ) => promise.then((value) => mockToastOk(opts.success(value)))
  }
}))

jest.mock('../../services', () => ({
  useServicesGetDeliveryInboxExhausted: (params: unknown) => {
    mockListar(params)
    return {
      inboxItems: linhas,
      inboxInfo: undefined,
      loadingInbox: false,
      refreshingInbox: false,
      errorInbox: undefined,
      refreshInbox: mockRefresh
    }
  },
  useServicesRetriggerDeliveryInbox: () => ({
    retrigger: mockRetrigger,
    retriggering: false
  }),
  useServicesEncerrarDeliveryInbox: () => ({
    encerrar: mockEncerrar,
    encerrando: false
  }),
  useServicesGetSyncTimeline: () => ({
    timelineEvents: [],
    loadingTimeline: false,
    errorTimeline: undefined
  })
}))

const botao = (nome: string, scope: HTMLElement = document.body) =>
  within(scope)
    .getAllByRole('button')
    .find((element) => element.textContent === nome) as HTMLElement

const renderPagina = () =>
  render(
    appThemeWrapper(
      <MemoryRouter>
        <OutboxEncomendasPage />
      </MemoryRouter>
    )
  )

const modal = () =>
  screen
    .getByText('Encerrar acompanhamento')
    .closest('div.relative') as HTMLElement

beforeEach(() => jest.clearAllMocks())

describe('Outbox Encomendas: ações em massa', () => {
  it('pede 50 itens por página', () => {
    renderPagina()

    expect(mockListar).toHaveBeenCalledWith({ offset: 0, limit: 50 })
  })

  it('encerrar em massa confirma antes e manda os selecionados num pedido só', async () => {
    mockEncerrar.mockResolvedValue([
      { id: 'inbox-1', success: true, message: 'encerrada' },
      { id: 'inbox-2', success: true, message: 'encerrada' }
    ])
    renderPagina()

    fireEvent.click(botao('Selecionar todas'))
    fireEvent.click(botao('Encerrar (2)'))

    expect(mockEncerrar).not.toHaveBeenCalled()
    expect(
      screen.getByText(/Encerra só o acompanhamento destas 2 encomendas/)
    ).toBeTruthy()
    expect(screen.getByText('2 encomendas selecionadas')).toBeTruthy()

    await act(async () => {
      fireEvent.click(botao('Encerrar', modal()))
    })

    expect(mockEncerrar).toHaveBeenCalledTimes(1)
    expect(mockEncerrar).toHaveBeenCalledWith(['inbox-1', 'inbox-2'])
    expect(mockToastOk).toHaveBeenCalledWith('2 de 2 encerrada(s).')
    await waitFor(() => expect(mockRefresh).toHaveBeenCalledTimes(1))
    expect(screen.queryByText('Encerrar acompanhamento')).toBeNull()
  })

  it('religar em massa manda só os marcados', async () => {
    mockRetrigger.mockResolvedValue([
      { id: 'inbox-2', success: true, message: 'religada' }
    ])
    renderPagina()

    fireEvent.click(screen.getAllByRole('checkbox')[1])
    await act(async () => {
      fireEvent.click(botao('Retrigar (1)'))
    })

    expect(mockRetrigger).toHaveBeenCalledWith(['inbox-2'])
    expect(mockEncerrar).not.toHaveBeenCalled()
  })
})
