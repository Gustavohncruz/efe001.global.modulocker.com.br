/* eslint-disable @typescript-eslint/no-explicit-any */

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { BoxesStatus } from '../components/boxes-status'
import type { IGetDevicesResponse } from '../types'

const mockPost = jest.fn()

jest.mock('@/hooks/useHttpRequest', () => ({
  useMutate: (url: string) => ({
    data: undefined,
    isLoading: false,
    mutate: (arg: any) => mockPost(url, arg)
  }),
  useGet: (config: { url: string }) => ({
    data:
      config.url === '/users/backoffice'
        ? {
            data: [{ id: 'u1', name: 'Técnico Um', phone: '5511987654321' }],
            info: {}
          }
        : undefined,
    isLoading: false,
    isValidating: false
  })
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    error: jest.fn(),
    success: jest.fn(),
    promise: jest.fn((promise: Promise<any>) => promise)
  }
}))

const SERIAL = 'A1B2C3D4'
const COMMAND_URL = '/ezvault/inspection-open'
const STATUS_READ_URL = '/mqtt/system-status-read'
const ACTION_LABEL = /^Abrir para inspeção/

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

const status = {
  serialNumber: SERIAL,
  payload: {
    clock: { timestamp: '2026-10-16T10:00:00.000Z' },
    boxes: {
      modules: [
        {
          slot: 0,
          alive: true,
          enrolled: true,
          boxes: [
            box(1, 0),
            box(2, 1),
            box(3, 2, {
              businessState: 'IN_USE',
              delivery: { id: 'd1', code: '123', deliveredAt: '2026-10-01' }
            }),
            box(4, 3, { enrolled: false, businessState: 'NOT_ENROLLED' })
          ]
        }
      ]
    }
  }
} as unknown as IGetDevicesResponse

const click = async (element: Element) => {
  await act(async () => {
    fireEvent.click(element)
  })
}

const renderStatus = () =>
  render(
    appThemeWrapper(
      <BoxesStatus status={status} serialNumber={SERIAL} selectable />
    )
  )

const rowCheckbox = (index: number) => screen.getAllByRole('checkbox')[index + 1]

beforeAll(() => {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
  HTMLCanvasElement.prototype.getContext = jest.fn(
    () => new Proxy({}, { get: () => jest.fn() })
  ) as any
})

describe('Abrir para inspeção em lote', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockPost.mockResolvedValue({
      id: 'c0ffee',
      ticket: 'ZXp2YXVsdA==',
      serialNumber: SERIAL,
      expiresAt: '2026-10-16T15:00:00.000Z',
      password: '12345678'
    })
  })

  it('aparece quando todos os selecionados estão inscritos e sem encomenda', async () => {
    renderStatus()
    await click(rowCheckbox(0))
    await click(rowCheckbox(1))

    expect(screen.getByRole('button', { name: ACTION_LABEL })).toBeInTheDocument()
  })

  it.each([
    ['com encomenda', 2],
    ['não inscrito', 3]
  ])('some quando há box %s na seleção', async (_label, index) => {
    renderStatus()
    await click(rowCheckbox(0))
    await click(rowCheckbox(index))

    expect(screen.queryByRole('button', { name: ACTION_LABEL })).not.toBeInTheDocument()
  })

  it('abre o modal com os boxes selecionados, sem confirmação nem leitura de boxes', async () => {
    renderStatus()
    await click(rowCheckbox(0))
    await click(rowCheckbox(1))
    await click(screen.getByRole('button', { name: ACTION_LABEL }))

    expect(screen.getByText('Abertura para inspeção')).toBeInTheDocument()
    expect(screen.getByText('Boxes: 1, 2')).toBeInTheDocument()
    expect(screen.queryByText('Confirmar')).not.toBeInTheDocument()

    await click(screen.getByText('Selecione'))
    await click(screen.getByText('Técnico Um'))
    await click(screen.getByRole('button', { name: 'Gerar QR' }))

    await waitFor(() =>
      expect(mockPost.mock.calls.filter(([url]) => url === COMMAND_URL)).toHaveLength(1)
    )
    expect(mockPost.mock.calls.find(([url]) => url === COMMAND_URL)![1]).toEqual({
      data: {
        serialNumber: SERIAL,
        expiresIntervalHours: 1,
        credits: 1,
        tags: [1, 2],
        userId: 'u1'
      }
    })
    expect(mockPost.mock.calls.filter(([url]) => url === STATUS_READ_URL)).toHaveLength(0)
  })
})
