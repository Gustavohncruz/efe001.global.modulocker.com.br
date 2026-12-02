import { render, screen, within } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import type {
  IDeliveryPicture,
  IDeliveryVideo,
  TDeliveryVideoKind
} from '@/pages/condominiums/types/transactions'
import { DeliveryVideos } from '../details/components/delivery-videos'

jest.mock('@/services/condominiums/transactions', () => ({
  useGetDeliveryVideoThumbnail: () => ({
    mutate: jest.fn(() => new Promise(() => undefined))
  }),
  useGetDeliveryVideoBlob: () => ({ mutate: jest.fn() }),
  useDownloadDeliveryVideo: () => ({ mutate: jest.fn() }),
  useGetDeliveryPictureBlob: () => ({
    mutate: jest.fn(() => new Promise(() => undefined))
  })
}))

let sequence = 0

/**
 * @param sessionId gravação a que o vídeo pertence
 * @param kind momento da operação; nulo simula gravação antiga
 * @param name nome da câmera
 * @param startedAt início da gravação em epoch ms
 */
const video = (
  sessionId: string,
  kind: TDeliveryVideoKind | null,
  name = 'Frente',
  startedAt = '1700000000000'
): IDeliveryVideo => ({
  id: `video-${++sequence}`,
  sessionId,
  kind,
  position: sequence,
  name,
  durationMs: 42_000,
  width: 1920,
  height: 1080,
  firstSampleWallClockMs: startedAt,
  expiresAt: '2026-10-23T00:00:00.000Z',
  hasThumbnail: false
})

const picture: IDeliveryPicture = {
  id: 'pic-1',
  captureId: 'ocr-1',
  capturedAt: '2023-11-14T22:13:20.000Z',
  fileSize: '150000'
}

const setup = (
  videos: IDeliveryVideo[],
  extra: { pictures?: IDeliveryPicture[]; failedPickupSessionId?: string } = {}
) =>
  render(
    appThemeWrapper(
      <DeliveryVideos
        deliveryId="del-1"
        videos={videos}
        summary={{ state: 'AVAILABLE', count: videos.length }}
        {...extra}
      />
    )
  )

it('rotula cada gravação pelo momento da operação', () => {
  setup([
    video('sess-entrega', 'DELIVERY'),
    video('sess-retirada', 'PICKUP'),
    video('sess-coleta', 'ADMIN_COLLECT'),
    video('sess-adicao', 'ADMIN_APPEND'),
    video('sess-abertura', 'ADMIN_OPEN'),
    video('sess-correios', 'CORREIOS')
  ])

  expect(screen.getByText('Entrega')).toBeInTheDocument()
  expect(screen.getByText('Retirada')).toBeInTheDocument()
  expect(screen.getByText('Coleta pelo administrador')).toBeInTheDocument()
  expect(screen.getByText('Adição pelo administrador')).toBeInTheDocument()
  expect(screen.getByText('Abertura pelo administrador')).toBeInTheDocument()
  expect(screen.getByText('Entrega (Correios)')).toBeInTheDocument()
})

it('as câmeras da mesma gravação ficam sob um único rótulo', () => {
  setup([
    video('sess-retirada', 'PICKUP', 'Frente'),
    video('sess-retirada', 'PICKUP', 'Corredor')
  ])

  expect(screen.getAllByText('Retirada')).toHaveLength(1)
  expect(screen.getByTitle('Assistir — Frente')).toBeInTheDocument()
  expect(screen.getByTitle('Assistir — Corredor')).toBeInTheDocument()
})

it('gravação antiga, sem tipo, aparece com rótulo genérico', () => {
  setup([video('sess-antiga', null)])

  expect(screen.getByText('Vídeo da operação')).toBeInTheDocument()
})

it('lista as gravações em ordem cronológica e numera as adições', () => {
  setup([
    video('sess-retirada', 'PICKUP', 'Frente', '1700000300000'),
    video('sess-adicao-2', 'ADMIN_APPEND', 'Frente', '1700000200000'),
    video('sess-entrega', 'DELIVERY', 'Frente', '1700000000000'),
    video('sess-adicao-1', 'ADMIN_APPEND', 'Frente', '1700000100000')
  ])

  const labels = screen
    .getAllByText(/^(Entrega|Retirada|Adição pelo administrador · \dª)$/)
    .map((node) => node.textContent)

  expect(labels).toEqual([
    'Entrega',
    'Adição pelo administrador · 1ª',
    'Adição pelo administrador · 2ª',
    'Retirada'
  ])
})

it('conta as gravações por operação', () => {
  setup([
    video('sess-entrega', 'CORREIOS'),
    video('sess-adicao-1', 'ADMIN_APPEND'),
    video('sess-adicao-2', 'ADMIN_APPEND'),
    video('sess-retirada', 'PICKUP')
  ])

  expect(screen.getByText('Entrega (1)')).toBeInTheDocument()
  expect(screen.getByText('Adição (2)')).toBeInTheDocument()
  expect(screen.getByText('Retirada (1)')).toBeInTheDocument()
  expect(screen.getByText('Coleta (0)')).toBeInTheDocument()
})

it('marca a gravação de retirada em que a porta falhou', () => {
  setup(
    [
      video('sess-entrega', 'DELIVERY'),
      video('sess-retirada', 'PICKUP', 'Frente', '1700000100000')
    ],
    { failedPickupSessionId: 'sess-retirada' }
  )

  const item = screen.getByText('Retirada').closest('li') as HTMLElement
  expect(within(item).getByText('Falha ao abrir a porta')).toBeInTheDocument()
  expect(screen.getAllByText('Falha ao abrir a porta')).toHaveLength(1)
})

it('a foto da etiqueta fica junto da gravação da entrega', () => {
  setup(
    [
      video('sess-entrega', 'DELIVERY', 'Frente'),
      video('sess-retirada', 'PICKUP', 'Corredor', '1700000100000')
    ],
    { pictures: [picture] }
  )

  const item = screen.getByText('Entrega').closest('li') as HTMLElement
  expect(
    within(item).getByTitle(/Ver a foto da etiqueta/)
  ).toBeInTheDocument()
  expect(within(item).getByTitle('Assistir — Frente')).toBeInTheDocument()
})

it('sem vídeo de entrega, a foto aparece numa entrada de entrega própria', () => {
  setup([], { pictures: [picture] })

  expect(screen.getByText('Nenhum vídeo disponível')).toBeInTheDocument()
  const item = screen.getByText('Entrega').closest('li') as HTMLElement
  expect(
    within(item).getByTitle(/Ver a foto da etiqueta/)
  ).toBeInTheDocument()
})
