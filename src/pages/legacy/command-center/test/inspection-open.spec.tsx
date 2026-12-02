/* eslint-disable @typescript-eslint/no-explicit-any */

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { ModalInspectionOpen } from '../components/functionalities/inspection-open'

const mockPostInspectionOpen = jest.fn()
const mockPostInspectionOpenWhatsapp = jest.fn()

jest.mock('../services', () => ({
  useServicesCommandCenter: () => ({
    postInspectionOpen: mockPostInspectionOpen,
    postInspectionOpenWhatsapp: mockPostInspectionOpenWhatsapp,
    loadingInspectionOpen: false,
    loadingInspectionOpenWhatsapp: false,
  }),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    error: jest.fn(),
    success: jest.fn(),
    promise: jest.fn((promise: Promise<any>) => promise),
  },
}))

const EXPIRES_AT = '2026-10-17T15:00:00.000Z'
const CANVAS = 'legacy-inspection-open-qrcode-canvas'

const field = (name: string) =>
  document.querySelector(`input[name="${name}"]`) as HTMLInputElement

const typeInto = async (name: string, value: string) => {
  await act(async () => {
    fireEvent.change(field(name), { target: { name, value } })
  })
}

const clickButton = async (label: string) => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: label }))
  })
}

const fillForm = async () => {
  await typeInto('guestName', 'Tecnico')
  await typeInto('guestPhone', '11955554444')
  await typeInto('tag', '7')
  await typeInto('expiresIntervalHours', '3')
}

const PAYLOAD = {
  serialNumber: 'SN-001',
  tag: 7,
  expiresIntervalHours: 3,
  guest: { name: 'Tecnico', phone: '5511955554444' },
}

describe('Abertura para inspeção (legado)', () => {
  const originalGetContext = HTMLCanvasElement.prototype.getContext

  beforeEach(() => {
    jest.clearAllMocks()
    mockPostInspectionOpen.mockResolvedValue({
      ticket: 'ticket-inspecao',
      serialNumber: 'SN-001',
      expiresAt: EXPIRES_AT,
    })
    mockPostInspectionOpenWhatsapp.mockResolvedValue({
      serialNumber: 'SN-001',
      expiresAt: EXPIRES_AT,
    })
    const context = new Proxy(
      {},
      { get: (target: any, key) => (key in target ? target[key] : jest.fn()) },
    )
    HTMLCanvasElement.prototype.getContext = jest.fn(() => context) as any
    render(
      appThemeWrapper(
        <ModalInspectionOpen open serialNumber="SN-001" onClose={jest.fn()} />,
      ),
    )
  })

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = originalGetContext
  })

  it('gera o QR de um box só, para uma pessoa externa', async () => {
    await fillForm()
    await clickButton('Gerar QR')

    await waitFor(() =>
      expect(mockPostInspectionOpen).toHaveBeenCalledWith(PAYLOAD),
    )
    expect(document.getElementById(CANVAS)).toBeInTheDocument()
    expect(
      screen.getByText(
        `Expira em ${new Date(EXPIRES_AT).toLocaleString('pt-BR')}`,
      ),
    ).toBeInTheDocument()
  })

  it('envia por WhatsApp com o mesmo corpo mais nome e telefone', async () => {
    await fillForm()
    await clickButton('Enviar por WhatsApp')

    await waitFor(() =>
      expect(mockPostInspectionOpenWhatsapp).toHaveBeenCalledWith({
        ...PAYLOAD,
        name: 'Tecnico',
        phone: '5511955554444',
      }),
    )
    expect(mockPostInspectionOpen).not.toHaveBeenCalled()
  })

  it.each([
    ['tag', '0', 'Box mínimo: 1'],
    ['tag', '1.5', 'Informe um número inteiro'],
    ['expiresIntervalHours', '0', 'Mínimo de 1 hora'],
  ])('recusa %s = %s', async (name, value, message) => {
    await fillForm()
    await typeInto(name, value)
    await clickButton('Gerar QR')

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(mockPostInspectionOpen).not.toHaveBeenCalled()
  })

  it('exige nome e telefone da pessoa externa', async () => {
    await clickButton('Gerar QR')

    expect(await screen.findAllByText(/obrigatório|Campo/i)).not.toHaveLength(0)
    expect(mockPostInspectionOpen).not.toHaveBeenCalled()
  })
})
