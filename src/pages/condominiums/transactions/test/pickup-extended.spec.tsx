/* eslint-disable @typescript-eslint/no-explicit-any */

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import toast from 'react-hot-toast'
import { appThemeWrapper } from '@/theme'
import type { ITransactionsResponse } from '@/pages/condominiums/types'
import { TransactionsContextMenu } from '../components/context-menu'
import { getTransactionMenuAccess } from '../helpers'

const mockPost = jest.fn()
let mockAccountType = 'backoffice'
let mockProfile = ''

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
  useLocation: () => ({ pathname: '/condominiums/transactions', search: '' })
}))

jest.mock('@/store', () => ({
  ...jest.requireActual('@/store'),
  useLoginStore: () => ({ currentAccount: { type: mockAccountType } })
}))

jest.mock('@/hooks/useHttpRequest', () => ({
  useMutate: (url: string) => ({
    data: undefined,
    isLoading: false,
    mutate: (arg: any) => mockPost(url, arg)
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

const DELIVERY_ID = 'del-1'
const COMMAND_URL = '/delivery/action/pickup-extended'
const WHATSAPP_URL = '/delivery/action/pickup-extended/whatsapp'
const AGENTS_URL = '/condo-manager'
const CANVAS = 'pickup-extended-qrcode-canvas'
const EXPIRES_AT = '2026-10-17T15:00:00.000Z'
const MENU_LABEL = 'Retirar expirado'

const delivery = (actions: string[]): ITransactionsResponse =>
  ({
    id: DELIVERY_ID,
    condoId: 'condo-1',
    tag: 12,
    actions,
    residents: [
      { name: 'MARIA SILVA', phone: '5511987654321' },
      { name: 'JOAO SOUZA', phone: '5521912345678' }
    ]
  }) as ITransactionsResponse

const field = (name: string) =>
  document.querySelector(`input[name="${name}"]`) as HTMLInputElement | null

const click = async (element: Element) => {
  await act(async () => {
    fireEvent.click(element)
  })
}

const clickButton = (label: string) =>
  click(screen.getByRole('button', { name: label }))

const typeInto = async (name: string, value: string) => {
  await act(async () => {
    fireEvent.change(field(name)!, { target: { name, value } })
  })
}

const callsTo = (url: string) =>
  mockPost.mock.calls.filter(([calledUrl]) => calledUrl === url)

const renderMenu = (actions = ['PickupExtended']) =>
  render(
    appThemeWrapper(
      <TransactionsContextMenu
        data={delivery(actions)}
        access={getTransactionMenuAccess(mockAccountType, mockProfile, false)}
      />
    )
  )

const openModal = async () => {
  renderMenu()
  await clickButton(MENU_LABEL)
}

describe('Retirar expirado', () => {
  const originalGetContext = HTMLCanvasElement.prototype.getContext
  const originalToBlob = HTMLCanvasElement.prototype.toBlob

  beforeEach(() => {
    jest.clearAllMocks()
    mockAccountType = 'backoffice'
    mockProfile = ''
    mockPost.mockImplementation(async (url: string) => {
      if (url === COMMAND_URL) {
        return {
          id: DELIVERY_ID,
          ticket: 'ZXp2YXVsdC1waWNrdXA=',
          serialNumber: 'A1B2',
          expiresAt: EXPIRES_AT
        }
      }
      if (url === WHATSAPP_URL) {
        return { id: DELIVERY_ID, serialNumber: 'A1B2', expiresAt: EXPIRES_AT }
      }
      return undefined
    })
    const context = new Proxy(
      {},
      { get: (target: any, key) => (key in target ? target[key] : jest.fn()) }
    )
    HTMLCanvasElement.prototype.getContext = jest.fn(() => context) as any
    HTMLCanvasElement.prototype.toBlob = function (callback: BlobCallback) {
      callback(new Blob(['png'], { type: 'image/png' }))
    }
  })

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = originalGetContext
    HTMLCanvasElement.prototype.toBlob = originalToBlob
  })

  it('só aparece quando a encomenda traz a ação PickupExtended', () => {
    renderMenu(['Cancel'])

    expect(screen.queryByText(MENU_LABEL)).not.toBeInTheDocument()
    expect(screen.getByText('Cancelar')).toBeInTheDocument()
  })

  it('não aparece para condomanager sem o perfil Agente Gestor', () => {
    mockAccountType = 'condomanager'
    renderMenu(['PickupExtended', 'Cancel'])

    expect(screen.queryByText(MENU_LABEL)).not.toBeInTheDocument()
    expect(screen.queryByText('Cancelar')).not.toBeInTheDocument()
  })

  it('aparece para condomanager com o perfil Agente Gestor', () => {
    mockAccountType = 'condomanager'
    mockProfile = 'Agente Gestor'
    renderMenu(['PickupExtended', 'Cancel'])

    expect(screen.getByText(MENU_LABEL)).toBeInTheDocument()
    expect(screen.getByText('Cancelar')).toBeInTheDocument()
  })

  it('abre o modal sem consultar os agentes do condomínio', async () => {
    await openModal()

    expect(field('expiresIntervalHours')).toHaveValue(1)
    expect(callsTo(AGENTS_URL)).toHaveLength(0)
    expect(
      screen.queryByText(/Não há agentes cadastrados/)
    ).not.toBeInTheDocument()
  })

  it('gera o QR para o primeiro morador por padrão', async () => {
    await openModal()
    await typeInto('expiresIntervalHours', '6')
    await clickButton('Gerar QR')

    await waitFor(() => expect(callsTo(COMMAND_URL)).toHaveLength(1))
    expect(callsTo(COMMAND_URL)[0][1]).toEqual({
      data: { id: DELIVERY_ID, expiresIntervalHours: 6, phone: '5511987654321' }
    })
    expect(document.getElementById(CANVAS)).toBeInTheDocument()
    expect(
      screen.getByText(
        `Expira em ${new Date(EXPIRES_AT).toLocaleString('pt-BR')}`
      )
    ).toBeInTheDocument()
  })

  it('gera o QR para o morador escolhido', async () => {
    await openModal()
    await click(screen.getByText('Maria Silva'))
    await click(screen.getByText('Joao Souza'))
    await clickButton('Gerar QR')

    await waitFor(() => expect(callsTo(COMMAND_URL)).toHaveLength(1))
    expect(callsTo(COMMAND_URL)[0][1].data.phone).toBe('5521912345678')
  })

  it.each([
    ['0', 'Mínimo de 1 hora'],
    ['1.5', 'Informe um número inteiro']
  ])('recusa validade %s', async (value, message) => {
    await openModal()
    await typeInto('expiresIntervalHours', value)
    await clickButton('Gerar QR')

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(callsTo(COMMAND_URL)).toHaveLength(0)
  })

  it('não manda créditos no corpo', async () => {
    await openModal()
    await clickButton('Gerar QR')

    await waitFor(() => expect(callsTo(COMMAND_URL)).toHaveLength(1))
    expect(callsTo(COMMAND_URL)[0][1].data).not.toHaveProperty('credits')
  })

  it('envia por WhatsApp com o destinatário preenchido pelo morador', async () => {
    await openModal()
    await typeInto('expiresIntervalHours', '4')
    await clickButton('Enviar por WhatsApp')

    expect(field('name')).toHaveValue('Maria Silva')
    await clickButton('Enviar')

    await waitFor(() => expect(callsTo(WHATSAPP_URL)).toHaveLength(1))
    expect(callsTo(WHATSAPP_URL)[0][1]).toEqual({
      data: {
        id: DELIVERY_ID,
        expiresIntervalHours: 4,
        name: 'Maria Silva',
        phone: '5511987654321'
      }
    })
    expect(callsTo(COMMAND_URL)).toHaveLength(0)
    expect(toast.promise).toHaveBeenCalledWith(
      expect.any(Promise),
      expect.objectContaining({
        success: 'QR de retirada enviado por WhatsApp!'
      })
    )
  })

  it('aceita outro destinatário digitado no WhatsApp', async () => {
    await openModal()
    await clickButton('Enviar por WhatsApp')
    await typeInto('name', 'Porteiro')
    await typeInto('phone', '11955554444')
    await clickButton('Enviar')

    await waitFor(() => expect(callsTo(WHATSAPP_URL)).toHaveLength(1))
    expect(callsTo(WHATSAPP_URL)[0][1].data).toMatchObject({
      name: 'Porteiro',
      phone: '5511955554444'
    })
  })

  it('copia o QR em PNG', async () => {
    const clipboardWrite = jest.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { write: clipboardWrite }
    })
    ;(globalThis as any).ClipboardItem = class {
      items: Record<string, Blob>
      constructor(items: Record<string, Blob>) {
        this.items = items
      }
    }

    await openModal()
    await clickButton('Gerar QR')
    const canvas = await waitFor(() => document.getElementById(CANVAS)!)
    await click(canvas)

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith('QR Code copiado!')
    )
    const [[item]] = clipboardWrite.mock.calls[0]
    expect(item.items['image/png']).toBeInstanceOf(Blob)
  })
})
