/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import LegacyModulocker from '../index'
import { useServicesGetLegacyModulocker, useServicesLegacyModulocker } from '../services'
import type { ILegacyModulockerResponse } from '../../types'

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
  CustomTable: ({ data, columns, loading, renderRowAction }: any) => (
    <div data-testid="custom-table">
      {loading && <span data-testid="table-loading">Carregando...</span>}
      <span data-testid="table-row-count">{data?.length ?? 0}</span>
      {data?.map((row: any, i: number) => (
        <div key={i} data-testid={`table-row-${i}`}>
          {columns?.map((col: any, j: number) => (
            <div key={j} data-testid={`cell-${i}-${j}`}>
              {col.cell?.({
                row: { original: row },
                getValue: () => row[col.accessorKey],
              })}
            </div>
          ))}
          {renderRowAction?.({ original: row })}
        </div>
      ))}
    </div>
  ),
  RefreshButton: ({ onClick, loading }: any) => (
    <button
      data-testid="refresh-button"
      data-loading={loading}
      onClick={onClick}
    >
      Refresh
    </button>
  ),
  Search: ({ filters }: any) => (
    <div data-testid="search" data-filters={filters} />
  ),
  AddItemButton: ({ onClick }: any) => (
    <button data-testid="add-item-button" onClick={onClick}>
      Adicionar
    </button>
  ),
  TdItem: ({ attribute, value }: any) => (
    <div data-testid={`td-${attribute}`}>
      <span>{attribute}</span>
      <span>{value}</span>
    </div>
  ),
  CodeValue: ({ children }: any) => (
    <span data-testid="code-value">{children}</span>
  ),
  RowOptions: ({ items }: any) => (
    <div data-testid="row-options">
      {items.map((item: any, i: number) => (
        <button key={i} data-testid={`option-${item.label}`} onClick={item.fn}>
          {item.label}
        </button>
      ))}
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
  ModalContainer: ({ open, onClose, onConfirm, title, children, confirmText, loading }: any) =>
    open ? (
      <div data-testid="modal-add">
        <span>{title}</span>
        {children}
        <button
          data-testid="modal-add-confirm-btn"
          onClick={onConfirm}
          disabled={loading}
        >
          {confirmText}
        </button>
        <button data-testid="modal-add-close-btn" onClick={onClose}>
          Fechar
        </button>
      </div>
    ) : null,
}))

jest.mock('@/components/form', () => ({
  Input: ({ name, label, required }: any) => (
    <div>
      <label htmlFor={name}>{label}{required && ' *'}</label>
      <input data-testid={`input-${name}`} name={name} id={name} />
    </div>
  ),
}))

jest.mock('@/contexts/filters-context', () => ({
  FiltersProvider: ({ children }: any) => <div>{children}</div>,
  useListingFilters: () => ({
    activeFilters: { page: 1, limit: 10 },
  }),
}))

jest.mock('@/helpers/createTbColumns', () => ({
  createTableColumns: (cols: any) => cols,
}))

jest.mock('@/theme', () => ({
  appThemeWrapper: (children: any) => children,
  useTheme: () => ({
    theme: { border: { secondary: '#ccc' } },
  }),
}))

jest.mock('@/store/app-data.store', () => ({
  useAppDataStore: () => ({
    pages: [{ path: '/legacy/commandcenter' }],
  }),
}))

jest.mock('../services', () => ({
  useServicesGetLegacyModulocker: jest.fn(),
  useServicesLegacyModulocker: jest.fn(),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    promise: jest.fn((promise, _opts) => promise),
  },
}))

const mockGetLegacyModulocker = jest.fn()
const mockPostAddModulocker = jest.fn(() => Promise.resolve())
const mockPostConnModulocker = jest.fn(() => Promise.resolve())

const mockModulockerData: ILegacyModulockerResponse[] = [
  {
    carrier: 'Vivo',
    connIgnore: false,
    description: 'Modulocker Alpha',
    draftSettings: { id: 'ds-1', code: 'ABC123', setting: {} },
    id: '1',
    mlId: 'ML-001',
    serialNumber: 'SN-001',
    simCard: '89550000001',
  },
  {
    carrier: undefined,
    connIgnore: true,
    description: 'Modulocker Beta',
    draftSettings: { id: 'ds-2', code: 'DEF456', setting: {} },
    id: '2',
    mlId: 'ML-002',
    serialNumber: 'SN-002',
    simCard: undefined,
  },
]

const mockModulockerInfo = {
  total: 2,
  page: 1,
  limit: 10,
  totalPages: 1,
}

const renderComponent = () =>
  render(
    <BrowserRouter>{appThemeWrapper(<LegacyModulocker />)}</BrowserRouter>,
  )

beforeAll(() => {
  Object.defineProperty(window, 'innerWidth', { value: 1024, writable: true })
})

beforeEach(() => {
  jest.clearAllMocks()
  ;(useServicesGetLegacyModulocker as jest.Mock).mockReturnValue({
    modulockerData: mockModulockerData,
    modulockerInfo: mockModulockerInfo,
    getLegacyModulocker: mockGetLegacyModulocker,
    loadingModulocker: false,
  })
  ;(useServicesLegacyModulocker as jest.Mock).mockReturnValue({
    postAddModulocker: mockPostAddModulocker,
    loadingPostAddModulocker: false,
    postConnModulocker: mockPostConnModulocker,
    loadingPostConnModulocker: false,
  })
})

describe('LegacyModulocker', () => {
  describe('Renderização', () => {
    it('deve renderizar o título "Modulocker"', () => {
      renderComponent()
      const titles = screen.getAllByText('Modulocker')
      expect(titles.length).toBeGreaterThanOrEqual(1)
    })

    it('deve renderizar o campo de busca', () => {
      renderComponent()
      expect(screen.getByTestId('search')).toBeInTheDocument()
    })

    it('deve renderizar o botão de adicionar', () => {
      renderComponent()
      expect(screen.getByTestId('add-item-button')).toBeInTheDocument()
    })

    it('deve renderizar o botão de refresh', () => {
      renderComponent()
      expect(screen.getByTestId('refresh-button')).toBeInTheDocument()
    })

    it('deve renderizar a tabela', () => {
      renderComponent()
      expect(screen.getByTestId('custom-table')).toBeInTheDocument()
    })

    it('deve renderizar o menu de contexto para cada linha', () => {
      renderComponent()
      const options = screen.getAllByTestId('row-options')
      expect(options).toHaveLength(mockModulockerData.length)
    })

    it('deve renderizar as opções do menu de contexto', () => {
      renderComponent()
      expect(
        screen.getAllByTestId('option-Central de Comando'),
      ).toHaveLength(mockModulockerData.length)
      expect(
        screen.getAllByTestId('option-Painel de Controle'),
      ).toHaveLength(mockModulockerData.length)
    })

    it('deve exibir "Desativar Instalação" para modulocker ativo', () => {
      renderComponent()
      expect(
        screen.getAllByTestId('option-Desativar Instalação'),
      ).toHaveLength(1)
    })

    it('deve exibir "Ativar Instalação" para modulocker inativo', () => {
      renderComponent()
      expect(
        screen.getAllByTestId('option-Ativar Instalação'),
      ).toHaveLength(1)
    })
  })

  describe('Dados', () => {
    it('deve exibir a quantidade correta de linhas na tabela', () => {
      renderComponent()
      expect(screen.getByTestId('table-row-count').textContent).toBe('2')
    })

    it('deve exibir tabela vazia quando não há dados', () => {
      ;(useServicesGetLegacyModulocker as jest.Mock).mockReturnValue({
        modulockerData: [],
        modulockerInfo: null,
        getLegacyModulocker: mockGetLegacyModulocker,
        loadingModulocker: false,
      })
      renderComponent()
      expect(screen.getByTestId('table-row-count').textContent).toBe('0')
    })

    it('deve exibir tabela vazia quando dados são null', () => {
      ;(useServicesGetLegacyModulocker as jest.Mock).mockReturnValue({
        modulockerData: null,
        modulockerInfo: null,
        getLegacyModulocker: mockGetLegacyModulocker,
        loadingModulocker: false,
      })
      renderComponent()
      expect(screen.getByTestId('table-row-count').textContent).toBe('0')
    })

    it('deve exibir indicador de loading na tabela', () => {
      ;(useServicesGetLegacyModulocker as jest.Mock).mockReturnValue({
        modulockerData: mockModulockerData,
        modulockerInfo: mockModulockerInfo,
        getLegacyModulocker: mockGetLegacyModulocker,
        loadingModulocker: true,
      })
      renderComponent()
      expect(screen.getByTestId('table-loading')).toBeInTheDocument()
    })

    it('deve passar loading para o botão de refresh', () => {
      ;(useServicesGetLegacyModulocker as jest.Mock).mockReturnValue({
        modulockerData: mockModulockerData,
        modulockerInfo: mockModulockerInfo,
        getLegacyModulocker: mockGetLegacyModulocker,
        loadingModulocker: true,
      })
      renderComponent()
      const btn = screen.getByTestId('refresh-button')
      expect(btn.getAttribute('data-loading')).toBe('true')
    })
  })

  describe('Interações', () => {
    it('deve chamar getLegacyModulocker ao clicar no botão de refresh', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('refresh-button'))
      expect(mockGetLegacyModulocker).toHaveBeenCalledTimes(1)
    })

    it('deve abrir o modal de adicionar ao clicar no botão de adicionar', () => {
      renderComponent()
      expect(screen.queryByTestId('modal-add')).not.toBeInTheDocument()

      fireEvent.click(screen.getByTestId('add-item-button'))
      expect(screen.getByTestId('modal-add')).toBeInTheDocument()
      expect(screen.getByText('Incluir Modulocker Legado')).toBeInTheDocument()
    })

    it('deve fechar o modal de adicionar ao clicar em fechar', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('add-item-button'))
      expect(screen.getByTestId('modal-add')).toBeInTheDocument()

      fireEvent.click(screen.getByTestId('modal-add-close-btn'))
      expect(screen.queryByTestId('modal-add')).not.toBeInTheDocument()
    })

    it('deve navegar para painel de controle ao clicar na opção', () => {
      renderComponent()
      const painelButtons = screen.getAllByTestId('option-Painel de Controle')
      fireEvent.click(painelButtons[0])

      expect(mockNavigate).toHaveBeenCalledWith(
        `/legacy/modulocker/controlpanel/${mockModulockerData[0].serialNumber}`,
        { state: { from: '/' } },
      )
    })

    it('deve navegar para central de comando ao clicar na opção', () => {
      renderComponent()
      const cmdButtons = screen.getAllByTestId('option-Central de Comando')
      fireEvent.click(cmdButtons[0])

      expect(mockNavigate).toHaveBeenCalledWith(
        `/legacy/commandcenter/${mockModulockerData[0].serialNumber}`,
      )
    })

    it('deve abrir modal de confirmação ao clicar em desativar instalação', () => {
      renderComponent()
      const desativarBtn = screen.getByTestId('option-Desativar Instalação')
      fireEvent.click(desativarBtn)

      expect(screen.getByTestId('modal-confirm')).toBeInTheDocument()
      expect(
        screen.getByText('Tem certeza que deseja desativar o modulocker?'),
      ).toBeInTheDocument()
    })

    it('deve abrir modal de confirmação ao clicar em ativar instalação', () => {
      renderComponent()
      const ativarBtn = screen.getByTestId('option-Ativar Instalação')
      fireEvent.click(ativarBtn)

      expect(screen.getByTestId('modal-confirm')).toBeInTheDocument()
      expect(
        screen.getByText('Tem certeza que deseja ativar o modulocker?'),
      ).toBeInTheDocument()
    })

    it('deve fechar modal de confirmação ao clicar em fechar', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('option-Desativar Instalação'))
      expect(screen.getByTestId('modal-confirm')).toBeInTheDocument()

      fireEvent.click(screen.getByTestId('modal-close-btn'))
      expect(screen.queryByTestId('modal-confirm')).not.toBeInTheDocument()
    })

    it('deve chamar postConnModulocker ao confirmar desativação', async () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('option-Desativar Instalação'))
      fireEvent.click(screen.getByTestId('modal-confirm-btn'))

      await waitFor(() => {
        expect(mockPostConnModulocker).toHaveBeenCalledWith(
          mockModulockerData[0].serialNumber,
          'deactivate',
        )
      })
    })

    it('deve chamar postConnModulocker ao confirmar ativação', async () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('option-Ativar Instalação'))
      fireEvent.click(screen.getByTestId('modal-confirm-btn'))

      await waitFor(() => {
        expect(mockPostConnModulocker).toHaveBeenCalledWith(
          mockModulockerData[1].serialNumber,
          'activate',
        )
      })
    })
  })

  describe('Modal Adicionar', () => {
    it('deve renderizar o campo de número de série no modal', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('add-item-button'))

      expect(screen.getByTestId('input-mlSerialNumber')).toBeInTheDocument()
      expect(screen.getByText('Número de Série *')).toBeInTheDocument()
    })

    it('deve exibir o botão "Enviar" no modal', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('add-item-button'))

      expect(screen.getByText('Enviar')).toBeInTheDocument()
    })
  })
})
