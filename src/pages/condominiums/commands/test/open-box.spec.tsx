/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within
} from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { OpenBox } from '../functionalities/open-box'

const mockPost = jest.fn()

jest.mock('@/hooks/useHttpRequest', () => ({
  useMutate: (url: string) => ({
    data: undefined,
    isLoading: false,
    mutate: (arg: any) => mockPost(url, arg)
  }),
  useGet: (config: { url: string }) => ({
    data:
      config.url === '/mqtt/get-managers-for-open-operations'
        ? [
            { id: 'm1', name: 'Gestor A' },
            { id: 'm2', name: 'Gestor B' }
          ]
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

const SERIAL = 'E4F0A1C29B7D'
const STATUS_READ_URL = '/mqtt/system-status-read'
const TOKEN_URL = '/mqtt/panel-open/request-token'
const CONFIRM_URL = '/mqtt/panel-open/confirm'
const STATUS_URL = '/mqtt/panel-open/status'

const box = (tag: number, slot: number, delivery?: object) => ({
  tag,
  slot,
  size: 'P',
  alive: true,
  ...(delivery ? { delivery } : {})
})

const deviceStatus = {
  response: {
    boxes: {
      modules: [
        {
          slot: 0,
          alive: true,
          boxes: [
            box(1, 0),
            box(2, 1, { id: 'd1', code: '123', deliveredAt: '2026-10-01' }),
            box(3, 2)
          ]
        }
      ]
    }
  }
}

const tokenResponse = () => ({
  requestId: 'r1',
  expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
  managerName: 'Gestor A'
})

const openStatus = (status: string) => ({
  status,
  tag: 1,
  serialNumber: SERIAL,
  operatorName: 'Fulano Operador',
  managerName: 'Gestor A',
  openedAt: status === 'opened' ? '2026-10-13T12:00:00.000Z' : null,
  updatedAt: '2026-10-13T12:00:00.000Z'
})

let confirmResponse: any
let statusResponses: any[]

const callsTo = (url: string) =>
  mockPost.mock.calls.filter(([calledUrl]) => calledUrl === url)

const click = async (element: Element) => {
  await act(async () => {
    fireEvent.click(element)
  })
}

const clickButton = (label: string) =>
  click(screen.getByRole('button', { name: label }))

const renderOpenBox = async () => {
  render(appThemeWrapper(<OpenBox serialNumber={SERIAL} />))
  await waitFor(() => expect(callsTo(STATUS_READ_URL)).toHaveLength(1))
  await screen.findByText('Módulo 1')
}

const boxCell = (label: number) =>
  within(screen.getByText('Módulo 1').parentElement!).getByText(String(label))

const pasteToken = async (token: string) => {
  await act(async () => {
    fireEvent.paste(screen.getByLabelText('Dígito 1'), {
      clipboardData: { getData: () => token }
    })
  })
}

const goToToken = async () => {
  await renderOpenBox()
  await click(boxCell(1))
  await clickButton('Próximo')
  await click(screen.getByText('Gestor A'))
  await clickButton('Enviar token')
  await screen.findByText(/Token enviado por WhatsApp para/)
}

describe('OpenBox', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    confirmResponse = { status: 'opening', attemptsLeft: 3 }
    statusResponses = [openStatus('opened')]
    mockPost.mockImplementation(async (url: string) => {
      if (url === STATUS_READ_URL) return deviceStatus
      if (url === TOKEN_URL) return tokenResponse()
      if (url === CONFIRM_URL) return confirmResponse
      if (url === STATUS_URL) {
        return statusResponses.length > 1
          ? statusResponses.shift()
          : statusResponses[0]
      }
      return undefined
    })
  })

  it('só deixa escolher box vazio', async () => {
    await renderOpenBox()
    const next = screen.getByRole('button', { name: 'Próximo' })

    await click(boxCell(2))
    expect(next).toBeDisabled()

    await click(boxCell(3))
    expect(next).toBeEnabled()
  })

  it('com o box já escolhido começa no gestor e pede o token para ele', async () => {
    render(appThemeWrapper(<OpenBox serialNumber={SERIAL} tag={4} />))

    await click(await screen.findByText('Gestor A'))
    await clickButton('Enviar token')
    await screen.findByText(/Token enviado por WhatsApp para/)

    expect(callsTo(TOKEN_URL)[0][1]).toEqual({
      data: { serialNumber: SERIAL, tag: 4, managerId: 'm1' }
    })
  })

  it('pede o token para o gestor escolhido com o box', async () => {
    await goToToken()

    expect(callsTo(TOKEN_URL)[0][1]).toEqual({
      data: { serialNumber: SERIAL, tag: 1, managerId: 'm1' }
    })
    expect(screen.getByText('Gestor A')).toBeInTheDocument()
    expect(screen.getByText('3 tentativas restantes')).toBeInTheDocument()
  })

  it('confirma o token colado e acompanha a abertura', async () => {
    await goToToken()
    const ok = screen.getByRole('button', { name: 'OK' })
    expect(ok).toBeDisabled()

    await pasteToken('1234-5678')
    expect(ok).toBeEnabled()
    await click(ok)

    expect(callsTo(CONFIRM_URL)[0][1]).toEqual({
      data: { requestId: 'r1', token: '12345678' }
    })
    expect(await screen.findByText('Box 1 aberto')).toBeInTheDocument()
    expect(callsTo(STATUS_URL)[0][1]).toEqual({ data: { requestId: 'r1' } })
    expect(screen.getByText('Fulano Operador')).toBeInTheDocument()
  })

  it('avisa token incorreto com as tentativas restantes', async () => {
    confirmResponse = { status: 'invalid_token', attemptsLeft: 2 }
    await goToToken()
    await pasteToken('00000000')
    await clickButton('OK')

    expect(
      screen.getByText('Token incorreto. Confira os 8 dígitos com o gestor.')
    ).toBeInTheDocument()
    expect(screen.getByText('2 tentativas restantes')).toBeInTheDocument()
  })

  it('bloqueia depois de 3 erros até enviar outro token', async () => {
    confirmResponse = { status: 'blocked', attemptsLeft: 0 }
    await goToToken()
    await pasteToken('00000000')
    await clickButton('OK')

    expect(
      screen.getByText(
        'Token bloqueado depois de 3 erros. Envie outro token para o gestor.'
      )
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Dígito 1')).toBeDisabled()

    await click(screen.getByText('Enviar outro token'))

    expect(callsTo(TOKEN_URL)).toHaveLength(2)
    expect(callsTo(TOKEN_URL)[1][1]).toEqual(callsTo(TOKEN_URL)[0][1])
    expect(screen.getByLabelText('Dígito 1')).toBeEnabled()
    expect(screen.getByText('3 tentativas restantes')).toBeInTheDocument()
  })

  it('mostra a recusa do equipamento quando o box tem encomenda', async () => {
    confirmResponse = { status: 'refused', attemptsLeft: 3 }
    statusResponses = [openStatus('refused')]
    await goToToken()
    await pasteToken('12345678')
    await clickButton('OK')

    expect(await screen.findByText('Abertura recusada')).toBeInTheDocument()
  })

  it('desiste depois de 30 s sem resposta do equipamento', async () => {
    statusResponses = [openStatus('opening')]
    await goToToken()
    await pasteToken('12345678')

    jest.useFakeTimers()
    try {
      await clickButton('OK')
      expect(screen.getByText('Abrindo o box 1…')).toBeInTheDocument()

      await act(async () => {
        await jest.advanceTimersByTimeAsync(32000)
      })

      expect(screen.getByText('Equipamento sem resposta')).toBeInTheDocument()
      expect(callsTo(STATUS_URL).length).toBeGreaterThan(10)
    } finally {
      jest.useRealTimers()
    }
  })
})
