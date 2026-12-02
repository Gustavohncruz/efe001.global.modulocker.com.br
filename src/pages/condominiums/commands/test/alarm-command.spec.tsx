/* eslint-disable @typescript-eslint/no-explicit-any */

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import toast from 'react-hot-toast'
import { appThemeWrapper } from '@/theme'
import { AlarmCommand } from '../functionalities/alarm-command'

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
    promise: jest.fn((promise: Promise<any>) => promise)
  }
}))

const SERIAL = 'A1B2C3D4'
const COMMAND_URL = '/ezvault/alarm-command'
const WHATSAPP_URL = '/ezvault/alarm-command/whatsapp'
const TICKET = 'ZXp2YXVsdC1hbGFybS10aWNrZXQ='
const EXPIRES_AT = '2026-09-28T15:00:00.000Z'

const commandResponse = {
  id: 'c0ffee',
  ticket: TICKET,
  serialNumber: SERIAL,
  expiresAt: EXPIRES_AT,
  password: '12345678'
}

const renderModal = () =>
  render(
    appThemeWrapper(
      <AlarmCommand open onClose={jest.fn()} serialNumber={SERIAL} />
    )
  )

const field = (name: string) =>
  document.querySelector(`input[name="${name}"]`) as HTMLInputElement | null

const chooseAction = async (current: string, next: string) => {
  await act(async () => {
    fireEvent.click(screen.getByText(current))
  })
  await act(async () => {
    fireEvent.click(screen.getByText(next))
  })
}

const typeInto = async (name: string, value: string) => {
  await act(async () => {
    fireEvent.change(field(name)!, { target: { name, value } })
  })
}

const clickButton = async (label: string) => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: label }))
  })
}

const callsTo = (url: string) =>
  mockPost.mock.calls.filter(([calledUrl]) => calledUrl === url)

describe('AlarmCommand', () => {
  const originalGetContext = HTMLCanvasElement.prototype.getContext
  const originalToBlob = HTMLCanvasElement.prototype.toBlob

  beforeEach(() => {
    jest.clearAllMocks()
    mockPost.mockResolvedValue(commandResponse)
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

  describe('campo Minutos', () => {
    it('aparece para inibir sirene, com 10 minutos por padrão', () => {
      renderModal()

      expect(field('minutes')).toHaveValue(10)
      expect(field('expiresIntervalHours')).toHaveValue(1)
      expect(field('credits')).toHaveValue(1)
    })

    it('aparece para desarmar por tempo', async () => {
      renderModal()
      await chooseAction('Inibir sirene', 'Desarmar por tempo')

      expect(field('minutes')).toBeInTheDocument()
    })

    it.each(['Rearmar', 'Consultar status'])('some em "%s"', async (label) => {
      renderModal()
      await chooseAction('Inibir sirene', label)

      expect(field('minutes')).not.toBeInTheDocument()
    })
  })

  describe('corpo do Gerar QR', () => {
    it.each([
      ['Inibir sirene', 'inhibit-siren'],
      ['Desarmar por tempo', 'disable']
    ])('"%s" envia os minutos', async (label, action) => {
      renderModal()
      if (label !== 'Inibir sirene') await chooseAction('Inibir sirene', label)
      await typeInto('minutes', '45')
      await typeInto('expiresIntervalHours', '3')
      await typeInto('credits', '2')
      await clickButton('Gerar QR')

      await waitFor(() => expect(callsTo(COMMAND_URL)).toHaveLength(1))
      expect(callsTo(COMMAND_URL)[0][1]).toEqual({
        data: {
          serialNumber: SERIAL,
          action,
          minutes: 45,
          expiresIntervalHours: 3,
          credits: 2
        }
      })
    })

    it.each([
      ['Rearmar', 'rearm'],
      ['Consultar status', 'status']
    ])('"%s" não envia minutos', async (label, action) => {
      renderModal()
      await chooseAction('Inibir sirene', label)
      await clickButton('Gerar QR')

      await waitFor(() => expect(callsTo(COMMAND_URL)).toHaveLength(1))
      const { data } = callsTo(COMMAND_URL)[0][1]
      expect(data).toEqual({
        serialNumber: SERIAL,
        action,
        expiresIntervalHours: 1,
        credits: 1
      })
      expect(data).not.toHaveProperty('minutes')
    })
  })

  describe('validação', () => {
    it.each([
      ['minutes', '0', 'Mínimo de 1 minuto'],
      ['minutes', '1441', 'Máximo de 1440 minutos'],
      ['minutes', '2.5', 'Informe um número inteiro'],
      ['expiresIntervalHours', '0', 'Mínimo de 1 hora'],
      ['credits', '0', 'Mínimo de 1 crédito'],
      ['credits', '65536', 'Máximo de 65535 créditos']
    ])('recusa %s = %s', async (name, value, message) => {
      renderModal()
      await typeInto(name, value)
      await clickButton('Gerar QR')

      expect(await screen.findByText(message)).toBeInTheDocument()
      expect(mockPost).not.toHaveBeenCalled()
    })

    it('ignora minutos inválidos quando a ação não usa minutos', async () => {
      renderModal()
      await typeInto('minutes', '0')
      await chooseAction('Inibir sirene', 'Rearmar')
      await clickButton('Gerar QR')

      await waitFor(() => expect(callsTo(COMMAND_URL)).toHaveLength(1))
    })

    it('não abre o destinatário do WhatsApp com o formulário inválido', async () => {
      renderModal()
      await typeInto('credits', '0')
      await clickButton('Enviar por WhatsApp')

      expect(await screen.findByText('Mínimo de 1 crédito')).toBeInTheDocument()
      expect(field('phone')).not.toBeInTheDocument()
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

    it('mostra o QR do ticket e a validade', async () => {
      renderModal()
      await clickButton('Gerar QR')

      await waitFor(() =>
        expect(document.getElementById('alarm-command-qrcode-canvas')).toBeInTheDocument()
      )
      expect(
        screen.getByText(`Expira em ${new Date(EXPIRES_AT).toLocaleString('pt-BR')}`)
      ).toBeInTheDocument()
    })

    it('não mostra QR quando a resposta não traz ticket', async () => {
      mockPost.mockResolvedValue(undefined)
      renderModal()
      await clickButton('Gerar QR')

      await waitFor(() => expect(callsTo(COMMAND_URL)).toHaveLength(1))
      expect(document.getElementById('alarm-command-qrcode-canvas')).not.toBeInTheDocument()
    })

    it('copia a imagem PNG ao clicar no QR', async () => {
      renderModal()
      await clickButton('Gerar QR')
      const canvas = await waitFor(() => {
        const element = document.getElementById('alarm-command-qrcode-canvas')
        expect(element).toBeInTheDocument()
        return element!
      })

      await act(async () => {
        fireEvent.click(canvas)
      })

      await waitFor(() => expect(toast.success).toHaveBeenCalledWith('QR Code copiado!'))
      const [[item]] = clipboardWrite.mock.calls[0]
      expect(item.items['image/png']).toBeInstanceOf(Blob)
    })

    it('avisa quando a cópia falha', async () => {
      clipboardWrite.mockRejectedValue(new Error('negado'))
      renderModal()
      await clickButton('Gerar QR')
      const canvas = await waitFor(() => document.getElementById('alarm-command-qrcode-canvas')!)

      await act(async () => {
        fireEvent.click(canvas)
      })

      await waitFor(() =>
        expect(toast.error).toHaveBeenCalledWith('Erro ao copiar o QR Code.')
      )
    })
  })

  describe('Enviar por WhatsApp', () => {
    const fillRecipient = async () => {
      await clickButton('Enviar por WhatsApp')
      await typeInto('name', 'Fulano Técnico')
      await typeInto('phone', '11987654321')
      await clickButton('Enviar')
    }

    it('envia o comando com o destinatário e o prefixo 55', async () => {
      mockPost.mockResolvedValue({ id: 'c0ffee', serialNumber: SERIAL, expiresAt: EXPIRES_AT })
      renderModal()
      await chooseAction('Inibir sirene', 'Desarmar por tempo')
      await typeInto('minutes', '30')
      await fillRecipient()

      await waitFor(() => expect(callsTo(WHATSAPP_URL)).toHaveLength(1))
      expect(callsTo(WHATSAPP_URL)[0][1]).toEqual({
        data: {
          serialNumber: SERIAL,
          action: 'disable',
          minutes: 30,
          expiresIntervalHours: 1,
          credits: 1,
          name: 'Fulano Técnico',
          phone: '5511987654321'
        }
      })
      expect(callsTo(COMMAND_URL)).toHaveLength(0)
      expect(toast.promise).toHaveBeenCalledWith(
        expect.any(Promise),
        expect.objectContaining({
          success: 'Comando do alarme enviado por WhatsApp!',
          error: 'Falha ao enviar o comando por WhatsApp.'
        })
      )
    })

    it('não envia minutos para consultar status', async () => {
      renderModal()
      await chooseAction('Inibir sirene', 'Consultar status')
      await fillRecipient()

      await waitFor(() => expect(callsTo(WHATSAPP_URL)).toHaveLength(1))
      expect(callsTo(WHATSAPP_URL)[0][1].data).not.toHaveProperty('minutes')
    })

    it('exige nome e telefone completo', async () => {
      renderModal()
      await clickButton('Enviar por WhatsApp')
      await typeInto('phone', '119876')
      await clickButton('Enviar')

      expect(await screen.findByText('Telefone incompleto')).toBeInTheDocument()
      expect(screen.getByText('Campo obrigatório')).toBeInTheDocument()
      expect(callsTo(WHATSAPP_URL)).toHaveLength(0)
    })
  })
})
