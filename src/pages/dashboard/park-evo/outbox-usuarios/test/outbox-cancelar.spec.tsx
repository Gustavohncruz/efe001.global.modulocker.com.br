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
  ResidentOutboxFailedRow,
  RetriggerResult
} from '@/pages/dashboard/types'
import OutboxUsuariosPage from '..'

const mockRefresh = jest.fn()
const mockCancelar = jest.fn<Promise<RetriggerResult[]>, [string[]]>()
const mockRetrigger = jest.fn<Promise<RetriggerResult[]>, [string[]]>()
const mockListar = jest.fn()
const mockToastOk = jest.fn()
const mockToastErro = jest.fn()

const linha = (outboxId: string, usuario: string): ResidentOutboxFailedRow => ({
  outboxId,
  condominio: 'CONDOMINIO ISLA',
  modulocker: 'SALA DE ENCOMENDAS',
  serialNumber: '0D739341D00016',
  comando: 'upsert',
  usuario,
  residentId: `r-${outboxId}`,
  createdAt: '2026-10-09T12:16:21.000Z',
  erro: null,
  tentativas: 10,
  state: 'notify-exhausted',
  retriggerable: true,
  stateReason: null
})

const linhas = [linha('o-1', 'MARCOS SAMPAIO'), linha('o-2', 'ANA LIMA')]

jest.mock('@/components/wrappers-view', () => ({
  ContentWrapper: ({ children }: any) => <div>{children}</div>,
  PageContent: ({ children }: any) => <div>{children}</div>
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    promise: (
      promise: Promise<unknown>,
      opts: {
        success: (value: unknown) => string
        error: (error: unknown) => string
      }
    ) =>
      promise.then(
        (value) => mockToastOk(opts.success(value)),
        (error) => {
          mockToastErro(opts.error(error))
          throw error
        }
      )
  }
}))

jest.mock('../../services', () => ({
  useServicesGetResidentOutboxFailed: (params: unknown) => {
    mockListar(params)
    return {
      outboxItems: linhas,
      outboxInfo: undefined,
      loadingOutbox: false,
      refreshingOutbox: false,
      errorOutbox: undefined,
      refreshOutbox: mockRefresh
    }
  },
  useServicesRetriggerResidentOutbox: () => ({
    retrigger: mockRetrigger,
    retriggering: false
  }),
  useServicesCancelarResidentOutbox: () => ({
    cancelar: mockCancelar,
    cancelando: false
  }),
  useServicesGetSyncTimeline: () => ({
    timelineEvents: [],
    loadingTimeline: false,
    errorTimeline: undefined
  })
}))

const botoes = (nome: string, scope: HTMLElement = document.body) =>
  within(scope)
    .getAllByRole('button')
    .filter((element) => element.textContent === nome)

const botao = (nome: string, scope?: HTMLElement) => botoes(nome, scope)[0]

const renderPagina = () =>
  render(
    appThemeWrapper(
      <MemoryRouter>
        <OutboxUsuariosPage />
      </MemoryRouter>
    )
  )

const modal = () =>
  screen.getByText(/^Cancelar envios?$/).closest('div.relative') as HTMLElement

beforeEach(() => jest.clearAllMocks())

describe('Outbox Usuários: Cancelar e ações em massa', () => {
  it('pede 50 itens por página', () => {
    renderPagina()

    expect(mockListar).toHaveBeenCalledWith({ offset: 0, limit: 50 })
  })

  it('mostra Cancelar em cada linha e só chama o servidor depois da confirmação', () => {
    renderPagina()

    expect(botoes('Cancelar')).toHaveLength(2)
    fireEvent.click(botao('Cancelar'))

    expect(mockCancelar).not.toHaveBeenCalled()
    expect(
      screen.getByText(/Tira este envio da fila do dispositivo/)
    ).toBeTruthy()
    expect(
      screen.getByText('0D739341D00016 · upsert · MARCOS SAMPAIO')
    ).toBeTruthy()

    fireEvent.click(botao('Voltar', modal()))

    expect(screen.queryByText('Cancelar envio')).toBeNull()
    expect(mockCancelar).not.toHaveBeenCalled()
  })

  it('confirmar cancela o id da linha e recarrega a lista', async () => {
    mockCancelar.mockResolvedValue([
      { id: 'o-1', success: true, message: 'envio cancelado' }
    ])
    renderPagina()

    fireEvent.click(botao('Cancelar'))
    await act(async () => {
      fireEvent.click(botao('Cancelar', modal()))
    })

    expect(mockCancelar).toHaveBeenCalledWith(['o-1'])
    await waitFor(() => expect(mockRefresh).toHaveBeenCalledTimes(1))
    expect(mockToastOk).toHaveBeenCalledWith('envio cancelado.')
    expect(screen.queryByText('Cancelar envio')).toBeNull()
  })

  it('recusa do servidor marca a linha com a mensagem devolvida', async () => {
    mockCancelar.mockResolvedValue([
      {
        id: 'o-1',
        success: false,
        message: 'aviso ao dispositivo em andamento; tente de novo em instantes'
      }
    ])
    renderPagina()

    fireEvent.click(botao('Cancelar'))
    await act(async () => {
      fireEvent.click(botao('Cancelar', modal()))
    })

    await waitFor(() => expect(mockRefresh).toHaveBeenCalledTimes(1))
    expect(mockToastErro).toHaveBeenCalled()
    expect(screen.getAllByText('Não cancelado').length).toBeGreaterThan(0)
  })

  it('cancelar em massa manda os selecionados num pedido só e resume o resultado', async () => {
    mockCancelar.mockResolvedValue([
      { id: 'o-1', success: true, message: 'envio cancelado' },
      { id: 'o-2', success: false, message: 'envio não está com falha' }
    ])
    renderPagina()

    expect(botoes('Cancelar (2)')).toHaveLength(0)
    fireEvent.click(botao('Selecionar todas'))
    fireEvent.click(botao('Cancelar (2)'))

    expect(screen.getByText('Cancelar envios')).toBeTruthy()
    expect(screen.getByText('2 envios selecionados')).toBeTruthy()
    expect(mockCancelar).not.toHaveBeenCalled()

    await act(async () => {
      fireEvent.click(botao('Cancelar', modal()))
    })

    expect(mockCancelar).toHaveBeenCalledTimes(1)
    expect(mockCancelar).toHaveBeenCalledWith(['o-1', 'o-2'])
    expect(mockToastOk).toHaveBeenCalledWith('1 de 2 cancelado(s).')
    expect(screen.getAllByText('Não cancelado').length).toBeGreaterThan(0)
    expect(botoes('Cancelar (2)')).toHaveLength(0)
  })

  it('religar em massa manda os selecionados sem confirmação', async () => {
    mockRetrigger.mockResolvedValue([
      { id: 'o-2', success: true, message: 'aviso ao dispositivo religado' }
    ])
    renderPagina()

    fireEvent.click(screen.getAllByRole('checkbox')[1])
    await act(async () => {
      fireEvent.click(botao('Retrigar (1)'))
    })

    expect(mockRetrigger).toHaveBeenCalledWith(['o-2'])
    expect(mockCancelar).not.toHaveBeenCalled()
    await waitFor(() => expect(mockRefresh).toHaveBeenCalledTimes(1))
  })
})
