/* eslint-disable @typescript-eslint/no-explicit-any */

import { render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import type { IModemSimLine } from '../../types'
import { SimLineSection } from '../components/sim-line-section'

// O ApexCharts real precisa de layout e de SVG medido, que o jsdom nao da; o
// que se verifica aqui e o que a secao decide mostrar.
jest.mock('react-apexcharts', () => ({
  __esModule: true,
  default: ({ type }: any) => <div data-testid={`chart-${type}`} />
}))

const base: IModemSimLine = {
  configured: true,
  iccid: '89550000000000000001',
  refreshing: false,
  fetchedAt: '2026-11-11T11:10:00.000Z',
  attemptedAt: '2026-11-11T11:10:00.000Z',
  error: null,
  summary: {
    msisdn: '5511900000001',
    iccid: '89550000000000000001',
    imsi: '724060000000001',
    imei: '860000000000001',
    operator: 'VIVO',
    network: 'VIVO',
    status: 'ATIVO',
    traffic: 'Ativo',
    online: true,
    technology: '4G',
    ip: '10.0.0.1',
    simType: 'Triplo Corte',
    smsEnabled: false,
    planMb: 1000,
    planType: 'Individual',
    product: 'PLANO IOT',
    planValue: 20.75,
    consumptionMb: 14.9,
    consumptionPct: 1.49,
    balanceMb: 985.1,
    forecastMb: 224.2,
    consumptionTodayMb: 2.6,
    connectionsToday: 3,
    packetsToday: 20207,
    lastEventAt: '2026-11-11T11:07:20.000Z',
    sessionStartedAt: '2026-11-11T06:03:12.000Z',
    sessionEndedAt: null,
    activatedAt: '2024-12-03T03:00:00.000Z',
    purchasedAt: '2024-12-03T03:00:00.000Z',
    contractEndsAt: '2025-12-02T03:00:00.000Z',
    name: 'CLIENTE X',
    notes: null,
    deviceBrand: 'KAER',
    deviceModel: 'KAER KL300'
  },
  connections: [
    {
      startedAt: '2026-11-11T06:03:12.000Z',
      endedAt: null,
      duration: '05:06:26',
      trafficMb: 3.2,
      uploadKb: null,
      downloadKb: null,
      packetsReceived: null,
      packetsSent: null,
      apn: 'apn.exemplo.com.br',
      ip: '10.0.0.1',
      imei: '860000000000001',
      technology: '4G',
      endReason: null
    }
  ],
  availability: {
    onlinePct: 34.09,
    offlinePct: 65.91,
    onlineHours: 8,
    offlineHours: 16,
    totalHours: 24
  },
  cycle: [{ day: '2026-11-10', consumptionMb: 9.13, forecastMb: null }],
  cycles: [{ month: '10/2026', consumptionMb: 481, planMb: 1000, excessMb: 0 }],
  location: null
}

const show = (simLine: IModemSimLine) =>
  render(
    appThemeWrapper(
      <SimLineSection
        simLine={simLine}
        loading={false}
        validating={false}
        refetch={jest.fn()}
      />
    )
  )

describe('SimLineSection', () => {
  it('mostra o resumo, os graficos e o extrato da linha', () => {
    show(base)

    expect(screen.getByText('Online')).toBeInTheDocument()
    expect(screen.getByText('5511900000001')).toBeInTheDocument()
    expect(screen.getByText('apn.exemplo.com.br')).toBeInTheDocument()
    expect(screen.getByText('34,1%')).toBeInTheDocument()
    expect(screen.getByTestId('chart-area')).toBeInTheDocument()
    expect(screen.getByTestId('chart-bar')).toBeInTheDocument()
  })

  it('mantem a leitura anterior e avisa da falha da ultima', () => {
    show({ ...base, error: 'ICCID nao encontrado na Virtueyes' })

    expect(
      screen.getByText(/A última leitura falhou .*ICCID nao encontrado na Virtueyes/)
    ).toBeInTheDocument()
    expect(screen.getByText('5511900000001')).toBeInTheDocument()
  })

  it('diz quando a integracao nao esta configurada', () => {
    show({ ...base, configured: false, summary: null })

    expect(
      screen.getByText('Integração com a Virtueyes não configurada')
    ).toBeInTheDocument()
  })

  it('diz quando o modem nao tem linha cadastrada', () => {
    show({ ...base, iccid: null, summary: null })

    expect(screen.getByText('Modem sem ICCID cadastrado')).toBeInTheDocument()
  })

  it('marca a consulta em andamento', () => {
    show({ ...base, refreshing: true })

    expect(screen.getByText('consultando a Virtueyes…')).toBeInTheDocument()
  })
})
