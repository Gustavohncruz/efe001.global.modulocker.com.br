/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import Details from '../index'
import { useServicesGetConnectionLog } from '../services'
import type { IConnectionLogResponse } from '../../types'

const mockCondoData = {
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
}

const mockEncodedCondo = btoa(JSON.stringify(mockCondoData))

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useParams: () => ({ condominium: mockEncodedCondo }),
}))

jest.mock('@/helpers/crypto', () => ({
  deconverter: (val: string) => atob(val),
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
  CustomTable: ({ data, columns, loading }: any) => (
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
  TdItem: ({ attribute, value }: any) => (
    <div data-testid={`td-${attribute}`}>
      <span>{attribute}</span>
      <span>{typeof value === 'string' ? value : ''}</span>
    </div>
  ),
  IconTextButton: ({ label, onClick }: any) => (
    <button data-testid="icon-text-button" onClick={onClick}>
      {label}
    </button>
  ),
}))

jest.mock('../services', () => ({
  useServicesGetConnectionLog: jest.fn(),
}))

jest.mock('@/theme', () => ({
  ...jest.requireActual('@/theme'),
  useTheme: () => ({
    theme: {
      background: { primary: '#fff', secondary: '#f5f5f5' },
      border: { secondary: '#ccc' },
      text: {
        primary: '#000',
        secondary: '#666',
        opacity: '#999',
        success: '#27CE88',
        error: '#FB2C36',
      },
      decoration: '#3B82F6',
    },
  }),
}))

const mockGetConnectionLog = jest.fn()

const mockConnectionLog: IConnectionLogResponse[] = [
  {
    id: '1',
    createdAt: '2026-03-01T08:00:00',
    serialNumber: 'SN-001',
    mlId: '1001',
    isConnected: true,
    upload: true,
    download: true,
  },
  {
    id: '2',
    createdAt: '2026-03-01T10:00:00',
    serialNumber: 'SN-001',
    mlId: '1001',
    isConnected: false,
    upload: false,
    download: false,
  },
  {
    id: '3',
    createdAt: '2026-03-01T12:00:00',
    serialNumber: 'SN-001',
    mlId: '1001',
    isConnected: true,
    upload: true,
    download: true,
  },
]

const renderComponent = () =>
  render(<BrowserRouter>{appThemeWrapper(<Details />)}</BrowserRouter>)

beforeEach(() => {
  jest.clearAllMocks()
  ;(useServicesGetConnectionLog as jest.Mock).mockReturnValue({
    connectionLog: mockConnectionLog,
    loadingConnectionLog: false,
    getConnectionLog: mockGetConnectionLog,
  })
})

describe('Details', () => {
  describe('Renderização', () => {
    it('deve renderizar o título da página', () => {
      renderComponent()
      expect(screen.getByText('Detalhes')).toBeInTheDocument()
    })

    it('deve renderizar o card do condomínio', () => {
      renderComponent()
      expect(
        screen.getByTestId(`td-${mockCondoData.condo}`),
      ).toBeInTheDocument()
    })

    it('deve renderizar a tabela de histórico', () => {
      renderComponent()
      expect(screen.getByTestId('custom-table')).toBeInTheDocument()
    })

    it('deve renderizar o botão de refresh', () => {
      renderComponent()
      expect(screen.getByTestId('refresh-button')).toBeInTheDocument()
    })

    it('deve renderizar indicador de loading quando carregando', () => {
      ;(useServicesGetConnectionLog as jest.Mock).mockReturnValue({
        connectionLog: [],
        loadingConnectionLog: true,
        getConnectionLog: mockGetConnectionLog,
      })
      renderComponent()
      expect(screen.getByTestId('table-loading')).toBeInTheDocument()
    })

    it('deve renderizar a timeline de conexão', () => {
      renderComponent()
      expect(screen.getByText('Conectado')).toBeInTheDocument()
      expect(screen.getByText('Desconectado')).toBeInTheDocument()
    })

    it('deve renderizar a dica de clique na timeline', () => {
      renderComponent()
      expect(
        screen.getByText(
          'Clique em qualquer segmento da timeline para ampliar e ver detalhes',
        ),
      ).toBeInTheDocument()
    })
  })

  describe('Dados', () => {
    it('deve exibir os dados do condomínio corretamente', () => {
      renderComponent()
      const condoTd = screen.getByTestId(`td-${mockCondoData.condo}`)
      expect(condoTd).toBeInTheDocument()

      expect(
        screen.getByTestId(`td-Código: ${mockCondoData.mlId}`),
      ).toBeInTheDocument()

      expect(
        screen.getByTestId('td-Tempo de Instalação'),
      ).toBeInTheDocument()
    })

    it('deve exibir o tempo de instalação em meses', () => {
      renderComponent()
      const installTd = screen.getByTestId('td-Tempo de Instalação')
      expect(installTd.textContent).toContain('3 meses')
    })

    it('deve exibir a quantidade correta de linhas na tabela', () => {
      renderComponent()
      expect(screen.getByTestId('table-row-count').textContent).toBe('3')
    })

    it('deve exibir tabela vazia quando não há logs', () => {
      ;(useServicesGetConnectionLog as jest.Mock).mockReturnValue({
        connectionLog: [],
        loadingConnectionLog: false,
        getConnectionLog: mockGetConnectionLog,
      })
      renderComponent()
      expect(screen.getByTestId('table-row-count').textContent).toBe('0')
    })

    it('deve exibir tabela vazia quando connectionLog é null', () => {
      ;(useServicesGetConnectionLog as jest.Mock).mockReturnValue({
        connectionLog: null,
        loadingConnectionLog: false,
        getConnectionLog: mockGetConnectionLog,
      })
      renderComponent()
      expect(screen.getByTestId('table-row-count').textContent).toBe('0')
    })

    it('deve passar loading para o botão de refresh', () => {
      ;(useServicesGetConnectionLog as jest.Mock).mockReturnValue({
        connectionLog: mockConnectionLog,
        loadingConnectionLog: true,
        getConnectionLog: mockGetConnectionLog,
      })
      renderComponent()
      const btn = screen.getByTestId('refresh-button')
      expect(btn.getAttribute('data-loading')).toBe('true')
    })

    it('deve exibir os cards de resumo da timeline', () => {
      renderComponent()
      expect(screen.getByText('Tempo Online Total')).toBeInTheDocument()
      expect(screen.getByText('Tempo Offline Total')).toBeInTheDocument()
      expect(screen.getByText('Total de Mudanças')).toBeInTheDocument()
    })

    it('deve exibir o total de mudanças correto', () => {
      renderComponent()
      const totalChangesCard = screen.getByText('Total de Mudanças').closest('div')!
      expect(totalChangesCard.textContent).toContain('3')
      expect(screen.getByText('eventos registrados')).toBeInTheDocument()
    })

    it('deve exibir mensagem quando não há dados de timeline', () => {
      ;(useServicesGetConnectionLog as jest.Mock).mockReturnValue({
        connectionLog: [mockConnectionLog[0]],
        loadingConnectionLog: false,
        getConnectionLog: mockGetConnectionLog,
      })
      renderComponent()
      expect(
        screen.getByText('Sem dados de conexão disponíveis'),
      ).toBeInTheDocument()
    })
  })

  describe('Interações', () => {
    it('deve chamar getConnectionLog ao clicar no botão de refresh', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('refresh-button'))
      expect(mockGetConnectionLog).toHaveBeenCalledTimes(1)
    })
  })
})
