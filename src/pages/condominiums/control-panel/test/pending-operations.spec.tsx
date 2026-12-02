/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  act,
  fireEvent,
  render,
  renderHook,
  screen
} from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { BoxesStatus } from '../components/boxes-status'
import { useControlPanelStatus, usePendingOperationsWatch } from '../services'
import {
  PENDING_CONFIRMATION_TIMEOUT_MS,
  PENDING_REFRESH_DELAYS_MS,
  pendingOperationsStore
} from '../store/pending-operations.store'
import type { IGetDevicesResponse } from '../types'

const mockPost = jest.fn()

jest.mock('@/hooks/useHttpRequest', () => ({
  useMutate: (url: string) => ({
    data: undefined,
    isLoading: false,
    mutate: (arg: any) => mockPost(url, arg)
  }),
  useGet: () => ({ data: undefined, isLoading: false, isValidating: false })
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    error: jest.fn(),
    success: jest.fn(),
    promise: jest.fn((promise: Promise<any>) => promise.catch(() => undefined))
  }
}))

const SERIAL = 'A1B2C3D4'
const BLOCK_URL = '/mqtt/driver-block-unblock'
const RESTORE_URL = '/mqtt/driver-restore'
const CANCEL_URL = '/delivery/action/cancel'

const RUNNING = 'Executando'
const PENDING = 'Pendente de confirmação'
const FAILED = 'Falhou'
const UNCONFIRMED = 'Sem confirmação'

const box = (tag: number, slot: number, extra: object = {}) => ({
  tag,
  slot,
  size: 'P',
  alive: true,
  enrolled: true,
  blocked: false,
  tampered: false,
  businessState: 'AVAILABLE_TO_DELIVERY',
  doorAlarm: false,
  doorClosed: true,
  tamperInput: false,
  rxCounter: 0,
  txCounter: 0,
  ...extra
})

const IN_USE = {
  businessState: 'IN_USE',
  delivery: { id: 'd2', code: '123', deliveredAt: '2026-10-01' }
}

/** Status com os boxes 1 (livre), 2 (com encomenda) e 3 (violado). */
const makeStatus = (
  fetchedAt: string,
  overrides: Record<number, object> = {}
): IGetDevicesResponse =>
  ({
    serialNumber: SERIAL,
    fetchedAt,
    payload: {
      clock: { timestamp: fetchedAt },
      boxes: {
        modules: [
          {
            slot: 0,
            alive: true,
            enrolled: true,
            boxes: [
              box(1, 0, overrides[1]),
              box(2, 1, { ...IN_USE, ...overrides[2] }),
              box(3, 2, { tampered: true, ...overrides[3] })
            ]
          }
        ]
      }
    }
  }) as unknown as IGetDevicesResponse

const isoIn = (offsetMs: number) =>
  new Date(Date.now() + offsetMs).toISOString()

const OLD_READ = '2026-10-21T08:00:00.000Z'

const refresh = jest.fn()

interface HarnessProps {
  status: IGetDevicesResponse
  automaticRead?: boolean
  loading?: boolean
}

const Harness = ({ status, automaticRead, loading = false }: HarnessProps) => {
  usePendingOperationsWatch(SERIAL, status, loading, refresh)
  return (
    <BoxesStatus
      status={status}
      serialNumber={SERIAL}
      selectable
      preserveSelection={automaticRead}
    />
  )
}

const renderPanel = (status = makeStatus(OLD_READ)) => {
  const view = render(appThemeWrapper(<Harness status={status} />))
  return {
    ...view,
    rerenderWith: (
      next: IGetDevicesResponse,
      extra: Partial<HarnessProps> = {}
    ) => view.rerender(appThemeWrapper(<Harness status={next} {...extra} />))
  }
}

const click = async (element: Element) => {
  await act(async () => {
    fireEvent.click(element)
  })
}

const rowCheckbox = (index: number) =>
  screen.getAllByRole('checkbox')[index + 1]

/** Seleciona o box, dispara a ação e confirma no modal. */
const runAction = async (index: number, action: RegExp) => {
  await click(rowCheckbox(index))
  await click(screen.getByRole('button', { name: action }))
  await click(screen.getByRole('button', { name: 'Confirmar' }))
}

/** Promessa controlada pelo teste, para observar a chamada em andamento. */
const deferred = () => {
  let resolve!: (value: unknown) => void
  let reject!: (reason: unknown) => void
  const promise = new Promise((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

const settle = async () => {
  await act(async () => {
    await Promise.resolve()
  })
}

const BLOCK_OK = {
  code: 'Ok',
  procedure: 'device-driver-block-unblock',
  response: [{ tag: 1, action: 'block', success: true, message: 'ok' }]
}

beforeAll(() => {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
})

beforeEach(() => {
  jest.clearAllMocks()
  pendingOperationsStore.setState({ operations: {}, acceptedAt: 0 })
})

afterEach(() => {
  jest.useRealTimers()
})

describe('Acompanhamento das ações no grid do painel', () => {
  it('mostra "Executando" enquanto a chamada está em andamento', async () => {
    const call = deferred()
    mockPost.mockReturnValue(call.promise)
    renderPanel()

    await runAction(0, /^Bloquear/)

    expect(mockPost).toHaveBeenCalledWith(BLOCK_URL, {
      data: { serialNumber: SERIAL, toBlock: [1], toUnBlock: [] }
    })
    expect(screen.getByText(RUNNING)).toBeInTheDocument()
    expect(screen.queryByText(PENDING)).not.toBeInTheDocument()
  })

  it('vira "Pendente de confirmação" após o OK, sem ler o status na hora', async () => {
    mockPost.mockResolvedValue(BLOCK_OK)
    renderPanel()

    await runAction(0, /^Bloquear/)
    await settle()

    expect(screen.getByText(PENDING)).toBeInTheDocument()
    expect(screen.queryByText(RUNNING)).not.toBeInTheDocument()
    expect(refresh).not.toHaveBeenCalled()
  })

  it('confirma com leitura nova que mostra o box bloqueado', async () => {
    mockPost.mockResolvedValue(BLOCK_OK)
    const { rerenderWith } = renderPanel()

    await runAction(0, /^Bloquear/)
    await settle()
    expect(screen.getByText(PENDING)).toBeInTheDocument()

    rerenderWith(makeStatus(isoIn(1000), { 1: { blocked: true } }))

    expect(screen.queryByText(PENDING)).not.toBeInTheDocument()
  })

  it('não confirma com leitura anterior ao disparo, nem com leitura nova sem o estado esperado', async () => {
    mockPost.mockResolvedValue(BLOCK_OK)
    const { rerenderWith } = renderPanel()

    await runAction(0, /^Bloquear/)
    await settle()

    rerenderWith(makeStatus(OLD_READ, { 1: { blocked: true } }))
    expect(screen.getByText(PENDING)).toBeInTheDocument()

    rerenderWith(makeStatus(isoIn(1000)))
    expect(screen.getByText(PENDING)).toBeInTheDocument()
  })

  it('confirma o cancelamento quando a leitura nova mostra o box sem encomenda', async () => {
    mockPost.mockResolvedValue({
      success: true,
      results: [{ id: 'd2', success: true }]
    })
    const { rerenderWith } = renderPanel()

    await runAction(1, /^Cancelar Transação/)
    await settle()

    expect(mockPost).toHaveBeenCalledWith(CANCEL_URL, {
      data: { deliveries: ['d2'] }
    })
    expect(screen.getByText(PENDING)).toBeInTheDocument()

    rerenderWith(
      makeStatus(isoIn(1000), {
        2: { businessState: 'AVAILABLE_TO_DELIVERY', delivery: undefined }
      })
    )

    expect(screen.queryByText(PENDING)).not.toBeInTheDocument()
  })

  it('confirma a normalização quando a leitura nova mostra o box sem violação', async () => {
    mockPost.mockResolvedValue({
      code: 'Ok',
      response: {
        normalized: [{ tag: 3, message: 'restaurado' }],
        notNormalized: []
      }
    })
    const { rerenderWith } = renderPanel()

    await runAction(2, /^Normalizar Box/)
    await settle()

    expect(mockPost).toHaveBeenCalledWith(RESTORE_URL, {
      data: { serialNumber: SERIAL, tags: [3] }
    })
    expect(screen.getByText(PENDING)).toBeInTheDocument()

    rerenderWith(makeStatus(isoIn(1000), { 3: { tampered: false } }))

    expect(screen.queryByText(PENDING)).not.toBeInTheDocument()
  })

  it('mostra "Falhou" com a mensagem quando a chamada falha', async () => {
    mockPost.mockRejectedValue({
      response: { data: { message: 'Equipamento indisponível' } }
    })
    renderPanel()

    await runAction(0, /^Bloquear/)
    await settle()

    expect(screen.getByText(FAILED)).toBeInTheDocument()
    expect(screen.getByText('Equipamento indisponível')).toBeInTheDocument()
    expect(refresh).not.toHaveBeenCalled()
  })

  it('mostra "Falhou" quando o dispositivo não responde ou recusa o box', async () => {
    mockPost.mockResolvedValue({
      code: 'GatewayTimeout',
      error: { message: 'timeout' }
    })
    renderPanel()

    await runAction(0, /^Bloquear/)
    await settle()

    expect(screen.getByText(FAILED)).toBeInTheDocument()
    expect(screen.getByText('timeout')).toBeInTheDocument()
  })

  it('mostra a recusa do box na normalização', async () => {
    mockPost.mockResolvedValue({
      code: 'Ok',
      response: {
        normalized: [],
        notNormalized: [{ tag: 3, message: 'porta aberta' }]
      }
    })
    renderPanel()

    await runAction(2, /^Normalizar Box/)
    await settle()

    expect(screen.getByText(FAILED)).toBeInTheDocument()
    expect(screen.getByText('porta aberta')).toBeInTheDocument()
  })

  it('lê o status aos 5 s, 20 s e 60 s do OK, não repete e vira "Sem confirmação" no teto', async () => {
    jest.useFakeTimers()
    mockPost.mockResolvedValue(BLOCK_OK)
    renderPanel()

    await runAction(0, /^Bloquear/)
    await settle()
    expect(screen.getByText(PENDING)).toBeInTheDocument()
    expect(PENDING_REFRESH_DELAYS_MS).toEqual([5_000, 20_000, 60_000])

    const advanceTo = async (elapsed: number, from: number) => {
      await act(async () => {
        jest.advanceTimersByTime(elapsed - from)
      })
    }

    await advanceTo(4_999, 0)
    expect(refresh).not.toHaveBeenCalled()

    await advanceTo(5_000, 4_999)
    expect(refresh).toHaveBeenCalledTimes(1)
    expect(refresh).toHaveBeenLastCalledWith({ automatic: true })

    await advanceTo(19_999, 5_000)
    expect(refresh).toHaveBeenCalledTimes(1)
    await advanceTo(20_000, 19_999)
    expect(refresh).toHaveBeenCalledTimes(2)

    await advanceTo(59_999, 20_000)
    expect(refresh).toHaveBeenCalledTimes(2)
    await advanceTo(60_000, 59_999)
    expect(refresh).toHaveBeenCalledTimes(3)

    await advanceTo(PENDING_CONFIRMATION_TIMEOUT_MS, 60_000)
    expect(refresh).toHaveBeenCalledTimes(3)
    expect(screen.getByText(UNCONFIRMED)).toBeInTheDocument()
    expect(
      screen.getByText('Atualize o painel para conferir')
    ).toBeInTheDocument()
    expect(screen.queryByText(PENDING)).not.toBeInTheDocument()

    await act(async () => {
      jest.advanceTimersByTime(PENDING_CONFIRMATION_TIMEOUT_MS)
    })
    expect(refresh).toHaveBeenCalledTimes(3)
  })

  it('pula a tentativa com leitura em andamento e para depois da confirmação', async () => {
    jest.useFakeTimers()
    mockPost.mockResolvedValue(BLOCK_OK)
    const { rerenderWith } = renderPanel()

    await runAction(0, /^Bloquear/)
    await settle()

    rerenderWith(makeStatus(OLD_READ), { loading: true })
    await act(async () => {
      jest.advanceTimersByTime(PENDING_REFRESH_DELAYS_MS[0])
    })
    expect(refresh).not.toHaveBeenCalled()

    rerenderWith(makeStatus(OLD_READ), { loading: false })
    await act(async () => {
      jest.advanceTimersByTime(
        PENDING_REFRESH_DELAYS_MS[1] - PENDING_REFRESH_DELAYS_MS[0]
      )
    })
    expect(refresh).toHaveBeenCalledTimes(1)

    rerenderWith(makeStatus(isoIn(1000), { 1: { blocked: true } }), {
      automaticRead: true
    })
    expect(screen.queryByText(PENDING)).not.toBeInTheDocument()

    await act(async () => {
      jest.advanceTimersByTime(PENDING_REFRESH_DELAYS_MS[2])
    })
    expect(refresh).toHaveBeenCalledTimes(1)
  })

  it('mostra o motivo do equipamento quando o cancelamento é recusado', async () => {
    mockPost.mockResolvedValue({
      success: false,
      results: [
        {
          id: 'd2',
          success: false,
          reason: 'ALREADY_FINISHED',
          errorMessage: 'delivery already finished'
        }
      ]
    })
    renderPanel()

    await runAction(1, /^Cancelar Transação/)
    await settle()

    expect(screen.getByText(FAILED)).toBeInTheDocument()
    expect(
      screen.getByText('A encomenda já foi encerrada no equipamento')
    ).toBeInTheDocument()
  })

  it('mostra a errorMessage do item quando a recusa não traz reason', async () => {
    mockPost.mockResolvedValue({
      success: false,
      results: [{ id: 'd2', success: false, errorMessage: 'id inválido' }]
    })
    renderPanel()

    await runAction(1, /^Cancelar Transação/)
    await settle()

    expect(screen.getByText('id inválido')).toBeInTheDocument()
  })
})

describe('Seleção do grid diante de leituras novas', () => {
  it('preserva a seleção quando a leitura vem das tentativas automáticas', async () => {
    const { rerenderWith } = renderPanel()

    await click(rowCheckbox(0))
    expect(rowCheckbox(0)).toBeChecked()

    rerenderWith(makeStatus(isoIn(1000)), { automaticRead: true })

    expect(rowCheckbox(0)).toBeChecked()
  })

  it('limpa a seleção na leitura manual', async () => {
    const { rerenderWith } = renderPanel()

    await click(rowCheckbox(0))
    rerenderWith(makeStatus(isoIn(1000)), { automaticRead: false })

    expect(rowCheckbox(0)).not.toBeChecked()
  })

  it('marca como automática só a leitura pedida pelo acompanhamento', async () => {
    mockPost.mockImplementation(async (url: string) =>
      url === '/mqtt/system-status-read'
        ? { response: makeStatus(isoIn(1000)).payload }
        : undefined
    )
    const { result } = renderHook(() => useControlPanelStatus(SERIAL))
    await settle()
    expect(result.current.automaticRead).toBe(false)

    await act(async () => {
      result.current.refreshStatus({ automatic: true })
    })
    await settle()
    expect(result.current.automaticRead).toBe(true)

    await act(async () => {
      result.current.refreshStatus()
    })
    await settle()
    expect(result.current.automaticRead).toBe(false)
  })
})
