/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import LegacyEvents from '../index'
import { useServicesGetLegacyEvents } from '../services'
import type { ILegacyEventsResponse } from '../../types'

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
  DataViewerComponent: ({ data, fields, loading, renderRowAction }: any) => {
    const resolved = fields({ text: { opacity: '#999' } })
    return (
      <div data-testid="data-viewer">
        {loading && <span data-testid="table-loading">Carregando...</span>}
        <span data-testid="table-row-count">{data?.length ?? 0}</span>
        {data?.map((row: any, i: number) => (
          <div key={i} data-testid={`table-row-${i}`}>
            {resolved.map((field: any) => {
              const value = field.value(row, 'table')
              return (
                <div key={field.id} data-testid={`td-${field.label}`}>
                  <span>{field.label}</span>
                  <span>{value ?? '-'}</span>
                </div>
              )
            })}
            {renderRowAction?.(row)}
          </div>
        ))}
      </div>
    )
  },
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
  ),
}))

jest.mock('@/contexts/filters-context', () => ({
  FiltersProvider: ({ children }: any) => <div>{children}</div>,
  useListingFilters: () => ({
    activeFilters: { page: 1, limit: 10 },
  }),
}))

jest.mock('@/theme', () => ({
  appThemeWrapper: (children: any) => children,
  useTheme: () => ({
    theme: { border: { secondary: '#ccc' } },
    isTablet: false,
    isMobile: false,
  }),
}))

jest.mock('@/utils', () => ({
  reduceString: (str: string, len: number) => str.substring(0, len),
}))

jest.mock('../services', () => ({
  useServicesGetLegacyEvents: jest.fn(),
}))

const mockGetLegacyEvents = jest.fn()

const mockEventsData: ILegacyEventsResponse[] = [
  {
    id: 'evt-1',
    createdAt: '2026-03-10T14:30:00',
    at: '2026-03-10T14:30:00',
    notifTag: 'ALARM',
    notifCode: 'NC-001',
    tag: 5,
    message: 'Porta aberta',
    obj: '{"door": 1, "status": "open"}',
    arg: 10,
    modulocker: 'ML-Alpha',
    mcmid: 1001,
    serialNumber: 'SN-001',
  },
  {
    id: 'evt-2',
    createdAt: '2026-03-09T08:15:00',
    at: '2026-03-09T08:15:00',
    notifTag: 'INFO',
    notifCode: 'NC-002',
    tag: 3,
    message: 'Conexão estabelecida',
    obj: '',
    arg: 0,
    modulocker: 'ML-Beta',
    mcmid: 1002,
    serialNumber: 'SN-002',
  },
]

const mockEventsInfo = {
  total: 2,
  page: 1,
  limit: 10,
  totalPages: 1,
}

const renderComponent = () =>
  render(<BrowserRouter>{appThemeWrapper(<LegacyEvents />)}</BrowserRouter>)

beforeAll(() => {
  Object.defineProperty(window, 'innerWidth', { value: 1024, writable: true })
})

beforeEach(() => {
  jest.clearAllMocks()
  ;(useServicesGetLegacyEvents as jest.Mock).mockReturnValue({
    eventsData: mockEventsData,
    eventsInfo: mockEventsInfo,
    getLegacyEvents: mockGetLegacyEvents,
    loadingEvents: false,
  })
})

describe('LegacyEvents', () => {
  describe('Renderização', () => {
    it('deve renderizar o título "Eventos"', () => {
      renderComponent()
      expect(screen.getByText('Eventos')).toBeInTheDocument()
    })

    it('deve renderizar o campo de busca', () => {
      renderComponent()
      expect(screen.getByTestId('search')).toBeInTheDocument()
    })

    it('deve renderizar o botão de refresh', () => {
      renderComponent()
      expect(screen.getByTestId('refresh-button')).toBeInTheDocument()
    })

    it('deve renderizar a tabela', () => {
      renderComponent()
      expect(screen.getByTestId('data-viewer')).toBeInTheDocument()
    })

    it('deve renderizar o menu de contexto para cada linha', () => {
      renderComponent()
      const options = screen.getAllByTestId('row-options')
      expect(options).toHaveLength(mockEventsData.length)
    })

    it('deve renderizar a opção "Detalhes" no menu de contexto', () => {
      renderComponent()
      expect(screen.getAllByTestId('option-Detalhes')).toHaveLength(
        mockEventsData.length,
      )
    })
  })

  describe('Dados', () => {
    it('deve exibir a quantidade correta de linhas na tabela', () => {
      renderComponent()
      expect(screen.getByTestId('table-row-count').textContent).toBe('2')
    })

    it('deve exibir tabela vazia quando não há dados', () => {
      ;(useServicesGetLegacyEvents as jest.Mock).mockReturnValue({
        eventsData: [],
        eventsInfo: null,
        getLegacyEvents: mockGetLegacyEvents,
        loadingEvents: false,
      })
      renderComponent()
      expect(screen.getByTestId('table-row-count').textContent).toBe('0')
    })

    it('deve exibir tabela vazia quando dados são null', () => {
      ;(useServicesGetLegacyEvents as jest.Mock).mockReturnValue({
        eventsData: null,
        eventsInfo: null,
        getLegacyEvents: mockGetLegacyEvents,
        loadingEvents: false,
      })
      renderComponent()
      expect(screen.getByTestId('table-row-count').textContent).toBe('0')
    })

    it('deve exibir indicador de loading na tabela', () => {
      ;(useServicesGetLegacyEvents as jest.Mock).mockReturnValue({
        eventsData: mockEventsData,
        eventsInfo: mockEventsInfo,
        getLegacyEvents: mockGetLegacyEvents,
        loadingEvents: true,
      })
      renderComponent()
      expect(screen.getByTestId('table-loading')).toBeInTheDocument()
    })

    it('deve passar loading para o botão de refresh', () => {
      ;(useServicesGetLegacyEvents as jest.Mock).mockReturnValue({
        eventsData: mockEventsData,
        eventsInfo: mockEventsInfo,
        getLegacyEvents: mockGetLegacyEvents,
        loadingEvents: true,
      })
      renderComponent()
      const btn = screen.getByTestId('refresh-button')
      expect(btn.getAttribute('data-loading')).toBe('true')
    })

    it('deve exibir o campo "Objeto" quando obj está presente', () => {
      renderComponent()
      const objItems = screen.getAllByTestId('td-Objeto')
      expect(objItems[0].textContent).toContain('door')
    })

    it('deve exibir "-" no campo "Objeto" quando obj está vazio', () => {
      ;(useServicesGetLegacyEvents as jest.Mock).mockReturnValue({
        eventsData: [{ ...mockEventsData[1], obj: '' }],
        eventsInfo: mockEventsInfo,
        getLegacyEvents: mockGetLegacyEvents,
        loadingEvents: false,
      })
      renderComponent()
      expect(screen.getByTestId('td-Objeto').textContent).toBe('Objeto-')
    })
  })

  describe('Interações', () => {
    it('deve chamar getLegacyEvents ao clicar no botão de refresh', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('refresh-button'))
      expect(mockGetLegacyEvents).toHaveBeenCalledTimes(1)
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

    it('deve exibir dados do evento no modal de detalhes', () => {
      renderComponent()
      const detalhesButtons = screen.getAllByTestId('option-Detalhes')
      fireEvent.click(detalhesButtons[0])

      const modal = screen.getByTestId('modal-detail')
      expect(modal).toBeInTheDocument()

      expect(screen.getByTestId('modal-detail-close-btn')).toBeInTheDocument()
      expect(screen.getAllByTestId('td-Número de Série').length).toBeGreaterThanOrEqual(1)
    })

    it('deve exibir JsonViewer quando evento tem obj no modal', () => {
      renderComponent()
      const detalhesButtons = screen.getAllByTestId('option-Detalhes')
      fireEvent.click(detalhesButtons[0])

      expect(screen.getByTestId('json-viewer')).toBeInTheDocument()
    })
  })
})
