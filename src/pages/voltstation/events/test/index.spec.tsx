/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import VoltstationEvents from '../index'
import { useServicesGetVoltsEvents } from '../services'
import type { IVoltsEventsResponse } from '../../types'

jest.mock('@/components/wrappers-view', () => ({
  ContentWrapper: ({ children, contentHeader }: any) => (
    <div>
      {contentHeader && <div>{contentHeader.title}</div>}
      {children}
    </div>
  ),
  PageContent: ({ children }: any) => <div>{children}</div>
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
                getValue: () => row[col.accessorKey]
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
  TdItem: ({ attribute, value }: any) => (
    <div data-testid={`td-${attribute}`}>
      <span>{attribute}</span>
      <span>{value}</span>
    </div>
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
  ModalContainer: ({ open, onClose, title, children, closeText }: any) =>
    open ? (
      <div data-testid="modal-detail">
        <span>{title}</span>
        {children}
        <button data-testid="modal-detail-close-btn" onClick={onClose}>
          {closeText}
        </button>
      </div>
    ) : null,
  JsonViewer: ({ title, data }: any) => (
    <div data-testid="json-viewer">
      <span>{title}</span>
      <span>{typeof data === 'string' ? data : JSON.stringify(data)}</span>
    </div>
  )
}))

jest.mock('@/contexts/filters-context', () => ({
  FiltersProvider: ({ children }: any) => <div>{children}</div>,
  useListingFilters: () => ({
    activeFilters: { page: 1, limit: 10 }
  })
}))

jest.mock('@/helpers/createTbColumns', () => ({
  createTableColumns: (cols: any) => cols
}))

jest.mock('@/theme', () => ({
  appThemeWrapper: (children: any) => children,
  useTheme: () => ({
    theme: { border: { secondary: '#ccc' } },
    isTablet: false,
    isMobile: false
  })
}))

jest.mock('../services', () => ({
  useServicesGetVoltsEvents: jest.fn()
}))

const mockGetVoltsEvents = jest.fn()

const mockEventsData: IVoltsEventsResponse[] = [
  {
    id: 'evt-1',
    createdAt: '2026-03-10T14:30:00',
    ocurredAt: '2026-03-10T14:30:00',
    event: 'DoorOpenned',
    args: { door: 1, status: 'open' },
    voltstations: {
      id: 'volts-1',
      serialNumber: 'SN-001',
      description: 'Estação Alpha'
    }
  },
  {
    id: 'evt-2',
    createdAt: '2026-03-09T08:15:00',
    ocurredAt: '2026-03-09T08:15:00',
    event: 'PowerUp',
    args: {},
    voltstations: {
      id: 'volts-2',
      serialNumber: 'SN-002',
      description: 'Estação Beta'
    }
  }
]

const mockEventsInfo = {
  total: 2,
  page: 1,
  limit: 10,
  totalPages: 1
}

const renderComponent = () =>
  render(
    <BrowserRouter>{appThemeWrapper(<VoltstationEvents />)}</BrowserRouter>
  )

beforeAll(() => {
  Object.defineProperty(window, 'innerWidth', { value: 1024, writable: true })
})

beforeEach(() => {
  jest.clearAllMocks()
  ;(useServicesGetVoltsEvents as jest.Mock).mockReturnValue({
    eventsData: mockEventsData,
    eventsInfo: mockEventsInfo,
    getVoltsEvents: mockGetVoltsEvents,
    loadingEvents: false
  })
})

describe('VoltstationEvents', () => {
  describe('Renderização', () => {
    it('deve renderizar o título "Eventos"', () => {
      renderComponent()
      expect(screen.getByText('Eventos')).toBeInTheDocument()
    })

    it('deve renderizar o campo de busca com os filtros de eventos', () => {
      renderComponent()
      const search = screen.getByTestId('search')
      expect(search).toBeInTheDocument()
      expect(search.getAttribute('data-filters')).toBe('VOLTS_EVENTS')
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
      expect(options).toHaveLength(mockEventsData.length)
    })

    it('deve renderizar a opção "Detalhes" no menu de contexto', () => {
      renderComponent()
      expect(screen.getAllByTestId('option-Detalhes')).toHaveLength(
        mockEventsData.length
      )
    })
  })

  describe('Dados', () => {
    it('deve exibir a quantidade correta de linhas na tabela', () => {
      renderComponent()
      expect(screen.getByTestId('table-row-count').textContent).toBe('2')
    })

    it('deve exibir tabela vazia quando não há dados', () => {
      ;(useServicesGetVoltsEvents as jest.Mock).mockReturnValue({
        eventsData: [],
        eventsInfo: null,
        getVoltsEvents: mockGetVoltsEvents,
        loadingEvents: false
      })
      renderComponent()
      expect(screen.getByTestId('table-row-count').textContent).toBe('0')
    })

    it('deve exibir tabela vazia quando dados são null', () => {
      ;(useServicesGetVoltsEvents as jest.Mock).mockReturnValue({
        eventsData: null,
        eventsInfo: null,
        getVoltsEvents: mockGetVoltsEvents,
        loadingEvents: false
      })
      renderComponent()
      expect(screen.getByTestId('table-row-count').textContent).toBe('0')
    })

    it('deve exibir indicador de loading na tabela', () => {
      ;(useServicesGetVoltsEvents as jest.Mock).mockReturnValue({
        eventsData: mockEventsData,
        eventsInfo: mockEventsInfo,
        getVoltsEvents: mockGetVoltsEvents,
        loadingEvents: true
      })
      renderComponent()
      expect(screen.getByTestId('table-loading')).toBeInTheDocument()
    })

    it('deve exibir o evento traduzido para pt-BR', () => {
      renderComponent()
      expect(screen.getByText('Porta Aberta')).toBeInTheDocument()
      expect(screen.getByText('Energizado')).toBeInTheDocument()
    })

    it('deve exibir a descrição do dispositivo', () => {
      renderComponent()
      expect(screen.getByText('Estação Alpha')).toBeInTheDocument()
      expect(screen.getByText('Estação Beta')).toBeInTheDocument()
    })
  })

  describe('Interações', () => {
    it('deve chamar getVoltsEvents ao clicar no botão de refresh', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('refresh-button'))
      expect(mockGetVoltsEvents).toHaveBeenCalledTimes(1)
    })

    it('deve abrir o modal de detalhes ao clicar em "Detalhes"', () => {
      renderComponent()
      expect(screen.queryByTestId('modal-detail')).not.toBeInTheDocument()

      const detalhesButtons = screen.getAllByTestId('option-Detalhes')
      fireEvent.click(detalhesButtons[0])

      expect(screen.getByTestId('modal-detail')).toBeInTheDocument()
      expect(screen.getByText('Detalhes do Evento')).toBeInTheDocument()
    })

    it('deve fechar o modal de detalhes ao clicar em fechar', () => {
      renderComponent()
      const detalhesButtons = screen.getAllByTestId('option-Detalhes')
      fireEvent.click(detalhesButtons[0])
      expect(screen.getByTestId('modal-detail')).toBeInTheDocument()

      fireEvent.click(screen.getByTestId('modal-detail-close-btn'))
      expect(screen.queryByTestId('modal-detail')).not.toBeInTheDocument()
    })

    it('deve exibir JsonViewer quando o evento tem args no modal', () => {
      renderComponent()
      const detalhesButtons = screen.getAllByTestId('option-Detalhes')
      fireEvent.click(detalhesButtons[0])

      expect(screen.getByTestId('json-viewer')).toBeInTheDocument()
    })

    it('não deve exibir JsonViewer quando o evento não tem args', () => {
      ;(useServicesGetVoltsEvents as jest.Mock).mockReturnValue({
        eventsData: [mockEventsData[1]],
        eventsInfo: mockEventsInfo,
        getVoltsEvents: mockGetVoltsEvents,
        loadingEvents: false
      })
      renderComponent()
      const detalhesButtons = screen.getAllByTestId('option-Detalhes')
      fireEvent.click(detalhesButtons[0])

      expect(screen.queryByTestId('json-viewer')).not.toBeInTheDocument()
    })
  })
})
