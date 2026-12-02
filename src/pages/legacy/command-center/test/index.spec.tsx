/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen, act } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { CommandCenterList } from '../list'
import { CommandCenterProvider } from '../context/command-center-context'

const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}))

jest.mock('@/components/wrappers-view', () => ({
  ContentWrapper: ({ children, contentHeader }: any) => (
    <div>
      {contentHeader && <div>{contentHeader.title}</div>}
      {children}
    </div>
  ),
  PageContent: ({ children }: any) => <div>{children}</div>,
}))

jest.mock('@/components/common', () => ({
  FullScreenModal: ({ open, children }: any) => (open ? children : null),
  FunctionalButton: ({ label, Icon, fn, disabled, active }: any) => (
    <button
      data-testid={`btn-${label}`}
      data-active={active}
      disabled={disabled}
      onClick={fn}
    >
      {Icon}
      {label}
    </button>
  ),
  Modal: ({ open, title, text, onConfirm, onClose }: any) =>
    open ? (
      <div data-testid="modal">
        <div data-testid="modal-title">{title}</div>
        <div data-testid="modal-text">{text}</div>
        <button data-testid="modal-confirm" onClick={onConfirm}>
          Confirmar
        </button>
        <button data-testid="modal-close" onClick={onClose}>
          Fechar
        </button>
      </div>
    ) : null,
}))

jest.mock('@/components/common/code-value', () => ({
  CodeValue: ({ children }: any) => (
    <span data-testid="code-value">{children}</span>
  ),
}))

jest.mock('../../components', () => ({
  SelectModulocker: ({ modulocker, setModulocker }: any) => (
    <div data-testid="select-modulocker">
      <span data-testid="selected-modulocker">{modulocker ?? ''}</span>
      <button
        data-testid="change-modulocker"
        onClick={() => setModulocker('SN-TEST-123', '42')}
      >
        Selecionar
      </button>
    </div>
  ),
}))

jest.mock('../components/view-components', () => ({
  ModulockerStatus: ({ sn }: any) => (
    <div data-testid="modulocker-status">{sn}</div>
  ),
}))

jest.mock('../components/functionalities', () => ({
  resolveFunctionality: (view: string | null) => {
    if (!view) return null
    return ({ serialNumber }: any) => (
      <div data-testid={`functionality-${view}`}>{serialNumber}</div>
    )
  },
}))

jest.mock('../components/functionalities/clone', () => ({
  ModalClone: ({ open }: any) =>
    open ? <div data-testid="modal-clone">Clone Modal</div> : null,
}))

jest.mock('../components/functionalities/access-code', () => ({
  ModalAccessCode: ({ open }: any) =>
    open ? <div data-testid="modal-access-code">Access Code Modal</div> : null,
}))

jest.mock('../components/functionalities/update-version', () => ({
  ModalUpdateVersion: ({ open }: any) =>
    open ? (
      <div data-testid="modal-update-version">Update Version Modal</div>
    ) : null,
}))

jest.mock('../components/functionalities/inspection-open', () => ({
  ModalInspectionOpen: ({ open }: any) =>
    open ? <div data-testid="modal-inspection-open">Inspeção</div> : null,
}))

jest.mock('../components/functionalities/technical-qrcode', () => ({
  ModalTechnicalQrCode: ({ open }: any) =>
    open ? (
      <div data-testid="modal-technical-qrcode">Technical QR Code Modal</div>
    ) : null,
}))

jest.mock('@/hooks/useMqtt', () => ({
  useMqttTopic: jest.fn(),
  useMQTT: () => ({ isConnected: false }),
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
          path: 'legacy/commandcenter#settings&draftsettings&resetapp&boxnormalize&querysql&listdb&clone&accesscode&carrierdata&applicationlogs',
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
    loadingPostDraftSettings: false,
    loadingResetApp: false,
  }),
  useServicesGetConnState: () => ({
    connState: true,
    loadingConnState: false,
  }),
  useServicesGetDraftSettings: () => ({
    draftSettings: null,
    loadingDraftSettings: false,
    getDraftSettings: jest.fn(),
  }),
  useServicesGetListDb: () => ({
    dbList: null,
    getDbList: jest.fn(),
    loadingDbList: false,
  }),
  useServicesGetConnLogs: () => ({
    connLogs: null,
    getConnLogs: jest.fn(),
    loadingConnLogs: false,
  }),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    promise: jest.fn((promise, _opts) => promise),
  },
}))

const renderCommandCenter = (serialNumber?: string) =>
  render(
    <BrowserRouter>
      {appThemeWrapper(
        <CommandCenterProvider>
          <CommandCenterList serialNumber={serialNumber} />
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

describe('CommandCenterList', () => {
  describe('Renderização', () => {
    it('deve renderizar o título da página', () => {
      renderCommandCenter()
      expect(screen.getByText('Central de Comandos')).toBeInTheDocument()
    })

    it('deve renderizar o seletor de modulocker', () => {
      renderCommandCenter()
      expect(screen.getByTestId('select-modulocker')).toBeInTheDocument()
    })

    it('não deve renderizar o status quando não há serialNumber', () => {
      renderCommandCenter()
      expect(
        screen.queryByTestId('modulocker-status'),
      ).not.toBeInTheDocument()
    })

    it('deve renderizar o status quando há serialNumber', () => {
      renderCommandCenter('SN-001')
      expect(screen.getByTestId('modulocker-status')).toBeInTheDocument()
    })

    it('deve renderizar o serial number no CodeValue quando há serialNumber', () => {
      renderCommandCenter('SN-001')
      expect(screen.getByTestId('code-value')).toHaveTextContent('SN-001')
    })

    it('deve renderizar os botões de funcionalidade filtrados quando há serialNumber', () => {
      renderCommandCenter('SN-001')
      const buttons = screen.getAllByRole('button').filter(
        (btn) => btn.getAttribute('data-testid')?.startsWith('btn-'),
      )
      expect(buttons.length).toBeGreaterThan(0)
    })

    it('deve renderizar botões desabilitados quando não há serialNumber', () => {
      renderCommandCenter()
      const buttons = screen.getAllByRole('button').filter(
        (btn) => btn.getAttribute('data-testid')?.startsWith('btn-'),
      )
      buttons.forEach((btn) => {
        expect(btn).toBeDisabled()
      })
    })
  })

  describe('Interações', () => {
    it('deve atualizar o modulocker ao selecionar um novo', async () => {
      renderCommandCenter()
      await act(async () => {
        fireEvent.click(screen.getByTestId('change-modulocker'))
      })
      expect(screen.getByTestId('modulocker-status')).toBeInTheDocument()
      expect(mockNavigate).toHaveBeenCalledWith(
        '/legacy/commandcenter/SN-TEST-123',
      )
    })

    it('deve exibir o serial number correto após selecionar modulocker', async () => {
      renderCommandCenter()
      await act(async () => {
        fireEvent.click(screen.getByTestId('change-modulocker'))
      })
      expect(screen.getByTestId('code-value')).toHaveTextContent(
        'SN-TEST-123',
      )
    })

    it('deve navegar ao trocar de serialNumber', () => {
      renderCommandCenter('SN-001')
      expect(mockNavigate).toHaveBeenCalledWith(
        '/legacy/commandcenter/SN-001',
      )
    })

    it('deve ativar a view ao clicar em um botão de funcionalidade', async () => {
      renderCommandCenter('SN-001')
      const draftBtn = screen.getByTestId('btn-Draft Settings')
      await act(async () => {
        fireEvent.click(draftBtn)
      })
      expect(draftBtn.getAttribute('data-active')).toBe('true')
    })

    it('deve desativar a view ao clicar novamente no mesmo botão', async () => {
      renderCommandCenter('SN-001')
      const draftBtn = screen.getByTestId('btn-Draft Settings')
      await act(async () => {
        fireEvent.click(draftBtn)
      })
      expect(draftBtn.getAttribute('data-active')).toBe('true')
      await act(async () => {
        fireEvent.click(draftBtn)
      })
      expect(draftBtn.getAttribute('data-active')).toBe('false')
    })
  })
})
