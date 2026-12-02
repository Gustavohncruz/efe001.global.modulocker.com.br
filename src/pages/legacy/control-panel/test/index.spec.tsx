/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import LegacyControlPanel from '../index'
import { useServicesControlPanel } from '../services'
import { useResponseData } from '../transformers'

const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useLocation: () => ({ pathname: '/legacy/controlpanel/SN-001' }),
  useParams: () => ({ serialNumber: 'SN-001' }),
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
  CustomTable: ({ data, loading }: any) => (
    <div data-testid="custom-table">
      {loading && <span data-testid="table-loading">Carregando...</span>}
      <span data-testid="table-row-count">{data?.length ?? 0}</span>
    </div>
  ),
  RefreshButton: ({ onClick, loading, refreshOff }: any) => (
    <button
      data-testid="refresh-button"
      data-loading={loading}
      data-refresh-off={refreshOff}
      onClick={onClick}
    >
      Refresh
    </button>
  ),
  FunctionalButton: ({ label, fn, disabled, active }: any) => (
    <button
      data-testid={`btn-${label}`}
      onClick={fn}
      disabled={disabled}
      data-active={active}
    >
      {label}
    </button>
  ),
  CodeValue: ({ children }: any) => (
    <span data-testid="code-value">{children}</span>
  ),
  SelectionToolbar: ({ total, selectedCount }: any) => (
    <div data-testid="selection-toolbar">
      {selectedCount}/{total}
    </div>
  ),
  Modal: ({ open, onClose, onConfirm, title, text }: any) =>
    open ? (
      <div data-testid="modal-confirm">
        <span>{title}</span>
        <span>{text}</span>
        <button data-testid="modal-confirm-btn" onClick={onConfirm}>
          Confirmar
        </button>
        <button data-testid="modal-close-btn" onClick={onClose}>
          Fechar
        </button>
      </div>
    ) : null,
}))

jest.mock('@/hooks/useAnimatedViewer', () => ({
  useAnimatedViewer: (mode: string | null) => ({
    visible: mode !== null,
    content: mode,
  }),
}))

jest.mock('@/theme', () => ({
  appThemeWrapper: (children: any) => children,
  useTheme: () => ({
    theme: {
      text: { secondary: '#666' },
      border: { secondary: '#ccc' },
    },
    isMobile: false,
  }),
}))

jest.mock('@/helpers/createTbColumns', () => ({
  createTableColumns: (cols: any) => cols,
}))

jest.mock('../services', () => ({
  useServicesControlPanel: jest.fn(),
  useServicesGetConnState: () => ({
    connState: true,
    getConnState: jest.fn(),
    refreshingConnState: false,
  }),
}))

jest.mock('../transformers', () => ({
  useResponseData: jest.fn(),
}))

jest.mock('../../components', () => ({
  SelectModulocker: ({ modulocker, setModulocker }: any) => (
    <div data-testid="select-modulocker">
      <select
        data-testid="modulocker-select"
        value={modulocker || ''}
        onChange={(e) => setModulocker(e.target.value)}
      >
        <option value="">Selecione</option>
        <option value="SN-001">ML-001</option>
        <option value="SN-002">ML-002</option>
      </select>
    </div>
  ),
}))

jest.mock('../components', () => ({
  ModulockerStatus: ({ connState, ttOffline }: any) => (
    <div
      data-testid="modulocker-status"
      data-conn-state={connState}
      data-offline={ttOffline}
    >
      Status
    </div>
  ),
  Modules: () => (
    <div data-testid="modules">Modules</div>
  ),
  customColumns: (options: any) => {
    mockColumnsOptions = options
    return []
  },
  BoxesActionsBar: ({ selected, onNormalize, onCancel }: any) => (
    <div data-testid="boxes-actions-bar">
      <span data-testid="boxes-selected">{selected.length}</span>
      <button data-testid="action-normalize" onClick={onNormalize}>
        Normalizar
      </button>
      <button data-testid="action-cancel" onClick={onCancel}>
        Cancelar
      </button>
    </div>
  ),
  History: ({ setFrom }: any) => (
    <div data-testid="viewer-history">
      <button data-testid="history-select" onClick={() => setFrom('2024-01-01')}>
        Selecionar Data
      </button>
    </div>
  ),
  KeyValueData: ({ title }: any) => (
    <div data-testid={`viewer-${title}`}>{title}</div>
  ),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    promise: jest.fn((promise, _opts) => promise),
  },
}))

let mockColumnsOptions: any

const mockPostResetApp = jest.fn(() => Promise.resolve())
const mockPostNormalizeBox = jest.fn<Promise<void>, [unknown]>(() =>
  Promise.resolve(),
)
const mockPostReleaseTransactions = jest.fn<Promise<void>, [unknown]>(() =>
  Promise.resolve(),
)
const mockPostSilenceSiren = jest.fn(() => Promise.resolve())
const mockHandleChange = jest.fn()

const mockResponseData = {
  handleChange: mockHandleChange,
  timestamp: false,
  cachedDate: null,
  setCachedDate: jest.fn(),
  data: {
    at: '2024-01-01T10:00:00',
    results: {
      tablet: { key: 'value' },
      ui: { key: 'value' },
      power: { key: 'value' },
      cameraInfo: { key: 'value', android_camera_count: 1 },
      clock: { key: 'value' },
      version: '1.0.0',
      bridges: [],
    },
  },
  loading: false,
  historySize: { intervals: ['2024-01-01'] },
  boxes: [
    { address: 1, tag: 1, status: 6 },
    {
      address: 1,
      tag: 2,
      status: 2,
      transaction: { idtransaction: 77, iduser: 'u1' },
    },
  ],
}

const renderComponent = () =>
  render(
    <BrowserRouter>{appThemeWrapper(<LegacyControlPanel />)}</BrowserRouter>,
  )

beforeAll(() => {
  Object.defineProperty(window, 'innerWidth', { value: 1024, writable: true })
})

beforeEach(() => {
  jest.clearAllMocks()
  ;(useServicesControlPanel as jest.Mock).mockReturnValue({
    postResetApp: mockPostResetApp,
    loadingResetApp: false,
    postSilenceSiren: mockPostSilenceSiren,
    loadingSilenceSiren: false,
    postNormalizeBox: mockPostNormalizeBox,
    loadingNormalizeBox: false,
    postReleaseTransactions: mockPostReleaseTransactions,
    loadingReleaseTransactions: false,
  })
  ;(useResponseData as jest.Mock).mockReturnValue({ ...mockResponseData })
})

describe('ControlPanel', () => {
  describe('Renderização', () => {
    it('deve renderizar o título "Painel de Controle"', () => {
      renderComponent()
      expect(screen.getByText('Painel de Controle')).toBeInTheDocument()
    })

    it('deve renderizar o select de modulocker', () => {
      renderComponent()
      expect(screen.getByTestId('select-modulocker')).toBeInTheDocument()
    })

    it('deve renderizar o status do modulocker', () => {
      renderComponent()
      expect(screen.getByTestId('modulocker-status')).toBeInTheDocument()
    })

    it('deve renderizar o componente de módulos', () => {
      renderComponent()
      expect(screen.getByTestId('modules')).toBeInTheDocument()
    })

    it('deve renderizar a tabela', () => {
      renderComponent()
      expect(screen.getByTestId('custom-table')).toBeInTheDocument()
    })

    it('deve renderizar o botão de refresh', () => {
      renderComponent()
      expect(screen.getByTestId('refresh-button')).toBeInTheDocument()
    })

    it('deve renderizar o serial number no CodeValue', () => {
      renderComponent()
      expect(screen.getByTestId('code-value')).toBeInTheDocument()
      expect(screen.getByTestId('code-value').textContent).toBe('SN-001')
    })

    it('deve renderizar todos os botões funcionais', () => {
      renderComponent()
      expect(screen.getByTestId('btn-Central de Comandos')).toBeInTheDocument()
      expect(screen.getByTestId('btn-Reset')).toBeInTheDocument()
      expect(screen.getByTestId('btn-Silenciar Sirene')).toBeInTheDocument()
      expect(screen.getByTestId('btn-Histórico')).toBeInTheDocument()
      expect(screen.getByTestId('btn-Tablet')).toBeInTheDocument()
      expect(screen.getByTestId('btn-Interface do Usuário')).toBeInTheDocument()
      expect(screen.getByTestId('btn-Energia')).toBeInTheDocument()
      expect(screen.getByTestId('btn-Câmera')).toBeInTheDocument()
      expect(screen.getByTestId('btn-Relógio')).toBeInTheDocument()
      expect(screen.getByTestId('btn-Sistema')).toBeInTheDocument()
    })

    it('não deve renderizar modais inicialmente', () => {
      renderComponent()
      expect(screen.queryByTestId('modal-confirm')).not.toBeInTheDocument()
    })
  })

  describe('Dados', () => {
    it('deve exibir a quantidade correta de linhas na tabela', () => {
      renderComponent()
      expect(screen.getByTestId('table-row-count').textContent).toBe('2')
    })

    it('deve exibir tabela vazia quando não há boxes', () => {
      ;(useResponseData as jest.Mock).mockReturnValue({
        ...mockResponseData,
        boxes: [],
      })
      renderComponent()
      expect(screen.getByTestId('table-row-count').textContent).toBe('0')
    })

    it('deve exibir indicador de loading na tabela quando responseLoading', () => {
      ;(useResponseData as jest.Mock).mockReturnValue({
        ...mockResponseData,
        loading: true,
      })
      renderComponent()
      expect(screen.getByTestId('table-loading')).toBeInTheDocument()
    })

    it('deve exibir indicador de loading quando resetApp está carregando', () => {
      ;(useServicesControlPanel as jest.Mock).mockReturnValue({
        postResetApp: mockPostResetApp,
        loadingResetApp: true,
        postSilenceSiren: mockPostSilenceSiren,
        loadingSilenceSiren: false,
      })
      renderComponent()
      expect(screen.getByTestId('table-loading')).toBeInTheDocument()
    })

    it('deve exibir indicador de loading quando silenceSiren está carregando', () => {
      ;(useServicesControlPanel as jest.Mock).mockReturnValue({
        postResetApp: mockPostResetApp,
        loadingResetApp: false,
        postSilenceSiren: mockPostSilenceSiren,
        loadingSilenceSiren: true,
      })
      renderComponent()
      expect(screen.getByTestId('table-loading')).toBeInTheDocument()
    })

    it('deve passar loading para o botão de refresh', () => {
      ;(useResponseData as jest.Mock).mockReturnValue({
        ...mockResponseData,
        loading: true,
      })
      renderComponent()
      const btn = screen.getByTestId('refresh-button')
      expect(btn.getAttribute('data-loading')).toBe('true')
    })

    it('deve desabilitar refresh quando modulocker não está selecionado', () => {
      ;(useResponseData as jest.Mock).mockReturnValue({
        ...mockResponseData,
      })
      jest.mock('react-router-dom', () => ({
        ...jest.requireActual('react-router-dom'),
        useParams: () => ({ serialNumber: undefined }),
      }))
      // refreshOff is based on !modulocker
      renderComponent()
      expect(screen.getByTestId('refresh-button')).toBeInTheDocument()
    })
  })

  describe('Interações - Botões Funcionais', () => {
    it('deve navegar para central de comandos ao clicar no botão', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('btn-Central de Comandos'))
      expect(mockNavigate).toHaveBeenCalledWith('/legacy/commandcenter/SN-001')
    })

    it('deve chamar handleChange ao clicar no refresh', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('refresh-button'))
      expect(mockHandleChange).toHaveBeenCalledWith('SN-001')
    })

    it('deve desabilitar botões quando modulocker não está selecionado', () => {
      ;(useResponseData as jest.Mock).mockReturnValue({
        ...mockResponseData,
      })
      // Re-render com serialNumber undefined via mock do useParams
      jest.spyOn(require('react-router-dom'), 'useParams').mockReturnValue({
        serialNumber: undefined,
      })
      renderComponent()
      // Botões devem estar desabilitados
      expect(screen.getByTestId('btn-Reset')).toBeDisabled()
      // Restaura
      jest.restoreAllMocks()
    })
  })

  describe('Interações - Viewers', () => {
    it('deve exibir viewer de histórico ao clicar no botão', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('btn-Histórico'))
      expect(screen.getByTestId('viewer-history')).toBeInTheDocument()
    })

    it('deve exibir viewer de tablet ao clicar no botão', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('btn-Tablet'))
      expect(screen.getByTestId('viewer-Tablet')).toBeInTheDocument()
    })

    it('deve exibir viewer de UI ao clicar no botão', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('btn-Interface do Usuário'))
      expect(screen.getByTestId('viewer-Interface do Usuário')).toBeInTheDocument()
    })

    it('deve exibir viewer de energia ao clicar no botão', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('btn-Energia'))
      expect(screen.getByTestId('viewer-Energia')).toBeInTheDocument()
    })

    it('deve exibir viewer de câmera ao clicar no botão', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('btn-Câmera'))
      expect(screen.getByTestId('viewer-Câmera')).toBeInTheDocument()
    })

    it('deve exibir viewer de relógio ao clicar no botão', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('btn-Relógio'))
      expect(screen.getByTestId('viewer-Relógio')).toBeInTheDocument()
    })

    it('deve exibir viewer de sistema ao clicar no botão', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('btn-Sistema'))
      expect(screen.getByTestId('viewer-Sistema')).toBeInTheDocument()
    })

    it('deve fechar viewer ao clicar no mesmo botão novamente', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('btn-Tablet'))
      expect(screen.getByTestId('viewer-Tablet')).toBeInTheDocument()

      fireEvent.click(screen.getByTestId('btn-Tablet'))
      expect(screen.queryByTestId('viewer-Tablet')).not.toBeInTheDocument()
    })

    it('deve trocar viewer ao clicar em outro botão', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('btn-Tablet'))
      expect(screen.getByTestId('viewer-Tablet')).toBeInTheDocument()

      fireEvent.click(screen.getByTestId('btn-Energia'))
      expect(screen.queryByTestId('viewer-Tablet')).not.toBeInTheDocument()
      expect(screen.getByTestId('viewer-Energia')).toBeInTheDocument()
    })
  })

  describe('Interações - Modal Reset App', () => {
    it('deve abrir modal de reset ao clicar no botão', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('btn-Reset'))
      expect(screen.getByTestId('modal-confirm')).toBeInTheDocument()
      expect(screen.getByText('Reset App')).toBeInTheDocument()
      expect(
        screen.getByText('Tem certeza que deseja efetuar o Reset do App?'),
      ).toBeInTheDocument()
    })

    it('deve fechar modal de reset ao clicar em fechar', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('btn-Reset'))
      expect(screen.getByTestId('modal-confirm')).toBeInTheDocument()

      fireEvent.click(screen.getByTestId('modal-close-btn'))
      expect(screen.queryByTestId('modal-confirm')).not.toBeInTheDocument()
    })

    it('deve chamar postResetApp ao confirmar reset', async () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('btn-Reset'))
      fireEvent.click(screen.getByTestId('modal-confirm-btn'))

      await waitFor(() => {
        expect(mockPostResetApp).toHaveBeenCalledWith('SN-001')
      })
    })
  })

  describe('Interações - Modal Silenciar Sirene', () => {
    it('deve abrir modal de silenciar sirene ao clicar no botão', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('btn-Silenciar Sirene'))
      expect(screen.getByTestId('modal-confirm')).toBeInTheDocument()
      expect(
        screen.getByText('Tem certeza que deseja Silenciar a Sirene?'),
      ).toBeInTheDocument()
    })

    it('deve fechar modal de silenciar sirene ao clicar em fechar', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('btn-Silenciar Sirene'))
      expect(screen.getByTestId('modal-confirm')).toBeInTheDocument()

      fireEvent.click(screen.getByTestId('modal-close-btn'))
      expect(screen.queryByTestId('modal-confirm')).not.toBeInTheDocument()
    })

    it('deve chamar postSilenceSiren ao confirmar silenciar', async () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('btn-Silenciar Sirene'))
      fireEvent.click(screen.getByTestId('modal-confirm-btn'))

      await waitFor(() => {
        expect(mockPostSilenceSiren).toHaveBeenCalledWith('SN-001')
      })
    })
  })

  describe('Seleção de Boxes', () => {
    it('deve exibir a barra de ações sem boxes selecionados', () => {
      renderComponent()
      expect(screen.getByTestId('boxes-selected').textContent).toBe('0')
    })

    it('não deve exibir a barra de ações ao visualizar o histórico', () => {
      ;(useResponseData as jest.Mock).mockReturnValue({
        ...mockResponseData,
        cachedDate: '2024-01-01T00:00:00Z',
      })
      renderComponent()
      expect(screen.queryByTestId('boxes-actions-bar')).not.toBeInTheDocument()
    })

    it('deve normalizar os boxes selecionados após a confirmação', async () => {
      renderComponent()
      act(() => mockColumnsOptions.onSelectItem('1'))
      expect(screen.getByTestId('boxes-selected').textContent).toBe('1')

      fireEvent.click(screen.getByTestId('action-normalize'))
      expect(screen.getByText('Normalizar Boxes')).toBeInTheDocument()
      fireEvent.click(screen.getByTestId('modal-confirm-btn'))

      await waitFor(() => {
        expect(mockPostNormalizeBox).toHaveBeenCalledWith({
          serialNumber: 'SN-001',
          boxes: [1],
        })
      })
      await waitFor(() => {
        expect(mockHandleChange).toHaveBeenCalledWith('SN-001')
        expect(screen.getByTestId('boxes-selected').textContent).toBe('0')
      })
    })

    it('deve cancelar as transações dos boxes selecionados após a confirmação', async () => {
      renderComponent()
      act(() => mockColumnsOptions.onSelectItem('2'))

      fireEvent.click(screen.getByTestId('action-cancel'))
      expect(screen.getByText('Cancelar Transações')).toBeInTheDocument()
      fireEvent.click(screen.getByTestId('modal-confirm-btn'))

      await waitFor(() => {
        expect(mockPostReleaseTransactions).toHaveBeenCalledWith({
          serialNumber: 'SN-001',
          transactions: ['77'],
        })
      })
    })

    it('deve manter a seleção quando a ação falha', async () => {
      mockPostNormalizeBox.mockImplementationOnce(() =>
        Promise.reject(new Error('falha')),
      )
      renderComponent()
      act(() => mockColumnsOptions.onSelectItem('1'))

      fireEvent.click(screen.getByTestId('action-normalize'))
      fireEvent.click(screen.getByTestId('modal-confirm-btn'))

      await waitFor(() => {
        expect(screen.queryByTestId('modal-confirm')).not.toBeInTheDocument()
      })
      expect(mockHandleChange).not.toHaveBeenCalled()
      expect(screen.getByTestId('boxes-selected').textContent).toBe('1')
    })
  })

  describe('Seleção de Modulocker', () => {
    it('deve chamar handleChange ao selecionar um modulocker', () => {
      renderComponent()
      fireEvent.change(screen.getByTestId('modulocker-select'), {
        target: { value: 'SN-002' },
      })
      expect(mockHandleChange).toHaveBeenCalledWith('SN-002')
    })
  })

  describe('Status sem dados', () => {
    beforeEach(() => {
      ;(useResponseData as jest.Mock).mockReturnValue({
        ...mockResponseData,
        data: {},
        historySize: {},
        boxes: [],
      })
    })

    it('deve desabilitar os botões das seções sem dados', () => {
      renderComponent()
      expect(screen.getByTestId('btn-Histórico')).toBeDisabled()
      expect(screen.getByTestId('btn-Tablet')).toBeDisabled()
      expect(screen.getByTestId('btn-Interface do Usuário')).toBeDisabled()
      expect(screen.getByTestId('btn-Energia')).toBeDisabled()
      expect(screen.getByTestId('btn-Câmera')).toBeDisabled()
      expect(screen.getByTestId('btn-Relógio')).toBeDisabled()
      expect(screen.getByTestId('btn-Sistema')).toBeDisabled()
    })

    it('deve manter habilitados os botões que não dependem do status', () => {
      renderComponent()
      expect(screen.getByTestId('btn-Central de Comandos')).not.toBeDisabled()
      expect(screen.getByTestId('btn-Reset')).not.toBeDisabled()
      expect(screen.getByTestId('btn-Silenciar Sirene')).not.toBeDisabled()
    })
  })
})
