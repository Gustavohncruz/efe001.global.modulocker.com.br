/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import Instability from '../index'
import { useServicesGetInstability } from '../services'
import type { IInstabilityResult } from '../../types'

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
      <span>{value}</span>
    </div>
  ),
}))

jest.mock('../services', () => ({
  useServicesGetInstability: jest.fn(),
}))

jest.mock('@/theme', () => ({
  ...jest.requireActual('@/theme'),
  useTheme: () => ({
    theme: { border: { secondary: '#ccc' } },
  }),
}))

const mockGetInstabilityEvents = jest.fn()

const mockInstabilityEvents: IInstabilityResult[] = [
  {
    serialNumber: 'SN-001',
    total: '5',
    id: '1',
    updatedAt: '2026-03-01T10:00:00',
    mlId: 'ML-001',
    mlSerialNumber: 'MLSN-001',
    description: 'Condomínio Alpha',
    rabbitSynched: true,
    rabbitPwd: 'pwd1',
    connIgnore: false,
  },
  {
    serialNumber: 'SN-002',
    total: '3',
    id: '2',
    updatedAt: '2026-03-02T08:30:00',
    mlId: 'ML-002',
    mlSerialNumber: 'MLSN-002',
    description: 'Condomínio Beta',
    rabbitSynched: false,
    rabbitPwd: 'pwd2',
    connIgnore: true,
  },
]

const renderComponent = () =>
  render(
    <BrowserRouter>{appThemeWrapper(<Instability />)}</BrowserRouter>,
  )

beforeEach(() => {
  jest.clearAllMocks()
  ;(useServicesGetInstability as jest.Mock).mockReturnValue({
    instabilityEvents: mockInstabilityEvents,
    getInstabilityEvents: mockGetInstabilityEvents,
    loadingInstabilityEvents: false,
  })
})

describe('Instability', () => {
  describe('Renderização', () => {
    it('deve renderizar o título da página', () => {
      renderComponent()
      expect(screen.getByText('Eventos de Oscilação')).toBeInTheDocument()
    })

    it('deve renderizar a tabela', () => {
      renderComponent()
      expect(screen.getByTestId('custom-table')).toBeInTheDocument()
    })

    it('deve renderizar o botão de refresh', () => {
      renderComponent()
      expect(screen.getByTestId('refresh-button')).toBeInTheDocument()
    })

    it('deve renderizar indicador de loading quando carregando', () => {
      ;(useServicesGetInstability as jest.Mock).mockReturnValue({
        instabilityEvents: [],
        getInstabilityEvents: mockGetInstabilityEvents,
        loadingInstabilityEvents: true,
      })
      renderComponent()
      expect(screen.getByTestId('table-loading')).toBeInTheDocument()
    })

    it('não deve renderizar indicador de loading quando não está carregando', () => {
      renderComponent()
      expect(screen.queryByTestId('table-loading')).not.toBeInTheDocument()
    })
  })

  describe('Dados', () => {
    it('deve exibir a quantidade correta de linhas na tabela', () => {
      renderComponent()
      expect(screen.getByTestId('table-row-count').textContent).toBe('2')
    })

    it('deve ordenar eventos pelo mais recente primeiro', () => {
      renderComponent()
      const firstRow = screen.getByTestId('table-row-0')
      const secondRow = screen.getByTestId('table-row-1')
      expect(firstRow).toBeInTheDocument()
      expect(secondRow).toBeInTheDocument()

      const tdsCondominio = screen.getAllByTestId('td-Condomínio')
      expect(tdsCondominio[0].textContent).toContain('Condomínio Beta')
      expect(tdsCondominio[1].textContent).toContain('Condomínio Alpha')
    })

    it('deve exibir tabela vazia quando não há eventos', () => {
      ;(useServicesGetInstability as jest.Mock).mockReturnValue({
        instabilityEvents: [],
        getInstabilityEvents: mockGetInstabilityEvents,
        loadingInstabilityEvents: false,
      })
      renderComponent()
      expect(screen.getByTestId('table-row-count').textContent).toBe('0')
    })

    it('deve exibir tabela vazia quando instabilityEvents é null', () => {
      ;(useServicesGetInstability as jest.Mock).mockReturnValue({
        instabilityEvents: null,
        getInstabilityEvents: mockGetInstabilityEvents,
        loadingInstabilityEvents: false,
      })
      renderComponent()
      expect(screen.getByTestId('table-row-count').textContent).toBe('0')
    })

    it('deve exibir os dados de cada evento corretamente', () => {
      renderComponent()

      const tdsCondominio = screen.getAllByTestId('td-Condomínio')
      expect(tdsCondominio).toHaveLength(2)

      const tdsSerialNumber = screen.getAllByTestId('td-Número de Série')
      expect(tdsSerialNumber).toHaveLength(2)

      const tdsMlId = screen.getAllByTestId('td-Id Modulocker')
      expect(tdsMlId).toHaveLength(2)

      const tdsOscilacoes = screen.getAllByTestId('td-Oscilações')
      expect(tdsOscilacoes).toHaveLength(2)
    })

    it('deve exibir o número de série corretamente', () => {
      renderComponent()
      const tdsSerialNumber = screen.getAllByTestId('td-Número de Série')
      expect(tdsSerialNumber[0].textContent).toContain('SN-002')
      expect(tdsSerialNumber[1].textContent).toContain('SN-001')
    })

    it('deve exibir o total de oscilações corretamente', () => {
      renderComponent()
      const tdsOscilacoes = screen.getAllByTestId('td-Oscilações')
      expect(tdsOscilacoes[0].textContent).toContain('3')
      expect(tdsOscilacoes[1].textContent).toContain('5')
    })

    it('deve passar loading para o botão de refresh', () => {
      ;(useServicesGetInstability as jest.Mock).mockReturnValue({
        instabilityEvents: mockInstabilityEvents,
        getInstabilityEvents: mockGetInstabilityEvents,
        loadingInstabilityEvents: true,
      })
      renderComponent()
      const btn = screen.getByTestId('refresh-button')
      expect(btn.getAttribute('data-loading')).toBe('true')
    })
  })

  describe('Interações', () => {
    it('deve chamar getInstabilityEvents ao clicar no botão de refresh', () => {
      renderComponent()
      fireEvent.click(screen.getByTestId('refresh-button'))
      expect(mockGetInstabilityEvents).toHaveBeenCalledTimes(1)
    })
  })
})
