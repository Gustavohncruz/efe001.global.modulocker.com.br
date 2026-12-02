import { render, screen } from '@testing-library/react'
import { DataTable } from '@/components/common'
import { appThemeWrapper, useTheme } from '@/theme'
import type { DeliveryInboxSummaryDevice } from '@/pages/dashboard/types'
import { inboxFailureColumns } from '../inbox-failure-columns'
import { InboxFailuresChart } from '../inbox-failures-chart'

const device: DeliveryInboxSummaryDevice = {
  serialNumber: '0D300CC1D00006',
  condominio: 'CONDOMINIO ISLA',
  modulocker: 'SALA DE ENCOMENDAS',
  deliveries: 9,
  attempts: 10818,
  lastFailureAt: '2026-10-09T12:16:21.000Z',
  lastReason: 'Erro ao obter os dados de residente'
}

const DevicesTable = ({ rows }: { rows: DeliveryInboxSummaryDevice[] }) => {
  const { theme } = useTheme()

  return (
    <DataTable
      data={rows}
      getRowKey={(row) => row.serialNumber}
      columns={inboxFailureColumns(theme)}
    />
  )
}

describe('inboxFailureColumns', () => {
  it('mostra o aparelho com os nomes do parque, as contagens e o motivo traduzido', () => {
    render(appThemeWrapper(<DevicesTable rows={[device]} />))

    expect(screen.getAllByText('0D300CC1D00006').length).toBeGreaterThan(0)
    expect(
      screen.getAllByText('CONDOMINIO ISLA · SALA DE ENCOMENDAS').length
    ).toBeGreaterThan(0)
    expect(screen.getAllByText('10.818').length).toBeGreaterThan(0)
    expect(
      screen.getAllByText(
        'O morador da encomenda não está no cadastro do condomínio.'
      ).length
    ).toBeGreaterThan(0)
  })

  it('aparelho fora do parque e sem motivo: sem a linha dos nomes e motivo em traço', () => {
    render(
      appThemeWrapper(
        <DevicesTable
          rows={[
            { ...device, condominio: null, modulocker: null, lastReason: null }
          ]}
        />
      )
    )

    expect(screen.queryByText(/CONDOMINIO ISLA/)).toBeNull()
    expect(screen.getAllByText('-').length).toBeGreaterThan(0)
  })
})

describe('InboxFailuresChart', () => {
  it('sem tentativas no período mostra o estado vazio', () => {
    render(appThemeWrapper(<InboxFailuresChart days={[]} />))

    expect(
      screen.getByText('Nenhuma tentativa de criação falhou no período')
    ).toBeTruthy()
  })

  it('carregando não mostra o estado vazio', () => {
    render(appThemeWrapper(<InboxFailuresChart days={[]} loading />))

    expect(
      screen.queryByText('Nenhuma tentativa de criação falhou no período')
    ).toBeNull()
  })
})
