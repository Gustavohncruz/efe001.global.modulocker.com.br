/* eslint-disable @typescript-eslint/no-explicit-any */

import { render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import type { IModemLiveStatus } from '../../types'
import { LiveStatusSection } from '../components/live-status-section'
import { UsageSection } from '../components/usage-section'
import { useServicesModemUsage } from '../services'

// O ApexCharts real precisa de layout e de SVG medido, que o jsdom nao da.
jest.mock('react-apexcharts', () => ({
  __esModule: true,
  default: ({ type }: any) => <div data-testid={`chart-${type}`} />
}))

jest.mock('../services', () => ({ useServicesModemUsage: jest.fn() }))

const online: IModemLiveStatus = {
  reachable: true,
  readAt: '2026-11-11T12:41:12.000Z',
  durationMs: 1800,
  errors: {},
  radio: { technology: 'LTE', band: 'Banda7-2600MHz', signalPct: 77, dbm: -75 },
  sim: { operator: 'VIVO', state: '0', msisdn: '5511900000001' },
  wan: {
    ip: '10.160.198.232',
    gateway: '10.160.198.232',
    netmask: '255.255.255.0',
    dns: ['200.169.119.222'],
    uptime: '6 h, 56 m',
    firmware: 'MD-4000SX-V4.06'
  },
  apn: {
    apn: 'zap.vivo.com.br',
    auth: 'pap',
    user: 'vivo',
    password: 'viv0',
    expected: { apn: 'zap.vivo.com.br', user: 'vivo', password: 'vivo' },
    matches: false
  },
  lan: {
    ip: '192.168.2.1',
    netmask: '255.255.255.0',
    mac: '3C:E5:B4:25:5B:95',
    dhcpEnabled: true,
    dhcpStart: '192.168.2.100',
    dhcpEnd: '192.168.2.200',
    leaseHours: 12,
    dns: ['192.168.2.1'],
    reservations: []
  },
  clients: [
    {
      mac: 'AA:BB',
      ip: '192.168.2.10',
      link: 'ethernet',
      name: 'Controlador',
      deviceId: 'd1',
      present: true
    },
    {
      mac: 'CC:DD',
      ip: '192.168.2.144',
      link: 'wifi',
      hostname: 'android-5a2c',
      present: true
    }
  ]
}

const showStatus = (status: IModemLiveStatus) =>
  render(
    appThemeWrapper(
      <LiveStatusSection
        status={status}
        loading={false}
        reading={false}
        reread={jest.fn()}
      />
    )
  )

describe('LiveStatusSection', () => {
  it('mostra a APN como esta no aparelho e diz que difere do cadastro', () => {
    showStatus(online)

    expect(screen.getByText('viv0')).toBeInTheDocument()
    expect(
      screen.getByText(
        /Cadastro do modem: zap\.vivo\.com\.br · vivo \/ vivo, diferente do aparelho/
      )
    ).toBeInTheDocument()
    expect(screen.getByText('VIVO')).toBeInTheDocument()
    expect(screen.getByText('Não cadastrado')).toBeInTheDocument()
    expect(screen.getByText('1 no Wi-Fi · 1 no cabo')).toBeInTheDocument()
  })

  it('diz quando o modem esta fora do broker', () => {
    showStatus({
      reachable: false,
      readAt: online.readAt,
      lastSeenAt: '2026-11-11T05:32:00.000Z'
    })

    expect(screen.getByText(/O modem está fora do broker/)).toBeInTheDocument()
  })

  it('marca o grupo que nao respondeu e mantem o resto', () => {
    showStatus({
      ...online,
      lan: null,
      errors: { lan: 'NETWORK.getLan nao respondeu em 15 s' }
    })

    expect(
      screen.getByText(/LAN e DHCP: NETWORK.getLan nao respondeu em 15 s/)
    ).toBeInTheDocument()
    expect(screen.getByText('sem resposta')).toBeInTheDocument()
    expect(screen.getByText('viv0')).toBeInTheDocument()
  })
})

describe('UsageSection', () => {
  const mocked = useServicesModemUsage as jest.Mock

  it('mostra o total e o grafico acumulado', () => {
    mocked.mockReturnValue({
      usage: {
        from: '2026-10-12T12:00:00.000Z',
        to: '2026-11-11T12:00:00.000Z',
        samples: 3,
        resets: 1,
        rxBytesWan: 400 * 1024 * 1024,
        txBytesWan: 90 * 1024 * 1024,
        totalBytesWan: 490 * 1024 * 1024,
        series: [
          { at: '2026-10-12T12:00:00.000Z', rxBytesWan: 0, txBytesWan: 0 },
          {
            at: '2026-11-11T12:00:00.000Z',
            rxBytesWan: 400 * 1024 * 1024,
            txBytesWan: 90 * 1024 * 1024
          }
        ],
        resetsAt: ['2026-10-26T10:00:00.000Z']
      },
      loadingUsage: false,
      validatingUsage: false,
      refetchUsage: jest.fn()
    })

    render(appThemeWrapper(<UsageSection modemId="m1" />))

    expect(screen.getByText('490 MB')).toBeInTheDocument()
    expect(screen.getByText('piso: 1 reinício no período')).toBeInTheDocument()
    expect(screen.getByTestId('chart-area')).toBeInTheDocument()
    expect(mocked).toHaveBeenCalledWith('m1', expect.any(String))
  })

  it('sem duas amostras, diz que nao ha como calcular', () => {
    mocked.mockReturnValue({
      usage: {
        samples: 1,
        resets: 0,
        rxBytesWan: 0,
        txBytesWan: 0,
        totalBytesWan: 0,
        series: [],
        resetsAt: []
      },
      loadingUsage: false,
      validatingUsage: false,
      refetchUsage: jest.fn()
    })

    render(appThemeWrapper(<UsageSection modemId="m1" />))

    expect(
      screen.getByText(
        'Sem telemetria suficiente no período para calcular o consumo'
      )
    ).toBeInTheDocument()
  })
})
