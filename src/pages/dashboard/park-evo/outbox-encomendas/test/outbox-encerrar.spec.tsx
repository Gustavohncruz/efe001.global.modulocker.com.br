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
const mockToastErro = jest.fn()

const linha: DeliveryInboxExhaustedRow = {
  inboxId: 'inbox-1',
  deliveryId: 'delivery-1',
  condominio: 'CONDOMINIO ISLA',
  modulocker: 'SALA DE ENCOMENDAS',
  serialNumber: '0D300CC1D00006',
  createdAt: '2026-10-09T12:16:21.000Z',
  box: 14,
  destinatario: 'Fulano',
  attempts: 10,
  exhaustedAt: '2026-10-09T13:00:00.000Z',
  lastError: null
}

jest.mock('@/components/wrappers-view', () => ({
  ContentWrapper: ({ children }: any) => <div>{children}</div>,
  PageContent: ({ children }: any) => <div>{children}</div>
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    promise: (
      promise: Promise<unknown>,
      opts: { error: (error: unknown) => string }
    ) =>
      promise.catch((error) => {
        mockToastErro(opts.error(error))
        throw error
      })
  }
}))

jest.mock('../../services', () => ({
  useServicesGetDeliveryInboxExhausted: () => ({
    inboxItems: [linha],
    inboxInfo: undefined,
    loadingInbox: false,
    refreshingInbox: false,
    errorInbox: undefined,
    refreshInbox: mockRefresh
  }),
  useServicesRetriggerDeliveryInbox: () => ({
    retrigger: jest.fn(),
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
    .find((element) => element.textContent === nome) as
    | HTMLButtonElement
    | undefined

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

describe('Outbox Encomendas: Encerrar', () => {
  it('mostra o botão Encerrar na linha', () => {
    renderPagina()

    expect(botao('Encerrar')).toBeTruthy()
  })

  it('só chama o servidor depois da confirmação, e cancelar não chama', () => {
    renderPagina()

    fireEvent.click(botao('Encerrar')!)

    expect(mockEncerrar).not.toHaveBeenCalled()
    expect(
      screen.getByText(
        /Encerra só o acompanhamento desta encomenda no servidor/
      )
    ).toBeTruthy()
    expect(
      screen.getByText(
        /o box continua ocupado lá até ela ser cancelada no próprio equipamento/
      )
    ).toBeTruthy()

    fireEvent.click(botao('Cancelar', modal())!)

    expect(screen.queryByText('Encerrar acompanhamento')).toBeNull()
    expect(mockEncerrar).not.toHaveBeenCalled()
  })

  it('confirmar encerra o id da linha e recarrega a lista', async () => {
    mockEncerrar.mockResolvedValue([
      { id: 'inbox-1', success: true, message: 'Encerrada' }
    ])
    renderPagina()

    fireEvent.click(botao('Encerrar')!)
    await act(async () => {
      fireEvent.click(botao('Encerrar', modal())!)
    })

    expect(mockEncerrar).toHaveBeenCalledWith(['inbox-1'])
    await waitFor(() => expect(mockRefresh).toHaveBeenCalledTimes(1))
    expect(screen.queryByText('Encerrar acompanhamento')).toBeNull()
    expect(mockToastErro).not.toHaveBeenCalled()
  })

  it('recusa do servidor marca a linha com a mensagem devolvida', async () => {
    mockEncerrar.mockResolvedValue([
      { id: 'inbox-1', success: false, message: 'Encomenda já entregue' }
    ])
    renderPagina()

    fireEvent.click(botao('Encerrar')!)
    await act(async () => {
      fireEvent.click(botao('Encerrar', modal())!)
    })

    await waitFor(() => expect(mockRefresh).toHaveBeenCalledTimes(1))
    expect(mockToastErro).toHaveBeenCalledWith('Encomenda já entregue')
    expect(screen.getAllByText('Não encerrada').length).toBeGreaterThan(0)
  })
})
