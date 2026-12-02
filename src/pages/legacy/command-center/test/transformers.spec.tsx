/* eslint-disable @typescript-eslint/no-explicit-any */

import { render, screen, act, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { appThemeWrapper } from '@/theme'
import { CommandButtons, CommandFunction } from '../transformers'
import { CommandCenterProvider } from '../context/command-center-context'

const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}))

jest.mock('@/store/app-data.store', () => {
  // O ThemeWrapper consome o store cru (`appDataStore`), não o hook agregador.
  const state = { activeTheme: 'light', setActiveTheme: jest.fn() }
  return {
    appDataStore: Object.assign(
      (selector: (s: typeof state) => unknown) => selector(state),
      { getState: () => state },
    ),
    useAppDataStore: () => ({
      pages: [
        {
          path: 'legacy/commandcenter#settings&draftsettings&resetapp&boxnormalize&querysql&listdb&clone&accesscode&carrierdata&applicationlogs&netadaptstat&copytable&carrierconnection&technicalqrcode&inspectionopen&remotepanel',
        },
      ],
      theme: {
        active: 'light',
        setActive: jest.fn(),
      },
    }),
  }
})

const mockPostResetApp = jest.fn(() => Promise.resolve())
const mockPostStatusBySerialNumber = jest.fn(() => Promise.resolve())
const mockPostNetAdaptStat = jest.fn(() => Promise.resolve())
const mockPostCopyTable = jest.fn(() => Promise.resolve())
const mockPostMenuNetwork = jest.fn(() => Promise.resolve())
const mockPostMenuSystem = jest.fn(() => Promise.resolve())
const mockPostMenuModulocker = jest.fn(() => Promise.resolve())
const mockPostResetSimCard = jest.fn(() => Promise.resolve())
const mockPostResetAndroid = jest.fn(() => Promise.resolve())
const mockDeleteForceDesconnection = jest.fn(() => Promise.resolve())
const mockDeleteRabbitUser = jest.fn(() => Promise.resolve())
const mockPostRabbitUser = jest.fn(() => Promise.resolve())
const mockPostRestoreBoxes = jest.fn(() => Promise.resolve())
const mockPostSyncMlDescription = jest.fn(() => Promise.resolve())
const mockPostLegacyLogs = jest.fn(() => Promise.resolve())
const mockPostLegacyLogsFinish = jest.fn(() => Promise.resolve())
const mockGetApkList = jest.fn(() => Promise.resolve())
const mockPostTechnicalQrCode = jest.fn(() => Promise.resolve())

jest.mock('../services', () => ({
  useServicesCommandCenter: () => ({
    postResetApp: mockPostResetApp,
    postStatusBySerialNumber: mockPostStatusBySerialNumber,
    postNetAdaptStat: mockPostNetAdaptStat,
    postCopyTable: mockPostCopyTable,
    postMenuNetwork: mockPostMenuNetwork,
    postMenuSystem: mockPostMenuSystem,
    postMenuModulocker: mockPostMenuModulocker,
    postResetSimCard: mockPostResetSimCard,
    postResetAndroid: mockPostResetAndroid,
    apkList: [],
    getApkList: mockGetApkList,
    deleteForceDesconnection: mockDeleteForceDesconnection,
    deleteRabbitUser: mockDeleteRabbitUser,
    postRabbitUser: mockPostRabbitUser,
    postRestoreBoxes: mockPostRestoreBoxes,
    postSyncMlDescription: mockPostSyncMlDescription,
    postLegacyLogs: mockPostLegacyLogs,
    postLegacyLogsFinish: mockPostLegacyLogsFinish,
    postDraftSettings: jest.fn(),
    postTechnicalQrCode: mockPostTechnicalQrCode,
  }),
}))

jest.mock('../components/functionalities/clone', () => ({
  ModalClone: ({ open }: any) =>
    open ? <div data-testid="modal-clone">Clone</div> : null,
}))

jest.mock('../components/functionalities/access-code', () => ({
  ModalAccessCode: ({ open }: any) =>
    open ? <div data-testid="modal-access-code">Access Code</div> : null,
}))

jest.mock('../components/functionalities/update-version', () => ({
  ModalUpdateVersion: ({ open }: any) =>
    open ? <div data-testid="modal-update-version">Update Version</div> : null,
}))

jest.mock('../components/functionalities/inspection-open', () => ({
  ModalInspectionOpen: ({ open }: any) =>
    open ? <div data-testid="modal-inspection-open">Inspeção</div> : null,
}))

jest.mock('../components/functionalities/technical-qrcode', () => ({
  ModalTechnicalQrCode: ({ open }: any) =>
    open ? <div data-testid="modal-technical-qrcode">QR Code Técnico</div> : null,
}))

jest.mock('../components/functionalities/remote-panel', () => ({
  RemotePanel: ({ serialNumber }: any) => (
    <div data-testid="remote-panel">{serialNumber}</div>
  ),
}))

jest.mock('../components/functionalities/query-sql', () => ({
  QuerySQLViewer: ({ serialNumber }: any) => (
    <div data-testid="query-sql">{serialNumber}</div>
  ),
}))

jest.mock('../components/functionalities/shell', () => ({
  ShellViewer: ({ serialNumber }: any) => (
    <div data-testid="shell">{serialNumber}</div>
  ),
}))

jest.mock('../components/functionalities/application-logs', () => ({
  ApplicationLogsViewer: ({ serialNumber }: any) => (
    <div data-testid="application-logs">{serialNumber}</div>
  ),
}))

jest.mock('@/components/common', () => ({
  FullScreenModal: ({ open, title, children }: any) =>
    open ? (
      <div data-testid="full-screen-modal">
        <span data-testid="full-screen-modal-title">{title}</span>
        {children}
      </div>
    ) : null,
  Modal: ({ open, title, text, onConfirm, onClose }: any) =>
    open ? (
      <div data-testid="modal">
        <span data-testid="modal-title">{title}</span>
        <span data-testid="modal-text">{text}</span>
        <button data-testid="modal-confirm" onClick={onConfirm}>
          Confirmar
        </button>
        <button data-testid="modal-close" onClick={onClose}>
          Fechar
        </button>
      </div>
    ) : null,
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    promise: jest.fn((promise, _opts) => promise),
  },
}))

// Componente auxiliar para testar CommandButtons
const CommandButtonsTestComponent = ({
  serialNumber,
}: {
  serialNumber?: string
}) => {
  const commandFunction = CommandFunction(serialNumber)
  const { filteredButtons } = CommandButtons(serialNumber, commandFunction)

  return (
    <div>
      <div data-testid="current-view">{commandFunction.currentView ?? ''}</div>
      <div data-testid="button-count">{filteredButtons.length}</div>
      {filteredButtons.map((button) => (
        <button
          key={button.id}
          data-testid={`btn-${button.id}`}
          disabled={button.disabled}
          onClick={button.fn}
        >
          {button.label}
        </button>
      ))}
      {commandFunction.modal}
    </div>
  )
}

const renderTransformers = (serialNumber?: string) =>
  render(
    <BrowserRouter>
      {appThemeWrapper(
        <CommandCenterProvider>
          <CommandButtonsTestComponent serialNumber={serialNumber} />
        </CommandCenterProvider>,
      )}
    </BrowserRouter>,
  )

beforeAll(() => {
  Object.defineProperty(window, 'innerWidth', { value: 1024, writable: true })
})

beforeEach(() => {
  jest.clearAllMocks()
})

describe('Transformers', () => {
  describe('CommandButtons', () => {
    it('deve retornar botões filtrados baseado nas permissões da página', () => {
      renderTransformers('SN-001')
      const count = Number(screen.getByTestId('button-count').textContent)
      expect(count).toBeGreaterThan(0)
    })

    it('deve retornar botões desabilitados quando não há serialNumber', () => {
      renderTransformers(undefined)
      const buttons = screen
        .getAllByRole('button')
        .filter((btn) => btn.getAttribute('data-testid')?.startsWith('btn-'))
      buttons.forEach((btn) => {
        expect(btn).toBeDisabled()
      })
    })

    it('deve retornar botões habilitados quando há serialNumber', () => {
      renderTransformers('SN-001')
      const buttons = screen
        .getAllByRole('button')
        .filter((btn) => btn.getAttribute('data-testid')?.startsWith('btn-'))
      buttons.forEach((btn) => {
        expect(btn).not.toBeDisabled()
      })
    })

    it('deve filtrar apenas os botões permitidos pela configuração da página', () => {
      renderTransformers('SN-001')
      expect(screen.getByTestId('btn-Settings')).toBeInTheDocument()
      expect(screen.getByTestId('btn-DraftSettings')).toBeInTheDocument()
      expect(screen.getByTestId('btn-QuerySQL')).toBeInTheDocument()
    })
  })

  describe('CommandFunction', () => {
    it('deve iniciar com currentView nulo', () => {
      renderTransformers('SN-001')
      expect(screen.getByTestId('current-view')).toHaveTextContent('')
    })

    it('deve navegar para o painel de controle ao clicar em Settings', () => {
      renderTransformers('SN-001')
      act(() => {
        fireEvent.click(screen.getByTestId('btn-Settings'))
      })
      expect(mockNavigate).toHaveBeenCalledWith('/legacy/controlpanel/SN-001', {
        state: { from: '/' }
      })
    })

    it('deve alternar a view DraftSettings ao clicar', () => {
      renderTransformers('SN-001')
      act(() => {
        fireEvent.click(screen.getByTestId('btn-DraftSettings'))
      })
      expect(screen.getByTestId('current-view')).toHaveTextContent(
        'DraftSettings',
      )
    })

    it('deve abrir QuerySQL no modal full ao clicar', () => {
      renderTransformers('SN-001')
      act(() => {
        fireEvent.click(screen.getByTestId('btn-QuerySQL'))
      })
      expect(screen.getByTestId('current-view')).toHaveTextContent('')
      expect(screen.getByTestId('full-screen-modal-title')).toHaveTextContent(
        'Query SQL',
      )
      expect(screen.getByTestId('query-sql')).toHaveTextContent('SN-001')
    })

    it('deve abrir ApplicationLogs no modal full e iniciar a transmissão', async () => {
      renderTransformers('SN-001')
      await act(async () => {
        fireEvent.click(screen.getByTestId('btn-ApplicationLogs'))
      })
      expect(mockPostLegacyLogs).toHaveBeenCalledWith('SN-001')
      expect(screen.getByTestId('full-screen-modal-title')).toHaveTextContent(
        'Logs de Aplicação',
      )
      expect(screen.getByTestId('application-logs')).toHaveTextContent(
        'SN-001',
      )
    })

    it('deve desativar a view ao clicar novamente', () => {
      renderTransformers('SN-001')
      act(() => {
        fireEvent.click(screen.getByTestId('btn-DraftSettings'))
      })
      expect(screen.getByTestId('current-view')).toHaveTextContent(
        'DraftSettings',
      )
      act(() => {
        fireEvent.click(screen.getByTestId('btn-DraftSettings'))
      })
      expect(screen.getByTestId('current-view')).toHaveTextContent('')
    })

    it('deve abrir modal de confirmação ao clicar em ResetApp', () => {
      renderTransformers('SN-001')
      act(() => {
        fireEvent.click(screen.getByTestId('btn-ResetApp'))
      })
      expect(screen.getByTestId('modal')).toBeInTheDocument()
      expect(screen.getByTestId('modal-title')).toHaveTextContent('Reset App')
    })

    it('deve abrir modal de clone ao clicar em Clone', () => {
      renderTransformers('SN-001')
      act(() => {
        fireEvent.click(screen.getByTestId('btn-Clone'))
      })
      expect(screen.getByTestId('modal-clone')).toBeInTheDocument()
    })

    it('deve gerar o ticket e abrir o modal ao clicar em TechnicalQrCode', async () => {
      renderTransformers('SN-001')
      await act(async () => {
        fireEvent.click(screen.getByTestId('btn-TechnicalQrCode'))
      })
      expect(mockPostTechnicalQrCode).toHaveBeenCalled()
      expect(screen.getByTestId('modal-technical-qrcode')).toBeInTheDocument()
    })

    it('deve abrir o modal de inspeção ao clicar em InspectionOpen', () => {
      renderTransformers('SN-001')
      expect(screen.queryByTestId('modal-inspection-open')).not.toBeInTheDocument()
      act(() => {
        fireEvent.click(screen.getByTestId('btn-InspectionOpen'))
      })
      expect(screen.getByTestId('modal-inspection-open')).toBeInTheDocument()
    })

    it('deve abrir o painel remoto em tela cheia sem navegar ao clicar em RemotePanel', () => {
      renderTransformers('SN-001')
      expect(screen.queryByTestId('remote-panel')).not.toBeInTheDocument()
      act(() => {
        fireEvent.click(screen.getByTestId('btn-RemotePanel'))
      })
      expect(mockNavigate).not.toHaveBeenCalled()
      expect(screen.getByTestId('full-screen-modal-title')).toHaveTextContent(
        'Painel Remoto',
      )
      expect(screen.getByTestId('remote-panel')).toHaveTextContent('SN-001')
    })

    it('deve alternar a view CarrierConnection ao clicar', () => {
      renderTransformers('SN-001')
      act(() => {
        fireEvent.click(screen.getByTestId('btn-CarrierConnection'))
      })
      expect(screen.getByTestId('current-view')).toHaveTextContent(
        'CarrierConnection',
      )
    })

    it('deve abrir modal de acesso ao clicar em AccessCode', () => {
      renderTransformers('SN-001')
      act(() => {
        fireEvent.click(screen.getByTestId('btn-AccessCode'))
      })
      expect(screen.getByTestId('modal-access-code')).toBeInTheDocument()
    })

    it('deve fechar modal de confirmação ao clicar em Fechar', () => {
      renderTransformers('SN-001')
      act(() => {
        fireEvent.click(screen.getByTestId('btn-ResetApp'))
      })
      expect(screen.getByTestId('modal')).toBeInTheDocument()
      act(() => {
        fireEvent.click(screen.getByTestId('modal-close'))
      })
      expect(screen.queryByTestId('modal')).not.toBeInTheDocument()
    })

    it('deve chamar postResetApp ao confirmar modal de Reset', async () => {
      renderTransformers('SN-001')
      act(() => {
        fireEvent.click(screen.getByTestId('btn-ResetApp'))
      })
      await act(async () => {
        fireEvent.click(screen.getByTestId('modal-confirm'))
      })
      expect(mockPostResetApp).toHaveBeenCalledWith('SN-001')
    })

    it('deve abrir modal ao clicar em CopyTable', () => {
      renderTransformers('SN-001')
      act(() => {
        fireEvent.click(screen.getByTestId('btn-CopyTable'))
      })
      expect(screen.getByTestId('modal')).toBeInTheDocument()
      expect(screen.getByTestId('modal-title')).toHaveTextContent(
        'Copiar Tabela do Modulocker',
      )
    })

    it('deve chamar postCopyTable ao confirmar copiar tabela', async () => {
      renderTransformers('SN-001')
      act(() => {
        fireEvent.click(screen.getByTestId('btn-CopyTable'))
      })
      await act(async () => {
        fireEvent.click(screen.getByTestId('modal-confirm'))
      })
      expect(mockPostCopyTable).toHaveBeenCalledWith('SN-001')
    })
  })
})
