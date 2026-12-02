/* eslint-disable @typescript-eslint/no-explicit-any */

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import toast from 'react-hot-toast'
import { appThemeWrapper } from '@/theme'
import type { ILegacyTransactionsResponse } from '@/pages/legacy/types'
import { getTransactionMenuAccess } from '@/pages/condominiums/helpers'
import { LegacyTransactionsContextMenu } from '../components/context-menu'

const mockPost = jest.fn()

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn()
}))

jest.mock('@/hooks/useOriginPath', () => ({
  useCurrentPathWithFilters: () => '/legacy/transactions'
}))

jest.mock('@/hooks/useHttpRequest', () => ({
  useMutate: (url: string) => ({
    data: undefined,
    isLoading: false,
    mutate: (arg: any) => mockPost(arg?.url ?? url, arg)
  }),
  useGet: () => ({ data: undefined, isLoading: false, isValidating: false })
}))

jest.mock('@/components/common', () => ({
  ...jest.requireActual('@/components/common'),
  RowOptions: ({ items }: any) => (
    <div data-testid="row-options">
      {items.map((item: any) => (
        <button key={item.label} type="button" onClick={item.fn}>
          {item.label}
        </button>
      ))}
    </div>
  )
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    error: jest.fn(),
    success: jest.fn(),
    promise: jest.fn((promise: Promise<any>) => promise)
  }
}))

const ID = 'leg-1'
const PICKUP_URL = `/legacy-delivery/action/${ID}/pickup-extended`
const WHATSAPP_URL = `${PICKUP_URL}/whatsapp`

const delivery = (actions: string[]): ILegacyTransactionsResponse =>
  ({
    id: ID,
    tag: 12,
    actions,
    recipient: { name: 'MARIA SILVA', phone: '5511987654321' }
  }) as ILegacyTransactionsResponse

const click = async (element: Element) => {
  await act(async () => {
    fireEvent.click(element)
  })
}

const clickButton = (label: string) =>
  click(screen.getByRole('button', { name: label }))

const field = (name: string) =>
  document.querySelector(`input[name="${name}"]`) as HTMLInputElement | null

const callsTo = (url: string) =>
  mockPost.mock.calls.filter(([calledUrl]) => calledUrl === url)

const renderMenu = (actions = ['PickupExtended']) =>
  render(
    appThemeWrapper(
      <LegacyTransactionsContextMenu
        data={delivery(actions)}
        access={getTransactionMenuAccess('backoffice', '', false)}
      />
    )
  )

describe('Renovar e retirar (legado)', () => {
  const originalGetContext = HTMLCanvasElement.prototype.getContext

  beforeEach(() => {
    jest.clearAllMocks()
    const context = new Proxy(
      {},
      { get: (target: any, key) => (key in target ? target[key] : jest.fn()) }
    )
    HTMLCanvasElement.prototype.getContext = jest.fn(() => context) as any
    mockPost.mockImplementation(async (url: string) => {
      if (url === PICKUP_URL) return { ticket: 'qr-retirada', descr: 'Retirada' }
      if (url === WHATSAPP_URL) return {}
      return undefined
    })
  })

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = originalGetContext
  })

  it('só aparece quando o backend devolve a ação PickupExtended', () => {
    renderMenu(['Cancel'])

    expect(screen.queryByText('Renovar e retirar')).not.toBeInTheDocument()
    expect(screen.getByText('Cancelar')).toBeInTheDocument()
  })

  it('gera o QR sem corpo', async () => {
    renderMenu()
    await clickButton('Renovar e retirar')
    await clickButton('Gerar QR')

    await waitFor(() => expect(callsTo(PICKUP_URL)).toHaveLength(1))
    expect(callsTo(PICKUP_URL)[0][1]).toEqual({ url: PICKUP_URL, data: {} })
    expect(await screen.findByText('Copiar QR Code')).toBeInTheDocument()
  })

  it('envia por WhatsApp com o destinatário da encomenda preenchido', async () => {
    renderMenu()
    await clickButton('Renovar e retirar')
    await clickButton('Enviar por WhatsApp')

    expect(field('name')).toHaveValue('Maria Silva')
    await clickButton('Enviar')

    await waitFor(() => expect(callsTo(WHATSAPP_URL)).toHaveLength(1))
    expect(callsTo(WHATSAPP_URL)[0][1]).toEqual({
      url: WHATSAPP_URL,
      data: { name: 'Maria Silva', phone: '5511987654321' }
    })
    expect(callsTo(PICKUP_URL)).toHaveLength(0)
    expect(toast.promise).toHaveBeenCalledWith(
      expect.any(Promise),
      expect.objectContaining({
        success: 'QR de retirada enviado por WhatsApp!'
      })
    )
  })

  it('não envia por WhatsApp sem telefone', async () => {
    renderMenu()
    await clickButton('Renovar e retirar')
    await clickButton('Enviar por WhatsApp')
    await act(async () => {
      fireEvent.change(field('phone')!, { target: { name: 'phone', value: '' } })
    })
    await clickButton('Enviar')

    expect(callsTo(WHATSAPP_URL)).toHaveLength(0)
  })
})
