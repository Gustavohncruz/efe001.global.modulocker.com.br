/* eslint-disable @typescript-eslint/no-explicit-any */

import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { useServicesCondoContext } from '@/pages/condominiums/helpers/condo-context'
import { useServicesCondoList } from '@/pages/condominiums/helpers/condo-options'
import { DashboardList } from '../list'

jest.mock('@/pages/condominiums/helpers/condo-context', () => ({
  useServicesCondoContext: jest.fn()
}))

jest.mock('@/pages/condominiums/helpers/condo-options', () => ({
  useServicesCondoList: jest.fn()
}))

jest.mock('../services', () => ({
  useServicesGetLegacyDashboardKpis: () => ({
    kpis: undefined,
    boxSizes: [],
    getKpis: jest.fn(),
    loadingKpis: false,
    refreshingKpis: false
  }),
  useServicesGetLegacyDashboardCharts: () => ({
    movement: { labels: [], series: [] },
    pickupTime: undefined,
    heatmap: undefined,
    getChart: jest.fn(),
    loadingChart: false,
    refreshingChart: false
  }),
  useServicesGetLegacyDashboardDeliveries: () => ({
    deliveries: [],
    getDeliveries: jest.fn(),
    loadingDeliveries: false,
    refreshingDeliveries: false
  }),
  useServicesGetLegacyDashboardModulockers: () => ({
    modulockerStatus: new Map()
  })
}))

jest.mock('../components', () => ({
  DeliveriesCard: () => null,
  HeatmapChart: () => null,
  KpiCardsGrid: () => null,
  LegacyTransactionsListingCta: () => null,
  ModulockerCard: () => null,
  NotDepositedCard: () => null,
  OccupancyReading: () => null,
  PickupTimeChart: () => null
}))

jest.mock('@/pages/condominiums/dashboard/components', () => ({
  BoxesAvailableCard: () => null,
  CondoDashboardSelector: ({ condoId }: any) => (
    <div data-testid="condo-dashboard-selector">{condoId}</div>
  ),
  PeriodScopeBanner: ({ condoName }: any) => (
    <div data-testid="scope">{condoName}</div>
  ),
  PeriodToggleGroup: () => null
}))

jest.mock('@/components/common', () => ({
  CardList: ({ data }: any) => (
    <div data-testid="modulockers">
      {data.map((item: any) => item.serialNumber).join(',')}
    </div>
  ),
  EmptyState: ({ message }: any) => <div>{message}</div>,
  MovementChart: () => null,
  RefreshButton: ({ onClick }: any) => (
    <button data-testid="refresh" onClick={onClick} />
  ),
  Segmented: () => null,
  SelectSheet: ({ options }: any) => (
    <div data-testid="condo-select">
      {options.map((option: any) => option.title).join(',')}
    </div>
  ),
  SkeletonCard: () => null
}))

jest.mock('@/components/wrappers-view', () => ({
  ContentWrapper: ({ contentHeader, children }: any) => (
    <div>
      <div data-testid="breadcrumbs">
        {(contentHeader.breadcrumbs ?? []).join(' › ')}
      </div>
      {children}
    </div>
  ),
  PageContent: ({ children }: any) => <div>{children}</div>
}))

const getCondos = jest.fn()
const getCondo = jest.fn()

const condo = {
  id: 'condo-1',
  name: 'RESIDENCIAL ALFA',
  modulockers: [{ id: 'ml-1', serialNumber: 'ML-1' }]
}

const setCondos = (condos: object[]) =>
  (useServicesCondoList as jest.Mock).mockReturnValue({
    condos,
    getCondos,
    loadingCondos: false,
    refreshingCondos: false
  })

const setScopedCondo = (scoped?: object) =>
  (useServicesCondoContext as jest.Mock).mockReturnValue({
    condo: scoped,
    getCondo,
    loadingCondo: false,
    refreshingCondo: false
  })

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/dashboard" element={<DashboardList />} />
        <Route path="/dashboard/:condoId" element={<DashboardList />} />
      </Routes>
    </MemoryRouter>
  )

beforeEach(() => {
  jest.clearAllMocks()
  setCondos([])
  setScopedCondo()
})

describe('DashboardList legado — condomínio da rota', () => {
  beforeEach(() => setScopedCondo(condo))

  it('não deve buscar a lista de condomínios', () => {
    renderAt('/dashboard/condo-1')

    expect(useServicesCondoList).toHaveBeenCalledWith({ enabled: false })
    expect(useServicesCondoContext).toHaveBeenCalledWith('condo-1')
    expect(screen.queryByTestId('condo-select')).not.toBeInTheDocument()
  })

  it('deve mostrar os modulockers e o nome do condomínio da rota', () => {
    renderAt('/dashboard/condo-1')

    expect(screen.getByTestId('modulockers')).toHaveTextContent('ML-1')
    expect(screen.getByTestId('scope')).toHaveTextContent('Residencial Alfa')
    expect(screen.getByTestId('breadcrumbs')).toHaveTextContent(
      'Condomínios › Residencial Alfa'
    )
  })

  it('deve recarregar só o condomínio da rota', () => {
    renderAt('/dashboard/condo-1')
    fireEvent.click(screen.getByTestId('refresh'))

    expect(getCondo).toHaveBeenCalledTimes(1)
    expect(getCondos).not.toHaveBeenCalled()
  })
})

describe('DashboardList legado — sem condomínio na rota', () => {
  beforeEach(() => setCondos([condo]))

  it('deve buscar a lista e oferecer o seletor', () => {
    renderAt('/dashboard')

    expect(useServicesCondoList).toHaveBeenCalledWith({ enabled: true })
    expect(screen.getByTestId('condo-select')).toHaveTextContent(
      'Todos os condomínios,RESIDENCIAL ALFA'
    )
    expect(
      screen.getByText('Selecione um condomínio para ver os modulockers')
    ).toBeInTheDocument()
  })

  it('deve recarregar a lista', () => {
    renderAt('/dashboard')
    fireEvent.click(screen.getByTestId('refresh'))

    expect(getCondos).toHaveBeenCalledTimes(1)
    expect(getCondo).not.toHaveBeenCalled()
  })
})

describe('DashboardList legado — acessado pelo menu', () => {
  beforeEach(() => setScopedCondo(condo))

  it('deve manter o seletor de condomínio com o cabeçalho de condomínios', () => {
    renderAt('/dashboard/condo-1?seletor')

    expect(screen.getByTestId('condo-dashboard-selector')).toHaveTextContent(
      'condo-1'
    )
    expect(screen.getByTestId('breadcrumbs')).toHaveTextContent(/^Condomínios$/)
  })

  it('não deve exibir o seletor quando aberto pelo menu de contexto', () => {
    renderAt('/dashboard/condo-1')

    expect(
      screen.queryByTestId('condo-dashboard-selector')
    ).not.toBeInTheDocument()
  })
})
