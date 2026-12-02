/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
  within
} from '@testing-library/react'
import toast from 'react-hot-toast'
import { appThemeWrapper } from '@/theme'
import { InspectionOpen } from '../functionalities/inspection-open'
import { useCommandButtons } from '../transformers/cmd-buttons'

const mockPost = jest.fn()
const mockGet = jest.fn()
let mockPages: { path: string }[] = []

jest.mock('@/hooks/useHttpRequest', () => ({
  useMutate: (url: string) => ({
    data: undefined,
    isLoading: false,
    mutate: (arg: any) => mockPost(url, arg)
  }),
  useGet: (config: { url: string }, _data: unknown, options?: any) => {
    mockGet(config, options)
    const enabled = options?.enabled ?? true
    const data =
      config.url === '/users/backoffice'
        ? {
            data: [
              { id: 'u1', name: 'Técnico Um', phone: '5511987654321' },
              { id: 'u2', name: 'Técnico Sem Fone' }
            ],
            info: {}
          }
        : config.url.startsWith('/condo-manager')
          ? {
              data: [
                {
                  id: 'agent-1',
                  userId: 'u3',
                  agentName: 'SINDICO SILVA',
                  phone: '5521912345678'
                },
                {
                  id: 'agent-2',
                  userId: 'u2',
                  agentName: 'TECNICO SEM FONE',
                  phone: '5531988887777'
                },
                { id: 'agent-3', agentName: 'SEM USUARIO', phone: '5541900000000' }
              ],
              info: {}
            }
          : undefined
    return { data: enabled ? data : undefined, isLoading: false, isValidating: false }
  }
}))

jest.mock('@/store', () => ({
  ...jest.requireActual('@/store'),
  useAppDataStore: () => ({ pages: mockPages })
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
const WHATSAPP_URL = '/ezvault/inspection-open/whatsapp'
const STATUS_READ_URL = '/mqtt/system-status-read'
const CANVAS = 'inspection-open-qrcode-canvas'
const EXPIRES_AT = '2026-10-16T15:00:00.000Z'

const commandResponse = {
  id: 'c0ffee',
  ticket: 'ZXp2YXVsdC1pbnNwZWN0aW9u',
  serialNumber: SERIAL,
  expiresAt: EXPIRES_AT,
  password: '12345678'
}

const box = (tag: number, slot: number, delivery?: object) => ({
  tag,
  slot,
  size: 'P',
  alive: true,
  enrolled: true,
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

const chooseUser = async (name: string) => {
  await click(screen.getByText('Selecione'))
  await click(screen.getByText(name))
}

const boxCell = (label: number) =>
  within(screen.getByText('Módulo 1').parentElement!).getByText(String(label))

const renderSelectable = async () => {
  render(
    appThemeWrapper(
      <InspectionOpen
        open
        onClose={jest.fn()}
        serialNumber={SERIAL}
        boxesSelectable
      />
    )
  )
  await waitFor(() => expect(callsTo(STATUS_READ_URL)).toHaveLength(1))
  await screen.findByText('Módulo 1')
}

const CONDO_ID = 'condo-1'

const renderWithTags = (condoId?: string) =>
  render(
    appThemeWrapper(
      <InspectionOpen
        open
        onClose={jest.fn()}
        serialNumber={SERIAL}
        condoId={condoId}
        initialTags={[4, 7]}
        boxesSelectable={false}
      />
    )
  )

beforeAll(() => {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
})

describe('InspectionOpen', () => {
  const originalGetContext = HTMLCanvasElement.prototype.getContext
  const originalToBlob = HTMLCanvasElement.prototype.toBlob

  beforeEach(() => {
    jest.clearAllMocks()
    mockPost.mockImplementation(async (url: string) => {
      if (url === STATUS_READ_URL) return deviceStatus
      if (url === COMMAND_URL) return commandResponse
      if (url === WHATSAPP_URL) {
        return { id: 'c0ffee', serialNumber: SERIAL, expiresAt: EXPIRES_AT }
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

  describe('boxes já escolhidos (painel de controle)', () => {
    it('não lê os boxes e gera o QR para o usuário com as tags recebidas', async () => {
      renderWithTags()
      expect(screen.getByText('Boxes: 4, 7')).toBeInTheDocument()

      await chooseUser('Técnico Um')
      await typeInto('expiresIntervalHours', '3')
      await typeInto('credits', '2')
      await clickButton('Gerar QR')

      await waitFor(() => expect(callsTo(COMMAND_URL)).toHaveLength(1))
      expect(callsTo(COMMAND_URL)[0][1]).toEqual({
        data: {
          serialNumber: SERIAL,
          expiresIntervalHours: 3,
          credits: 2,
          tags: [4, 7],
          userId: 'u1'
        }
      })
      expect(callsTo(STATUS_READ_URL)).toHaveLength(0)
      expect(await screen.findByText(
        `Expira em ${new Date(EXPIRES_AT).toLocaleString('pt-BR')}`
      )).toBeInTheDocument()
      expect(document.getElementById(CANVAS)).toBeInTheDocument()
    })

    it('pessoa externa vai como guest, com o telefone em 55 e sem userId', async () => {
      renderWithTags()
      await clickButton('Pessoa externa')
      await typeInto('guestName', 'Fulano Externo')
      await typeInto('guestPhone', '11912345678')
      await clickButton('Gerar QR')

      await waitFor(() => expect(callsTo(COMMAND_URL)).toHaveLength(1))
      const { data } = callsTo(COMMAND_URL)[0][1]
      expect(data).toEqual({
        serialNumber: SERIAL,
        expiresIntervalHours: 1,
        credits: 1,
        tags: [4, 7],
        guest: { phone: '5511912345678', name: 'Fulano Externo' }
      })
      expect(data).not.toHaveProperty('userId')
    })

    it('limita o nome da pessoa externa a 16 caracteres', async () => {
      renderWithTags()
      await clickButton('Pessoa externa')

      expect(field('guestName')).toHaveAttribute('maxLength', '16')

      await typeInto('guestName', 'Nome Comprido Demais')
      await typeInto('guestPhone', '11912345678')
      await clickButton('Gerar QR')

      expect(await screen.findByText('Máximo de 16 caracteres')).toBeInTheDocument()
      expect(callsTo(COMMAND_URL)).toHaveLength(0)
    })

    it.each([
      ['expiresIntervalHours', '0', 'Mínimo de 1 hora'],
      ['credits', '0', 'Mínimo de 1 crédito'],
      ['credits', '65536', 'Máximo de 65535 créditos']
    ])('recusa %s = %s', async (name, value, message) => {
      renderWithTags()
      await chooseUser('Técnico Um')
      await typeInto(name, value)
      await clickButton('Gerar QR')

      expect(await screen.findByText(message)).toBeInTheDocument()
      expect(callsTo(COMMAND_URL)).toHaveLength(0)
    })

    it('exige o usuário', async () => {
      renderWithTags()
      await clickButton('Gerar QR')

      expect(await screen.findByText('Campo obrigatório')).toBeInTheDocument()
      expect(callsTo(COMMAND_URL)).toHaveLength(0)
    })
  })

  describe('usuários do sistema', () => {
    it('sem condomínio lista só o backoffice e não busca gestores', async () => {
      renderWithTags()
      await click(screen.getByText('Selecione'))

      expect(screen.getByText('Backoffice · 11 98765 4321')).toBeInTheDocument()
      expect(screen.queryByText('Sindico Silva')).not.toBeInTheDocument()
      expect(
        mockGet.mock.calls.some(
          ([config, options]) =>
            config.url.startsWith('/condo-manager') && options?.enabled !== false
        )
      ).toBe(false)
    })

    it('junta backoffice e gestores do condomínio, sem repetir o usuário', async () => {
      renderWithTags(CONDO_ID)
      await click(screen.getByText('Selecione'))

      expect(
        mockGet.mock.calls.some(
          ([config, options]) =>
            config.url === `/condo-manager?condo[eq]=${CONDO_ID}` &&
            options?.enabled === true
        )
      ).toBe(true)
      expect(screen.getByText('Sindico Silva')).toBeInTheDocument()
      expect(screen.getByText('Gestor · 21 91234 5678')).toBeInTheDocument()
      expect(screen.getAllByText('Técnico Sem Fone')).toHaveLength(1)
      expect(screen.getByText('Backoffice · 31 98888 7777')).toBeInTheDocument()
      expect(screen.queryByText('Sem Usuario')).not.toBeInTheDocument()
    })

    it('gestor vai pelo userId do ews002, não pelo id do vínculo', async () => {
      renderWithTags(CONDO_ID)
      await chooseUser('Sindico Silva')
      await clickButton('Gerar QR')

      await waitFor(() => expect(callsTo(COMMAND_URL)).toHaveLength(1))
      expect(callsTo(COMMAND_URL)[0][1].data.userId).toBe('u3')
    })

    it('envia o WhatsApp para o telefone do gestor', async () => {
      renderWithTags(CONDO_ID)
      await chooseUser('Sindico Silva')
      await clickButton('Enviar por WhatsApp')

      await waitFor(() => expect(callsTo(WHATSAPP_URL)).toHaveLength(1))
      expect(callsTo(WHATSAPP_URL)[0][1].data).toMatchObject({
        userId: 'u3',
        name: 'Sindico Silva',
        phone: '5521912345678'
      })
    })
  })

  describe('Enviar por WhatsApp', () => {
    it('manda para o telefone do usuário escolhido', async () => {
      renderWithTags()
      await chooseUser('Técnico Um')
      await clickButton('Enviar por WhatsApp')

      await waitFor(() => expect(callsTo(WHATSAPP_URL)).toHaveLength(1))
      expect(callsTo(WHATSAPP_URL)[0][1]).toEqual({
        data: {
          serialNumber: SERIAL,
          expiresIntervalHours: 1,
          credits: 1,
          tags: [4, 7],
          userId: 'u1',
          name: 'Técnico Um',
          phone: '5511987654321'
        }
      })
      expect(callsTo(COMMAND_URL)).toHaveLength(0)
      expect(toast.promise).toHaveBeenCalledWith(
        expect.any(Promise),
        expect.objectContaining({
          success: 'QR de inspeção enviado por WhatsApp!'
        })
      )
    })

    it('manda para a pessoa externa', async () => {
      renderWithTags()
      await clickButton('Pessoa externa')
      await typeInto('guestName', 'Fulano Externo')
      await typeInto('guestPhone', '11912345678')
      await clickButton('Enviar por WhatsApp')

      await waitFor(() => expect(callsTo(WHATSAPP_URL)).toHaveLength(1))
      expect(callsTo(WHATSAPP_URL)[0][1].data).toMatchObject({
        guest: { phone: '5511912345678', name: 'Fulano Externo' },
        name: 'Fulano Externo',
        phone: '5511912345678'
      })
    })

    it('avisa quando o usuário não tem telefone', async () => {
      renderWithTags()
      await chooseUser('Técnico Sem Fone')
      await clickButton('Enviar por WhatsApp')

      expect(toast.error).toHaveBeenCalledWith(
        'O usuário escolhido não tem telefone cadastrado.'
      )
      expect(callsTo(WHATSAPP_URL)).toHaveLength(0)
    })
  })

  describe('boxes escolhidos no modal (central de comando)', () => {
    it('exige ao menos um box', async () => {
      await renderSelectable()
      await chooseUser('Técnico Um')
      await clickButton('Gerar QR')

      expect(await screen.findByText('Selecione ao menos um box')).toBeInTheDocument()
      expect(callsTo(COMMAND_URL)).toHaveLength(0)
    })

    it('não deixa marcar box com encomenda e envia os marcados', async () => {
      await renderSelectable()
      expect(
        screen.getByText(/confere de novo cada box antes de abrir/)
      ).toBeInTheDocument()

      await chooseUser('Técnico Um')
      await click(boxCell(1))
      await click(boxCell(2))
      await click(boxCell(3))
      await click(boxCell(3))
      await click(boxCell(3))
      await clickButton('Gerar QR')

      await waitFor(() => expect(callsTo(COMMAND_URL)).toHaveLength(1))
      expect(callsTo(COMMAND_URL)[0][1].data.tags).toEqual([1, 3])
    })
  })

  describe('QR Code', () => {
    const clipboardWrite = jest.fn()

    beforeEach(() => {
      clipboardWrite.mockResolvedValue(undefined)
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
    })

    it('copia a imagem PNG ao clicar no QR', async () => {
      renderWithTags()
      await chooseUser('Técnico Um')
      await clickButton('Gerar QR')
      const canvas = await waitFor(() => {
        const element = document.getElementById(CANVAS)
        expect(element).toBeInTheDocument()
        return element!
      })

      await click(canvas)

      await waitFor(() => expect(toast.success).toHaveBeenCalledWith('QR Code copiado!'))
      const [[item]] = clipboardWrite.mock.calls[0]
      expect(item.items['image/png']).toBeInstanceOf(Blob)
    })

    it('não mostra QR quando a resposta não traz ticket', async () => {
      mockPost.mockResolvedValue(undefined)
      renderWithTags()
      await chooseUser('Técnico Um')
      await clickButton('Gerar QR')

      await waitFor(() => expect(callsTo(COMMAND_URL)).toHaveLength(1))
      expect(document.getElementById(CANVAS)).not.toBeInTheDocument()
    })
  })
})

describe('botão Abertura para inspeção', () => {
  const handlers = new Proxy({} as Record<string, jest.Mock>, {
    get: (target, key: string) => (target[key] ??= jest.fn())
  })

  const buttonsFor = (path: string) => {
    mockPages = [{ path }]
    const { result } = renderHook(
      () => useCommandButtons('A1B2C3', { handlers } as any),
      { wrapper: ({ children }) => appThemeWrapper(<>{children}</>) }
    )
    return result.current.filteredButtons
  }

  it('aparece com a permissão inspectionopen e abre o modal', () => {
    const button = buttonsFor('condominiums/commands#inspectionopen').find(
      ({ id }) => id === 'inspectionOpen'
    )

    expect(button?.label).toBe('Abertura para inspeção')

    button?.fn()
    expect(handlers.inspectionOpen).toHaveBeenCalled()
  })

  it('não aparece sem a permissão no perfil', () => {
    const ids = buttonsFor('condominiums/commands#openbox').map(({ id }) => id)

    expect(ids).not.toContain('inspectionOpen')
  })
})
