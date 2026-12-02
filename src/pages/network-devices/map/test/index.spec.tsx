/* eslint-disable @typescript-eslint/no-explicit-any */

import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import NetworkDevicesMap from '../index'
import { useServicesSites } from '../../sites/services'
import { useServicesAllModems } from '../../modems/services'

jest.mock('@/components/wrappers-view', () => ({
  ContentWrapper: ({ children }: any) => <div>{children}</div>,
  PageContent: ({ children }: any) => <div>{children}</div>
}))

// O Leaflet real precisa de layout e de canvas, que o jsdom nao da. O que este
// teste verifica e o filtro da busca -- quais pontos chegam ao mapa --, entao
// os componentes viram casca e o conteudo do popup fica visivel direto.
jest.mock('react-leaflet', () => ({
  MapContainer: ({ children }: any) => <div>{children}</div>,
  TileLayer: () => null,
  Marker: ({ children }: any) => <div>{children}</div>,
  Circle: ({ children }: any) => <div>{children}</div>,
  Popup: ({ children }: any) => <div>{children}</div>,
  useMap: () => ({ fitBounds: jest.fn(), setView: jest.fn() })
}))

jest.mock('leaflet', () => ({ latLngBounds: jest.fn(), divIcon: jest.fn() }))
jest.mock('leaflet/dist/leaflet.css', () => ({}), { virtual: true })

jest.mock('../../sites/services', () => ({ useServicesSites: jest.fn() }))
jest.mock('../../modems/services', () => ({ useServicesAllModems: jest.fn() }))

const site = {
  id: 'site-1',
  name: 'Loja Centro',
  address: 'Rua das Flores, 100',
  latitude: '-30.0346',
  longitude: '-51.2177'
}

const noLocal = {
  id: 'modem-1',
  siteId: 'site-1',
  serialNumber: 'MD4000SX-000001',
  description: 'Caixa 1',
  ssid: 'Modulocker_1',
  line: null,
  presence: { online: true },
  location: null
}

const porCelula = {
  id: 'modem-2',
  siteId: null,
  serialNumber: 'MD4000SX-000002',
  description: 'Sem local',
  ssid: 'Modulocker_2',
  line: null,
  presence: { online: false },
  location: { latitude: -23.55, longitude: -46.63, accuracyM: 1200, source: 'opencellid', at: null }
}

const renderMap = () =>
  render(<BrowserRouter>{appThemeWrapper(<NetworkDevicesMap />)}</BrowserRouter>)

const buscar = (termo: string) =>
  fireEvent.change(screen.getByPlaceholderText(/Buscar por s/i), {
    target: { value: termo }
  })

describe('NetworkDevicesMap', () => {

  beforeEach(() => {
    (useServicesSites as jest.Mock).mockReturnValue({ sites: [site], isLoading: false });
    (useServicesAllModems as jest.Mock).mockReturnValue({
      modems: [noLocal, porCelula],
      loadingModems: false
    })
  })

  it('mostra os dois modens quando nao ha busca', () => {

    renderMap()

    expect(screen.getAllByText('MD4000SX-000001').length).toBeGreaterThan(0)
    expect(screen.getAllByText('MD4000SX-000002').length).toBeGreaterThan(0)
  })

  it('filtra por numero de serie', () => {

    renderMap()
    buscar('000002')

    expect(screen.queryByText('MD4000SX-000001')).not.toBeInTheDocument()
    expect(screen.getAllByText('MD4000SX-000002').length).toBeGreaterThan(0)
  })

  it('busca pelo nome do local, que e como a operacao pensa', () => {

    renderMap()
    buscar('loja centro')

    expect(screen.getAllByText('MD4000SX-000001').length).toBeGreaterThan(0)
    expect(screen.queryByText('MD4000SX-000002')).not.toBeInTheDocument()
  })

  it('acha o modem posicionado pela celula, que nao tem local', () => {

    renderMap()
    buscar('sem local')

    expect(screen.getAllByText('MD4000SX-000002').length).toBeGreaterThan(0)
    expect(screen.getByText(/Posição aproximada pela célula/)).toBeInTheDocument()
  })

  it('avisa quando a busca nao acha ninguem no mapa', () => {

    renderMap()
    buscar('MD4000SX-999999')

    expect(screen.queryByText('MD4000SX-000001')).not.toBeInTheDocument()
    expect(screen.getByText(/Nenhum modem no mapa para essa busca/)).toBeInTheDocument()
  })
})
