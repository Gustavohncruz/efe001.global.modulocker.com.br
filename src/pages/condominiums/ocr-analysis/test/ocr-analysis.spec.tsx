/* eslint-disable @typescript-eslint/no-explicit-any */

import { MemoryRouter, Route, Routes } from 'react-router-dom'
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within
} from '@testing-library/react'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'
import { appThemeWrapper } from '@/theme'
import { EMPTY_SETTLE_MS } from '@/components/common/table'
import type {
  IOcrCapture,
  IOcrCaptureStats
} from '@/pages/condominiums/types/ocr-analysis'
import OcrAnalysis from '../index'

const mockNavigate = jest.fn()
const mockGetCaptures = jest.fn()
const mockGetStats = jest.fn()
const mockGetImage = jest.fn()
const mockDeleteCapture = jest.fn()
const mockDeleteOldest = jest.fn()
const mockGenerateReport = jest.fn()

let mockCaptures: IOcrCapture[] = []
let mockStats: IOcrCaptureStats | undefined

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}))

jest.mock('react-hot-toast', () => {
  const success = jest.fn()
  const error = jest.fn()
  const message = (value: any, arg: any) =>
    typeof value === 'function' ? value(arg) : value

  return {
    __esModule: true,
    default: {
      success,
      error,
      promise: (promise: Promise<any>, messages: any) =>
        promise.then(
          (result) => {
            success(message(messages.success, result))
            return result
          },
          (reason) => {
            error(message(messages.error, reason))
            throw reason
          }
        )
    }
  }
})

jest.mock('@/components/wrappers-view', () => ({
  ContentWrapper: ({ children, contentHeader }: any) => (
    <div>
      {contentHeader && <div>{contentHeader.title}</div>}
      {children}
    </div>
  ),
  PageContent: ({ children }: any) => <div>{children}</div>
}))

jest.mock('@/components/common', () => {
  const actual = jest.requireActual('@/components/common')

  return {
    ...actual,
    SelectSheet: ({ value, options, onChange, sheetTitle }: any) => (
      <select
        data-testid={`select-${sheetTitle}`}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">-</option>
        {options.map((option: any) => (
          <option key={option.value} value={option.value}>
            {option.title}
          </option>
        ))}
      </select>
    )
  }
})

const mockDevices = {
  data: {
    data: [
      {
        serialNumber: 'ML-0001',
        description: 'Torre A',
        isOnline: true,
        modules: [],
        mlGroup: { ownerDescription: 'Condomínio Azul' }
      },
      {
        serialNumber: 'ML-0002',
        description: 'Torre B',
        isOnline: false,
        modules: [],
        mlGroup: { ownerDescription: 'Condomínio Verde' }
      }
    ]
  },
  isLoading: false
}

jest.mock('@/services/condominiums', () => ({
  useGetCondoModulockers: () => mockDevices,
  useGetOcrCapturesService: () => ({
    data: {
      info: {
        total: mockCaptures.length,
        size: mockCaptures.length,
        offset: 0,
        limit: 24
      },
      data: mockCaptures
    },
    mutate: mockGetCaptures,
    isLoading: false,
    isValidating: false
  }),
  useGetOcrCaptureStatsService: () => ({
    data: mockStats,
    mutate: mockGetStats,
    isLoading: false,
    isValidating: false
  }),
  useGetOcrCaptureImageService: () => ({ mutate: mockGetImage }),
  useDeleteOcrCaptureService: () => ({
    mutate: mockDeleteCapture,
    isLoading: false
  }),
  useDeleteOldestOcrCapturesService: () => ({
    mutate: mockDeleteOldest,
    isLoading: false
  }),
  useGenerateOcrReportService: () => ({
    mutate: mockGenerateReport,
    isLoading: false
  })
}))

/**
 * @param overrides campos a sobrescrever na captura padrão
 */
const capture = (overrides: Partial<IOcrCapture> = {}): IOcrCapture => ({
  id: 'cap-1',
  serialNumber: 'ML-0001',
  modulockerName: 'Torre A',
  captureId: 'c-100',
  fileKey: 'ocr/ML-0001/c-100.jpg',
  fileSize: '120000',
  sha256: 'abc',
  text: 'JOAO DA SILVA APTO 101 BLOCO B',
  matched: true,
  confidence: 'Confident',
  readingMode: 'dirigida',
  capturedAt: '2026-09-20T13:45:10.000Z',
  createdAt: '2026-09-20T13:45:12.000Z',
  metadata: {
    schemaVersion: 1,
    captureId: 'c-100',
    capturedAt: '2026-09-20T13:45:10.000Z',
    appVersion: '2.0.0.215',
    models: { detector: 'ppocr-det-v4', recognizer: 'ppocr-rec-v4' },
    readingMode: 'dirigida',
    image: { width: 1280, height: 720, rotateCw: 90, mirror: false },
    params: {
      detectMaxSide: 960,
      recHeight: 48,
      recMaxWidth: 640,
      detectThreshold: 0.3,
      minBoxArea: 40,
      boxPadRatio: 0.1,
      boxPadRatioX: 0.2,
      lineMergeRatio: 0.5,
      minLineConfidence: 0.6
    },
    text: 'JOAO DA SILVA APTO 101 BLOCO B',
    lines: [
      {
        text: 'JOAO DA SILVA',
        confidence: 0.97,
        box: { x: 1, y: 2, w: 3, h: 4 }
      },
      {
        text: 'APTO 101 BLOCO B',
        confidence: 0.88,
        box: { x: 5, y: 6, w: 7, h: 8 }
      }
    ],
    timingsMs: {
      photo: 320,
      orient: -1,
      detect: 410,
      recognize: 980,
      ocr: 1390,
      wait: 0,
      registry: 12,
      match: 4,
      total: 1726
    },
    decision: {
      confidence: 'Confident',
      matched: true,
      unitResolved: true,
      unit: { kinds: ['Bloco', 'Apto'], values: ['B', '101'] },
      margin: null,
      candidates: [
        {
          residentId: 'r-1',
          residentName: 'João da Silva',
          unitId: 'u-1',
          unitDisplay: 'Bloco B · Apto 101',
          score: 0.91
        }
      ]
    }
  },
  ...overrides
})

const renderAt = (path: string) =>
  render(
    appThemeWrapper(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/condominiums/ocr-analysis" element={<OcrAnalysis />} />
          <Route
            path="/condominiums/ocr-analysis/:serialNumber"
            element={<OcrAnalysis />}
          />
        </Routes>
      </MemoryRouter>
    )
  )

beforeAll(() => {
  URL.revokeObjectURL = jest.fn()
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
})

beforeEach(() => {
  jest.clearAllMocks()
  mockCaptures = [capture()]
  mockStats = {
    total: 8,
    confident: 6,
    ambiguous: 1,
    notFound: 1,
    avgTotalMs: 1850
  }
  mockGetImage.mockImplementation(() => new Promise(() => undefined))
  mockGetCaptures.mockResolvedValue(undefined)
  mockGetStats.mockResolvedValue(undefined)
})

describe('seletor de Modulocker', () => {
  it('sem serial na URL mostra só o seletor, sem indicadores nem capturas', () => {
    renderAt('/condominiums/ocr-analysis')

    expect(screen.getByText('Análise OCR')).toBeInTheDocument()
    expect(
      screen.getByTestId('select-Selecionar Modulocker')
    ).toBeInTheDocument()
    expect(screen.queryByText('Indicadores')).not.toBeInTheDocument()
    expect(screen.queryByText('Capturas')).not.toBeInTheDocument()
  })

  it('escolher um Modulocker navega para a URL com o serial', () => {
    renderAt('/condominiums/ocr-analysis')

    fireEvent.change(screen.getByTestId('select-Selecionar Modulocker'), {
      target: { value: 'ML-0002' }
    })

    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/ocr-analysis/ML-0002'
    )
  })
})

describe('indicadores', () => {
  it('mostra contagens, taxa de acerto e tempo médio em segundos', () => {
    renderAt('/condominiums/ocr-analysis/ML-0001')

    const card = (label: string) =>
      screen.getByText(label).parentElement as HTMLElement

    expect(within(card('Total de capturas')).getByText('8')).toBeInTheDocument()
    expect(within(card('Acertos 100%')).getByText('6')).toBeInTheDocument()
    expect(within(card('Incertezas')).getByText('1')).toBeInTheDocument()
    expect(within(card('Falhas')).getByText('1')).toBeInTheDocument()
    expect(
      within(card('Taxa de acerto')).getByText('75,0%')
    ).toBeInTheDocument()
    expect(within(card('Tempo médio')).getByText('1,9 s')).toBeInTheDocument()
  })

  it('sem capturas e sem tempo médio mostra "—" na taxa e no tempo', () => {
    mockStats = {
      total: 0,
      confident: 0,
      ambiguous: 0,
      notFound: 0,
      avgTotalMs: null
    }
    mockCaptures = []
    renderAt('/condominiums/ocr-analysis/ML-0001')

    const card = (label: string) =>
      screen.getByText(label).parentElement as HTMLElement

    expect(within(card('Total de capturas')).getByText('0')).toBeInTheDocument()
    expect(within(card('Taxa de acerto')).getByText('—')).toBeInTheDocument()
    expect(within(card('Tempo médio')).getByText('—')).toBeInTheDocument()
  })
})

describe('lista de capturas', () => {
  it('renderiza um card por captura com texto, selo, confiança, modo e data', () => {
    mockCaptures = [
      capture(),
      capture({
        id: 'cap-2',
        captureId: 'c-101',
        text: 'CAIXA SEM NOME',
        matched: false,
        confidence: 'NotFound',
        readingMode: 'sem-layout'
      })
    ]
    renderAt('/condominiums/ocr-analysis/ML-0001')

    const cards = screen.getAllByTestId('ocr-capture-card')
    expect(cards).toHaveLength(2)

    expect(within(cards[0]).getByText('Encontrado')).toBeInTheDocument()
    expect(
      within(cards[0]).getByText('Confiança: Confiante')
    ).toBeInTheDocument()
    expect(within(cards[0]).getByText('Leitura: Dirigida')).toBeInTheDocument()
    expect(
      within(cards[0]).getByText(
        dayjs('2026-09-20T13:45:10.000Z').format('DD/MM/YYYY HH:mm:ss')
      )
    ).toBeInTheDocument()
    expect(
      within(cards[0]).getByText('JOAO DA SILVA APTO 101 BLOCO B')
    ).toBeInTheDocument()

    expect(within(cards[1]).getByText('Não encontrado')).toBeInTheDocument()
    expect(
      within(cards[1]).getByText('Confiança: Não encontrada')
    ).toBeInTheDocument()
    expect(
      within(cards[1]).getByText('Leitura: Sem layout')
    ).toBeInTheDocument()
    expect(mockGetImage).toHaveBeenCalledWith('cap-1')
    expect(mockGetImage).toHaveBeenCalledWith('cap-2')
  })

  it('sem capturas mostra o estado vazio', () => {
    jest.useFakeTimers()
    mockCaptures = []
    renderAt('/condominiums/ocr-analysis/ML-0001')
    act(() => jest.advanceTimersByTime(EMPTY_SETTLE_MS))
    jest.useRealTimers()

    expect(
      screen.getByText('Nenhuma captura de OCR para este Modulocker.')
    ).toBeInTheDocument()
    expect(screen.queryByTestId('ocr-capture-card')).not.toBeInTheDocument()
  })
})

describe('exclusão individual', () => {
  it('pede confirmação, chama o DELETE e atualiza lista e indicadores', async () => {
    mockDeleteCapture.mockResolvedValue({ id: 'cap-1', deleted: true })
    renderAt('/condominiums/ocr-analysis/ML-0001')

    fireEvent.click(screen.getByLabelText('Excluir captura'))
    expect(
      screen.getByText('Confirma a exclusão desta captura de OCR?')
    ).toBeInTheDocument()
    expect(mockDeleteCapture).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }))

    await waitFor(() => expect(mockGetStats).toHaveBeenCalled())
    expect(mockDeleteCapture).toHaveBeenCalledWith('cap-1')
    expect(mockGetCaptures).toHaveBeenCalled()
    expect(toast.success).toHaveBeenCalledWith('Captura removida com sucesso!')
  })
})

describe('excluir capturas antigas', () => {
  const openModal = () => {
    renderAt('/condominiums/ocr-analysis/ML-0001')
    fireEvent.click(
      screen.getByRole('button', { name: /Excluir capturas antigas/ })
    )
  }

  it('mostra o total atual como referência', () => {
    openModal()

    expect(
      screen.getByText(
        'Este Modulocker tem 8 capturas. As mais antigas serão excluídas primeiro.'
      )
    ).toBeInTheDocument()
  })

  it.each([
    ['0', 'Informe um valor maior ou igual a 1'],
    ['2.5', 'Informe um número inteiro']
  ])('rejeita %s sem chamar o backend', async (value, message) => {
    openModal()

    fireEvent.change(screen.getByPlaceholderText('Ex.: 10'), {
      target: { value }
    })
    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }))

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(mockDeleteOldest).not.toHaveBeenCalled()
  })

  it('exige a quantidade', async () => {
    openModal()

    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }))

    expect(await screen.findByText('Campo obrigatório')).toBeInTheDocument()
    expect(mockDeleteOldest).not.toHaveBeenCalled()
  })

  it('envia serial e quantidade, avisa quantas saíram e atualiza lista e indicadores', async () => {
    mockDeleteOldest.mockResolvedValue({ deleted: 3, failed: 0 })
    openModal()

    fireEvent.change(screen.getByPlaceholderText('Ex.: 10'), {
      target: { value: '3' }
    })
    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }))

    await waitFor(() =>
      expect(mockDeleteOldest).toHaveBeenCalledWith({
        serialNumber: 'ML-0001',
        count: 3
      })
    )
    await waitFor(() => expect(mockGetStats).toHaveBeenCalled())
    expect(mockGetCaptures).toHaveBeenCalled()
    expect(toast.success).toHaveBeenCalledWith('3 capturas excluídas.')
  })

  it('informa as falhas quando o backend não apaga todas', async () => {
    mockDeleteOldest.mockResolvedValue({ deleted: 2, failed: 1 })
    openModal()

    fireEvent.change(screen.getByPlaceholderText('Ex.: 10'), {
      target: { value: '3' }
    })
    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }))

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        '2 capturas excluídas; 1 falha ao excluir.'
      )
    )
  })
})

describe('relatório PDF', () => {
  const openModal = () => {
    renderAt('/condominiums/ocr-analysis/ML-0001')
    fireEvent.click(screen.getByRole('button', { name: /Gerar relatório PDF/ }))
  }

  it('sem capturas o botão fica desabilitado', () => {
    mockStats = {
      total: 0,
      confident: 0,
      ambiguous: 0,
      notFound: 0,
      avgTotalMs: null
    }
    renderAt('/condominiums/ocr-analysis/ML-0001')

    expect(
      screen.getByRole('button', { name: /Gerar relatório PDF/ })
    ).toBeDisabled()
  })

  it('abre já com os últimos 7 dias e avisa o limite por relatório', () => {
    openModal()

    expect(
      screen.getByText(/Máximo de 300 capturas por relatório/)
    ).toBeInTheDocument()
    expect(
      screen.getByText(dayjs().subtract(6, 'day').format('DD/MM/YYYY'))
    ).toBeInTheDocument()
    expect(screen.getByText(dayjs().format('DD/MM/YYYY'))).toBeInTheDocument()
  })

  it('envia serial e o período do início do 1º dia ao fim do último, e fecha', async () => {
    mockGenerateReport.mockResolvedValue(undefined)
    openModal()

    fireEvent.click(screen.getByRole('button', { name: 'Gerar' }))

    await waitFor(() =>
      expect(mockGenerateReport).toHaveBeenCalledWith({
        serialNumber: 'ML-0001',
        from: dayjs().subtract(6, 'day').startOf('day').toISOString(),
        to: dayjs().endOf('day').toISOString()
      })
    )
    await waitFor(() =>
      expect(
        screen.queryByText(/Máximo de 300 capturas por relatório/)
      ).not.toBeInTheDocument()
    )
  })

  it('falha no backend mantém o modal aberto', async () => {
    mockGenerateReport.mockRejectedValue(new Error('400'))
    openModal()

    fireEvent.click(screen.getByRole('button', { name: 'Gerar' }))

    await waitFor(() => expect(mockGenerateReport).toHaveBeenCalled())
    expect(screen.getByRole('button', { name: 'Gerar' })).toBeInTheDocument()
  })
})

describe('detalhe da captura: instrumentação do aparelho', () => {
  const openDetail = async () => {
    mockGetImage.mockResolvedValue('blob:captura')
    renderAt('/condominiums/ocr-analysis/ML-0001')
    fireEvent.click(screen.getByLabelText('Ver detalhes'))
    expect(await screen.findByText('Detalhe da captura')).toBeInTheDocument()
  }

  const field = (label: string) =>
    screen.getByText(label).parentElement as HTMLElement

  it('mostra o desfecho do operador, a leitura e a qualidade da foto', async () => {
    const base = capture()
    mockCaptures = [
      capture({
        metadata: {
          ...base.metadata,
          outcome: {
            action: 'confirmed',
            residentId: 'r-1',
            unitId: 'u-1',
            position: 0,
            decisionMs: 4200
          },
          ocr: {
            boxesDetected: 14,
            boxesRead: 6,
            markerFound: true,
            rejectedLines: [
              { text: 'RVA', confidence: 0.3, box: { x: 0, y: 0, w: 1, h: 1 } }
            ]
          },
          imageQuality: { sharpness: 812.4, brightness: 131.2, contrast: 48.9 }
        }
      })
    ]
    await openDetail()

    expect(within(field('Ação')).getByText('Confirmou')).toBeInTheDocument()
    expect(
      within(field('Posição escolhida')).getByText('1º da lista')
    ).toBeInTheDocument()
    expect(
      within(field('Morador escolhido')).getByText(
        'João da Silva · Bloco B · Apto 101'
      )
    ).toBeInTheDocument()
    expect(
      within(field('Tempo de decisão')).getByText('4200 ms')
    ).toBeInTheDocument()
    expect(within(field('Marcador')).getByText('Achado')).toBeInTheDocument()
    expect(
      within(field('Caixas lidas')).getByText('6 de 14')
    ).toBeInTheDocument()
    expect(
      within(field('Linhas descartadas')).getByText('1')
    ).toBeInTheDocument()
    expect(within(field('Nitidez')).getByText('812')).toBeInTheDocument()
    expect(within(field('Brilho')).getByText('131')).toBeInTheDocument()
    expect(within(field('Contraste')).getByText('49')).toBeInTheDocument()
  })

  it('captura de aparelho sem instrumentação diz que não foi informado', async () => {
    await openDetail()

    expect(screen.getAllByText('Não informado pelo aparelho.')).toHaveLength(2)
  })
})

describe('detalhe da captura', () => {
  it('exibe imagem, linhas, tempos, decisão e parâmetros', async () => {
    mockGetImage.mockResolvedValue('blob:captura')
    renderAt('/condominiums/ocr-analysis/ML-0001')

    fireEvent.click(screen.getByLabelText('Ver detalhes'))

    expect(await screen.findByText('Detalhe da captura')).toBeInTheDocument()
    await waitFor(() =>
      expect(screen.getAllByAltText('Captura c-100')).toHaveLength(2)
    )

    const field = (label: string) =>
      screen.getByText(label).parentElement as HTMLElement

    const lines = screen.getAllByTestId('ocr-line')
    expect(lines).toHaveLength(2)
    expect(within(lines[0]).getByText('JOAO DA SILVA')).toBeInTheDocument()
    expect(within(lines[0]).getByText('0,97')).toBeInTheDocument()

    expect(within(field('Foto')).getByText('320 ms')).toBeInTheDocument()
    expect(within(field('Orientação')).getByText('-')).toBeInTheDocument()
    expect(within(field('Total')).getByText('1726 ms')).toBeInTheDocument()

    expect(within(field('Margem')).getByText('-')).toBeInTheDocument()
    expect(
      within(field('Unidade (tipos)')).getByText('Bloco · Apto')
    ).toBeInTheDocument()
    expect(
      within(field('Unidade (valores)')).getByText('B · 101')
    ).toBeInTheDocument()
    expect(
      within(field('Unidade resolvida')).getByText('Sim')
    ).toBeInTheDocument()

    const candidate = screen.getByTestId('ocr-candidate')
    expect(within(candidate).getByText('João da Silva')).toBeInTheDocument()
    expect(
      within(candidate).getByText('Bloco B · Apto 101')
    ).toBeInTheDocument()
    expect(within(candidate).getByText('0,91')).toBeInTheDocument()

    expect(
      within(field('Modo de leitura')).getByText('Dirigida')
    ).toBeInTheDocument()
    expect(
      within(field('Versão do app')).getByText('2.0.0.215')
    ).toBeInTheDocument()
    expect(
      within(field('Modelo detector')).getByText('ppocr-det-v4')
    ).toBeInTheDocument()
    expect(
      within(field('Modelo reconhecedor')).getByText('ppocr-rec-v4')
    ).toBeInTheDocument()
    expect(
      within(field('Limiar detecção')).getByText('0.3')
    ).toBeInTheDocument()
    expect(
      within(field('Confiança mín. da linha')).getByText('0.6')
    ).toBeInTheDocument()
  })
})
