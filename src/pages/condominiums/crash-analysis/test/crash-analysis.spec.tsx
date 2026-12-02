/* eslint-disable @typescript-eslint/no-explicit-any */

import { MemoryRouter, Route, Routes } from 'react-router-dom'
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within
} from '@testing-library/react'
import toast from 'react-hot-toast'
import { appThemeWrapper } from '@/theme'
import type {
  ICrashCollection,
  ICrashCollectionDetail,
  ICrashFinding
} from '@/pages/condominiums/types/crash-analysis'
import CrashAnalysis from '../index'
import CrashAnalysisDetail from '../detail'

const mockNavigate = jest.fn()
const mockGetCollections = jest.fn()
const mockGetCollection = jest.fn()
const mockRequestCollection = jest.fn()
const mockReanalyze = jest.fn()
const mockDownload = jest.fn()
const mockCollectionsOptions: any[] = []

let mockCollections: ICrashCollection[] = []
let mockDetail: ICrashCollectionDetail | undefined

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

jest.mock('@/services/condominiums', () => ({
  useGetCondoModulockers: () => ({
    data: {
      data: [
        {
          serialNumber: 'A1B2C3',
          description: 'Torre A',
          isOnline: true,
          modules: [],
          mlGroup: { ownerDescription: 'Condomínio Azul' }
        }
      ]
    },
    isLoading: false
  }),
  useGetCrashCollectionsService: (_params: any, options: any) => {
    mockCollectionsOptions.push(options)
    return {
      data: {
        info: {
          total: mockCollections.length,
          size: mockCollections.length,
          offset: 0,
          limit: 12
        },
        data: mockCollections
      },
      mutate: mockGetCollections,
      isLoading: false,
      isValidating: false
    }
  },
  useGetCrashCollectionService: () => ({
    data: mockDetail,
    mutate: mockGetCollection,
    isLoading: false,
    isValidating: false
  }),
  useRequestCrashCollectionService: () => ({
    mutate: mockRequestCollection,
    isLoading: false
  }),
  useReanalyzeCrashCollectionService: () => ({
    mutate: mockReanalyze,
    isLoading: false
  }),
  useDownloadCrashArtifactService: () => ({
    mutate: mockDownload,
    isLoading: false
  })
}))

/**
 * @param overrides campos a sobrescrever na coleta padrão
 */
const collection = (
  overrides: Partial<ICrashCollection> = {}
): ICrashCollection => ({
  id: 'col-1',
  serialNumber: 'A1B2C3',
  modulockerName: 'Torre A',
  requestedBy: 'ops@easytech.com.br',
  collectionState: 'Analyzed',
  errorMessage: null,
  deviceAppVersion: '2.0.0.270',
  collectedAt: '2026-10-13T12:00:00.000Z',
  analyzedAt: '2026-10-13T12:01:00.000Z',
  artifactCount: 14,
  findingCount: 2,
  createdAt: '2026-10-13T11:59:00.000Z',
  ...overrides
})

const nativeFinding: ICrashFinding = {
  id: 'f-1',
  artifactId: 'a-1',
  category: 'native-crash',
  title: 'SIGSEGV em DeviceMngrHealtCheck::execute()',
  process: 'br.com.easytech',
  signal: 'SIGSEGV',
  occurredAt: '2026-10-09T21:05:00.000Z',
  appVersion: '2.0.0.270',
  versionSource: 'power-up-anterior',
  buildId: '7c3dfdbb',
  frames: [
    {
      index: 0,
      pc: '0033d16a',
      lib: '/data/app/br.com.easytech-1/lib/arm/libModulockerFE_armeabi-v7a.so',
      function: 'DeviceMngrHealtCheck::execute()',
      file: '/workspace/build/release/../../services/device-mngr/device-mngr-health-check.cpp',
      line: 41
    },
    {
      index: 1,
      pc: '00019e1d',
      lib: '/system/lib/libc.so',
      symbol: '__start_thread+6'
    }
  ],
  sourceFile: 'services/device-mngr/device-mngr-health-check.cpp',
  sourceLine: 41,
  snippet: {
    file: 'services/device-mngr/device-mngr-health-check.cpp',
    line: 41,
    lines: [
      { number: 40, text: '' },
      { number: 41, text: '    if(!m_ellapsed.expired())' },
      { number: 42, text: '        return;' }
    ]
  },
  symbolsStatus: 'resolvido',
  details: { faultAddr: '0x18' }
}

const frozenFinding: ICrashFinding = {
  id: 'f-2',
  category: 'ui-frozen',
  title: 'Tela congelada em qrcode-read por 31 s',
  occurredAt: '2026-10-09T21:06:00.000Z',
  appVersion: '2.0.0.270',
  frames: [],
  symbolsStatus: 'nao-se-aplica',
  details: { guiWchan: 'futex_wait' }
}

const renderAt = (path: string) =>
  render(
    appThemeWrapper(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route
            path="/condominiums/crash-analysis"
            element={<CrashAnalysis />}
          />
          <Route
            path="/condominiums/crash-analysis/:serialNumber"
            element={<CrashAnalysis />}
          />
          <Route
            path="/condominiums/crash-analysis/:serialNumber/:collectionId"
            element={<CrashAnalysisDetail />}
          />
        </Routes>
      </MemoryRouter>
    )
  )

beforeAll(() => {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
})

beforeEach(() => {
  jest.clearAllMocks()
  mockCollectionsOptions.length = 0
  mockCollections = [collection()]
  mockDetail = {
    collection: collection(),
    findings: [nativeFinding, frozenFinding],
    artifacts: [
      {
        id: 'a-1',
        kind: 'tombstone',
        name: 'tombstone_03',
        command: 'tombstone -n 100000 tombstone_03',
        ok: true,
        fileSize: 182344,
        occurredAt: '2026-10-09T21:05:00.000Z'
      },
      {
        id: 'a-2',
        kind: 'dropbox-list',
        name: 'dropbox',
        command: 'crashlog -d -l',
        ok: false,
        errorMessage: 'su: permission denied',
        fileSize: 0
      }
    ]
  }
  mockRequestCollection.mockResolvedValue(
    collection({ collectionState: 'Pending' })
  )
  mockReanalyze.mockResolvedValue(collection({ collectionState: 'Collected' }))
  mockDownload.mockResolvedValue(undefined)
})

describe('Análise de Crash — lista', () => {
  it('sem modulocker escolhido mostra o vazio e escolher navega para o serial', () => {
    renderAt('/condominiums/crash-analysis')

    expect(
      screen.getByText('Não há informações disponíveis')
    ).toBeInTheDocument()

    fireEvent.change(screen.getByTestId('select-Selecionar Modulocker'), {
      target: { value: 'A1B2C3' }
    })

    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/crash-analysis/A1B2C3'
    )
  })

  it('lista as coletas e abre a análise ao clicar', () => {
    renderAt('/condominiums/crash-analysis/A1B2C3')

    const card = screen.getByTestId('crash-collection-card')
    expect(within(card).getByText('Analisada')).toBeInTheDocument()
    expect(within(card).getByText('2.0.0.270')).toBeInTheDocument()

    fireEvent.click(within(card).getByLabelText('Ver análise'))

    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/crash-analysis/A1B2C3/col-1'
    )
  })

  it('Coletar agora pede a coleta do serial e recarrega a lista', async () => {
    renderAt('/condominiums/crash-analysis/A1B2C3')

    fireEvent.click(screen.getByText('Coletar agora'))

    await waitFor(() => expect(mockGetCollections).toHaveBeenCalled())
    expect(mockRequestCollection).toHaveBeenCalledWith('A1B2C3', undefined)
    expect(toast.success).toHaveBeenCalledWith(
      'Coleta agendada. Ela roda em segundo plano.'
    )
  })

  it('vindo do painel do self-storage, pede a coleta com o app self-storage e o leva para a análise', async () => {
    renderAt('/condominiums/crash-analysis/A1B2C3?deviceType=selfStorage')

    fireEvent.click(screen.getByText('Coletar agora'))

    await waitFor(() => expect(mockGetCollections).toHaveBeenCalled())
    expect(mockRequestCollection).toHaveBeenCalledWith('A1B2C3', 'self-storage')

    fireEvent.click(
      within(screen.getByTestId('crash-collection-card')).getByLabelText(
        'Ver análise'
      )
    )

    expect(mockNavigate).toHaveBeenCalledWith(
      '/condominiums/crash-analysis/A1B2C3/col-1?deviceType=selfStorage'
    )
  })

  it('consulta de novo a cada 5 s só enquanto há coleta em andamento', () => {
    renderAt('/condominiums/crash-analysis/A1B2C3')

    const { refreshInterval } = mockCollectionsOptions[0]

    expect(
      refreshInterval({ data: [collection({ collectionState: 'Collecting' })] })
    ).toBe(5000)
    expect(refreshInterval({ data: [collection()] })).toBe(0)
    expect(refreshInterval(undefined)).toBe(0)
  })
})

describe('Análise de Crash — detalhe', () => {
  it('mostra os achados com o recorte do fonte e a linha do crash destacada', () => {
    renderAt('/condominiums/crash-analysis/A1B2C3/col-1')

    const cards = screen.getAllByTestId('crash-finding-card')
    expect(cards).toHaveLength(2)

    const native = cards[0]
    expect(
      within(native).getByText('SIGSEGV em DeviceMngrHealtCheck::execute()')
    ).toBeInTheDocument()
    expect(within(native).getByText('Crash nativo')).toBeInTheDocument()
    expect(within(native).getByText('Fonte localizada')).toBeInTheDocument()
    expect(
      within(native).getByText(
        'services/device-mngr/device-mngr-health-check.cpp:41'
      )
    ).toBeInTheDocument()

    const highlighted = native.querySelector('[data-highlighted="true"]')
    expect(highlighted).toHaveTextContent('41')
    expect(highlighted).toHaveTextContent('if(!m_ellapsed.expired())')

    expect(within(cards[1]).getByText('Tela congelada')).toBeInTheDocument()
    expect(
      within(cards[1]).queryByText('Fonte localizada')
    ).not.toBeInTheDocument()
  })

  it('reanalisa a coleta terminada', async () => {
    renderAt('/condominiums/crash-analysis/A1B2C3/col-1')

    fireEvent.click(screen.getByText('Reanalisar'))

    await waitFor(() => expect(mockGetCollection).toHaveBeenCalled())
    expect(mockReanalyze).toHaveBeenCalledWith('col-1')
  })

  it('coleta em andamento: sem reanálise e com aviso no lugar dos achados', () => {
    mockDetail = {
      collection: collection({
        collectionState: 'Collecting',
        collectedAt: null
      }),
      findings: [],
      artifacts: []
    }

    renderAt('/condominiums/crash-analysis/A1B2C3/col-1')

    expect(screen.getByText('Reanalisar').closest('button')).toBeDisabled()
    expect(
      screen.getByText('A coleta ainda está em andamento.')
    ).toBeInTheDocument()
  })

  it('baixa o artefato bruto; o que falhou no device não tem download', () => {
    renderAt('/condominiums/crash-analysis/A1B2C3/col-1')

    const artifacts = screen.getAllByTestId('crash-artifact-card')
    expect(
      within(artifacts[1]).getByText('su: permission denied')
    ).toBeInTheDocument()
    expect(
      within(artifacts[1]).queryByLabelText('Baixar artefato')
    ).not.toBeInTheDocument()

    fireEvent.click(within(artifacts[0]).getByLabelText('Baixar artefato'))

    expect(mockDownload).toHaveBeenCalledWith(
      'a-1',
      'tombstone-tombstone_03.txt'
    )
  })
})
