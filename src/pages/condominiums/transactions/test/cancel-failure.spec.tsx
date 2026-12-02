/* eslint-disable @typescript-eslint/no-explicit-any */

import { act, fireEvent, render, screen } from '@testing-library/react'
import toast from 'react-hot-toast'
import { MemoryRouter } from 'react-router-dom'
import { appThemeWrapper } from '@/theme'
import { cancelFailureMessage } from '@/pages/condominiums/helpers'
import type {
  IDeliveryActionsResult,
  ITransactionDetailsResponse,
  ITransactionsResponse
} from '@/pages/condominiums/types'
import { ACTION_UNAVAILABLE_MESSAGE } from '../constants/messages'
import { cancelActionFailureMessage } from '../helpers'
import { TransactionsContextMenu } from '../components/context-menu'
import CondoTransactionsDetailsPage from '../details'

const mockCancel = jest.fn()
const mockGetAgents = jest.fn()

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
  useParams: () => ({ transactionId: 'del-1' }),
  useLocation: () => ({ pathname: '/condominiums/transactions', search: '' })
}))

jest.mock('@/store', () => ({
  ...jest.requireActual('@/store'),
  useLoginStore: () => ({ currentAccount: { type: 'condomanager' } })
}))

jest.mock('../services', () => ({
  useTransactionsActions: () => ({
    renewTransactions: jest.fn(),
    cancelTransactions: (arg: any) => mockCancel(arg),
    collectTransaction: jest.fn(),
    appendTransaction: jest.fn(),
    handleTransaction: jest.fn(),
    getAgentsByCondo: (arg: any) => mockGetAgents(arg),
    qrCodeData: undefined,
    loadingAction: false
  }),
  useGetTransactionByIdService: () => ({
    transactionData: mockDetails,
    getTransaction: jest.fn(),
    loadingTransaction: false,
    refreshingTransaction: false
  }),
  useDeliveryVideosService: () => ({
    videos: [],
    getVideos: jest.fn(),
    loadingVideos: false,
    refreshingVideos: false
  }),
  useDeliveryPicturesService: () => ({
    pictures: [],
    getPictures: jest.fn(),
    refreshingPictures: false
  }),
  useWhatsappMessage: () => ({
    getWhatsappMessage: jest.fn(),
    loadingWhatsappMessage: false
  }),
  useServicesPickupExtended: () => ({})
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

jest.mock('@/components/wrappers-view', () => ({
  ContentWrapper: ({ children }: any) => <div>{children}</div>,
  PageContent: ({ children }: any) => <div>{children}</div>
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    error: jest.fn(),
    success: jest.fn(),
    promise: jest.fn((promise: Promise<any>) => promise)
  }
}))

const NOT_FOUND_TEXT = 'A encomenda não existe no equipamento'
const GENERIC_CANCEL_ERROR = 'Falha ao cancelar a encomenda.'

const mockDetails = {
  id: 'del-1',
  condoId: 'condo-1',
  code: 'ZHP7568252',
  condoDescription: 'Condominio Isla',
  mlDescription: 'Armario',
  tag: 12,
  size: 'M',
  residents: [],
  unitKinds: [],
  steps: [],
  actions: ['Cancel'],
  transactionState: 'WAITING_PICKUP',
  expiresAt: '2026-10-10T10:00:00.000Z',
  createdAt: '2026-10-05T10:00:00.000Z'
} as unknown as ITransactionDetailsResponse

const failed = (item: object): IDeliveryActionsResult => ({
  success: false,
  results: [{ id: 'del-1', success: false, ...item }]
})

const click = async (element: Element) => {
  await act(async () => {
    fireEvent.click(element)
  })
}

/** Abre o "Cancelar", confirma no modal e devolve a mensagem de erro do toast. */
const cancelAndReadError = async () => {
  await click(screen.getByRole('button', { name: 'Cancelar' }))
  const buttons = screen.getAllByRole('button', { name: 'Cancelar' })
  await click(buttons[buttons.length - 1])

  const [request, messages] = (toast.promise as jest.Mock).mock.calls[0]
  const error = await request.catch((reason: Error) => reason)
  return messages.error(error)
}

beforeEach(() => {
  jest.clearAllMocks()
  mockGetAgents.mockResolvedValue({ data: [{ id: 'agent-1' }] })
})

describe('motivo da falha no cancelamento', () => {
  it.each([
    ['NOT_FOUND', NOT_FOUND_TEXT],
    ['ALREADY_FINISHED', 'A encomenda já foi encerrada no equipamento'],
    ['DEVICE_BUSY', 'O equipamento está em uso; tente de novo em instantes']
  ])('traduz o reason %s', (reason, text) => {
    expect(
      cancelFailureMessage({
        id: 'del-1',
        success: false,
        reason: reason as any,
        errorMessage: 'texto do device'
      })
    ).toBe(text)
  })

  it('reason sem texto próprio e item sem reason usam a errorMessage', () => {
    expect(
      cancelFailureMessage({
        id: 'del-1',
        success: false,
        reason: 'DB_ERROR',
        errorMessage: 'falha no banco do equipamento'
      })
    ).toBe('falha no banco do equipamento')
    expect(
      cancelFailureMessage({
        id: 'del-1',
        success: false,
        errorMessage: 'id inválido'
      })
    ).toBe('id inválido')
  })

  it('sem motivo no item cai na mensagem genérica de indisponível', () => {
    expect(cancelActionFailureMessage({ success: false })).toBe(
      ACTION_UNAVAILABLE_MESSAGE
    )
    expect(
      cancelActionFailureMessage(failed({ errorMessage: undefined }))
    ).toBe(ACTION_UNAVAILABLE_MESSAGE)
  })
})

describe.each([
  [
    'menu da lista',
    () =>
      render(
        appThemeWrapper(
          <TransactionsContextMenu
            data={
              {
                id: 'del-1',
                condoId: 'condo-1',
                tag: 12,
                actions: ['Cancel']
              } as ITransactionsResponse
            }
            access={{ actions: ['cancel'], showDetails: false }}
          />
        )
      )
  ],
  [
    'detalhe da encomenda',
    () =>
      render(
        appThemeWrapper(
          <MemoryRouter>
            <CondoTransactionsDetailsPage />
          </MemoryRouter>
        )
      )
  ]
])('cancelamento no %s', (_, renderScreen) => {
  it('mostra o texto do reason devolvido pelo equipamento', async () => {
    mockCancel.mockResolvedValue(
      failed({ reason: 'NOT_FOUND', errorMessage: 'delivery not found' })
    )
    renderScreen()

    expect(await cancelAndReadError()).toBe(NOT_FOUND_TEXT)
    expect(mockCancel).toHaveBeenCalledWith({ deliveries: ['del-1'] })
  })

  it('mostra a errorMessage quando o item não traz reason', async () => {
    mockCancel.mockResolvedValue(failed({ errorMessage: 'id inválido' }))
    renderScreen()

    expect(await cancelAndReadError()).toBe('id inválido')
  })

  it('mantém a mensagem genérica quando a chamada falha', async () => {
    mockCancel.mockRejectedValue(new Error('Network Error'))
    renderScreen()

    expect(await cancelAndReadError()).toBe(GENERIC_CANCEL_ERROR)
  })
})
