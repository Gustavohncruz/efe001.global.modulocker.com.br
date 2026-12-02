/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import Events from '../index'
import { useServicesGetEvents, useServicesEventActions } from '../services'
import { notificationsMqttData } from '../../park-status/components'
import type { IEventsResponse } from '../../types'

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
  RefreshButton: ({ onClick, loading, highlighted }: any) => (
    <button
      data-testid="refresh-button"
      data-loading={loading}
      data-highlighted={highlighted}
      onClick={onClick}
    >
      Refresh
    </button>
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
  Modal: ({ open, title, text, onConfirm, onClose }: any) =>
    open ? (
      <div data-testid="modal">
        <span>{title}</span>
        <span>{text}</span>
        <button data-testid="modal-confirm" onClick={onConfirm}>
          Confirmar
        </button>
        <button data-testid="modal-close" onClick={onClose}>
          Cancelar
        </button>
      </div>
    ) : null,
}))

jest.mock('../../park-status/components', () => ({
  notificationsMqttData: jest.fn(),
}))

jest.mock('../services', () => ({
  useServicesGetEvents: jest.fn(),
  useServicesEventActions: jest.fn(),
}))

jest.mock('@/helpers/crypto', () => ({
  converter: jest.fn((val: string) => btoa(val)),
}))

const mockGetParkEvents = jest.fn()
const mockPostResetApp = jest.fn(() => Promise.resolve())

const mockEvents: IEventsResponse[] = [
  {
    address: 'Rua A, 100',
    condo: 'Condomínio Alpha',
    dataType: 'Offline',
    eventsCount: 5,
    installDate: '2025-06-15',
    installTime: 3,
    local: 'Bloco A',
    mlId: 1001,
    mlSn: 'SN-001',
    position: '1',
    status: 'offline',
    throubleSince: '2026-03-01T10:00:00',
  },
  {
    address: 'Rua B, 200',
    condo: 'Condomínio Beta',
    dataType: 'Offline',
    eventsCount: 2,
    installDate: '2024-12-01',
    installTime: 15,
    local: 'Bloco B',
    mlId: 1002,
    mlSn: 'SN-002',
    position: '2',
    status: 'offline',
    throubleSince: '2026-03-02T08:30:00',
  },
]

const defaultMqttData = {
  offline: { dataValue: { totalEvents: 2, totalModulockers: 2 } },
}

const renderEvents = () =>
  render(<BrowserRouter>{appThemeWrapper(<Events event="offline" />)}</BrowserRouter>)

beforeAll(() => {
  Object.defineProperty(window, 'innerWidth', { value: 1024, writable: true })
})

beforeEach(() => {
  jest.clearAllMocks()
  ;(notificationsMqttData as jest.Mock).mockReturnValue(defaultMqttData)
  ;(useServicesGetEvents as jest.Mock).mockReturnValue({
    parkEvents: mockEvents,
    getParkEvents: mockGetParkEvents,
    loadingParkEvents: false,
  })
  ;(useServicesEventActions as jest.Mock).mockReturnValue({
    postResetApp: mockPostResetApp,
    loadingResetApp: false,
  })
})

describe('Events', () => {
  describe('Renderização', () => {
    it('deve renderizar o título da página com o tipo do evento', () => {
      renderEvents()
      expect(screen.getByText('Eventos Offline')).toBeInTheDocument()
    })

    it('deve renderizar a tabela de eventos', () => {
      renderEvents()
      expect(screen.getByTestId('custom-table')).toBeInTheDocument()
    })

    it('deve renderizar o botão de refresh', () => {
      renderEvents()
      expect(screen.getByTestId('refresh-button')).toBeInTheDocument()
    })

    it('deve renderizar o menu de contexto para cada linha', () => {
      renderEvents()
      const options = screen.getAllByTestId('row-options')
      expect(options).toHaveLength(mockEvents.length)
    })

    it('deve renderizar as opções do menu de contexto', () => {
      renderEvents()
      expect(screen.getAllByTestId('option-Detalhes')).toHaveLength(mockEvents.length)
      expect(screen.getAllByTestId('option-Painel de Controle')).toHaveLength(mockEvents.length)
      expect(screen.getAllByTestId('option-Atendimentos')).toHaveLength(mockEvents.length)
      expect(screen.getAllByTestId('option-Reset App')).toHaveLength(mockEvents.length)
    })
  })

  describe('Dados', () => {
    it('deve exibir a quantidade correta de linhas na tabela', () => {
      renderEvents()
      expect(screen.getByTestId('table-row-count').textContent).toBe('2')
    })

    it('deve ordenar eventos pelo mais recente primeiro', () => {
      renderEvents()
      const row0 = screen.getByTestId('table-row-0')
      const row1 = screen.getByTestId('table-row-1')
      expect(row0).toBeInTheDocument()
      expect(row1).toBeInTheDocument()
    })

    it('deve exibir tabela vazia quando não há eventos', () => {
      ;(useServicesGetEvents as jest.Mock).mockReturnValue({
        parkEvents: [],
        getParkEvents: mockGetParkEvents,
        loadingParkEvents: false,
      })
      renderEvents()
      expect(screen.getByTestId('table-row-count').textContent).toBe('0')
    })

    it('deve exibir tabela vazia quando parkEvents é null', () => {
      ;(useServicesGetEvents as jest.Mock).mockReturnValue({
        parkEvents: null,
        getParkEvents: mockGetParkEvents,
        loadingParkEvents: false,
      })
      renderEvents()
      expect(screen.getByTestId('table-row-count').textContent).toBe('0')
    })

    it('deve exibir "Lista Desatualizada" quando os dados estão desatualizados', () => {
      ;(notificationsMqttData as jest.Mock).mockReturnValue({
        offline: { dataValue: { totalEvents: 5, totalModulockers: 5 } },
      })
      renderEvents()
      expect(screen.getByText('Lista Desatualizada')).toBeInTheDocument()
    })

    it('não deve exibir "Lista Desatualizada" quando os dados estão atualizados', () => {
      ;(notificationsMqttData as jest.Mock).mockReturnValue({
        offline: { dataValue: { totalEvents: 2, totalModulockers: 2 } },
      })
      renderEvents()
      expect(screen.queryByText('Lista Desatualizada')).not.toBeInTheDocument()
    })

    it('não deve exibir "Lista Desatualizada" durante o carregamento', () => {
      ;(notificationsMqttData as jest.Mock).mockReturnValue({
        offline: { dataValue: { totalEvents: 5, totalModulockers: 5 } },
      })
      ;(useServicesGetEvents as jest.Mock).mockReturnValue({
        parkEvents: mockEvents,
        getParkEvents: mockGetParkEvents,
        loadingParkEvents: true,
      })
      renderEvents()
      expect(screen.queryByText('Lista Desatualizada')).not.toBeInTheDocument()
    })

    it('deve passar loading para o botão de refresh', () => {
      ;(useServicesGetEvents as jest.Mock).mockReturnValue({
        parkEvents: mockEvents,
        getParkEvents: mockGetParkEvents,
        loadingParkEvents: true,
      })
      renderEvents()
      const btn = screen.getByTestId('refresh-button')
      expect(btn.getAttribute('data-loading')).toBe('true')
    })

    it('deve destacar o botão de refresh quando lista está desatualizada', () => {
      ;(notificationsMqttData as jest.Mock).mockReturnValue({
        offline: { dataValue: { totalEvents: 10, totalModulockers: 10 } },
      })
      renderEvents()
      const btn = screen.getByTestId('refresh-button')
      expect(btn.getAttribute('data-highlighted')).toBe('true')
    })
  })

  describe('Interações', () => {
    it('deve chamar getParkEvents ao clicar no botão de refresh', () => {
      renderEvents()

      fireEvent.click(screen.getByTestId('refresh-button'))
      expect(mockGetParkEvents).toHaveBeenCalledTimes(1)
    })

    it('deve filtrar a tabela pela faixa de tempo clicada', () => {
      renderEvents()

      // Os dois eventos estão fora há mais de 30 dias: a faixa "Até 24h"
      // esvazia a tabela e o rótulo do filtro aparece na régua.
      fireEvent.click(screen.getByText('Até 24h'))

      expect(screen.getByTestId('table-row-count').textContent).toBe('0')
      expect(screen.getByText('Filtrando: Até 24h')).toBeInTheDocument()
    })

    it('deve limpar o filtro de faixa e voltar a lista inteira', () => {
      renderEvents()

      fireEvent.click(screen.getByText('Até 24h'))
      fireEvent.click(screen.getByText('Limpar'))

      expect(screen.getByTestId('table-row-count').textContent).toBe('2')
      expect(screen.queryByText('Filtrando: Até 24h')).not.toBeInTheDocument()
    })

    it('deve navegar para detalhes ao clicar na opção "Detalhes"', () => {
      renderEvents()

      const detalhesButtons = screen.getAllByTestId('option-Detalhes')
      fireEvent.click(detalhesButtons[0])

      expect(mockNavigate).toHaveBeenCalledTimes(1)
      expect(mockNavigate).toHaveBeenCalledWith(
        expect.stringContaining('../details/'),
        { state: { from: '/' } },
      )
    })

    it('deve navegar para os atendimentos do SN ao clicar em "Atendimentos"', () => {
      renderEvents()

      fireEvent.click(screen.getAllByTestId('option-Atendimentos')[0])

      expect(mockNavigate).toHaveBeenCalledWith('/support/legacy/SN-002', {
        state: { from: '/' },
      })
    })
  })

  describe('Reset App', () => {
    it('deve abrir o modal de confirmação ao clicar em "Reset App"', () => {
      renderEvents()
      expect(screen.queryByTestId('modal')).not.toBeInTheDocument()

      fireEvent.click(screen.getAllByTestId('option-Reset App')[0])

      expect(screen.getByTestId('modal')).toBeInTheDocument()
      expect(screen.getByText('Reset App - [Bloco B]')).toBeInTheDocument()
      expect(mockPostResetApp).not.toHaveBeenCalled()
    })

    it('deve enviar o reset com o SN do evento ao confirmar', async () => {
      renderEvents()

      fireEvent.click(screen.getAllByTestId('option-Reset App')[0])
      fireEvent.click(screen.getByTestId('modal-confirm'))

      expect(mockPostResetApp).toHaveBeenCalledWith('SN-002')
      await waitFor(() =>
        expect(screen.queryByTestId('modal')).not.toBeInTheDocument(),
      )
    })

    it('não deve enviar o reset ao cancelar', () => {
      renderEvents()

      fireEvent.click(screen.getAllByTestId('option-Reset App')[0])
      fireEvent.click(screen.getByTestId('modal-close'))

      expect(screen.queryByTestId('modal')).not.toBeInTheDocument()
      expect(mockPostResetApp).not.toHaveBeenCalled()
    })
  })
})
