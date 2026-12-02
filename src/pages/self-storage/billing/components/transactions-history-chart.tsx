import { useMemo } from 'react'
import dayjs from 'dayjs'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { usePalette, useTheme } from '@/theme'
import { formatCurrency } from '@/utils'
import type { BillingPeriodDetail } from '../types'

interface TransactionsHistoryChartProps {
  periodDetails: BillingPeriodDetail[]
}

const TransactionsHistoryChart = ({
  periodDetails,
}: TransactionsHistoryChartProps) => {
  const { theme } = useTheme()
  // ApexCharts calcula gradientes e sombreamentos em runtime, então precisa de
  // valores de cor reais — `theme` só entrega referências a CSS custom properties.
  const palette = usePalette()

  /** Resposta vem em ordem decrescente; invertendo para a linha do tempo. */
  const chronological = useMemo(
    () => [...periodDetails].reverse(),
    [periodDetails],
  )

  const categories = useMemo(
    () =>
      chronological.map(
        (period) =>
          period.label ||
          (period.startDate
            ? dayjs(period.startDate).format('DD/MM/YY')
            : '-'),
      ),
    [chronological],
  )

  const series = useMemo(
    () => [
      { name: 'Total', data: chronological.map((p) => p.totalAmount) },
      { name: 'Crédito', data: chronological.map((p) => p.totalCredit) },
      { name: 'Débito', data: chronological.map((p) => p.totalDebit) },
      { name: 'Pix', data: chronological.map((p) => p.totalPix) },
    ],
    [chronological],
  )

  const chartOptions = useMemo<ApexOptions>(
    () => ({
      chart: {
        type: 'line',
        toolbar: { show: false },
        zoom: { enabled: false },
        background: 'transparent',
      },
      colors: [palette.text.primary, '#FF6500', '#3B82F6', '#27CE88'],
      stroke: { curve: 'smooth', width: [3, 2, 2, 2] },
      dataLabels: { enabled: false },
      markers: { size: 3, hover: { size: 5 } },
      grid: {
        borderColor: palette.border.primary,
        strokeDashArray: 3,
      },
      legend: {
        position: 'top',
        horizontalAlign: 'right',
        labels: { colors: palette.text.primary },
        markers: { strokeWidth: 0 },
      },
      xaxis: {
        categories,
        labels: {
          rotate: -45,
          rotateAlways: false,
          style: { fontSize: '10px', colors: palette.text.opacity },
        },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: {
        labels: {
          style: { colors: palette.text.opacity },
          formatter: (value: number) => formatCurrency(value),
        },
      },
      tooltip: {
        theme: 'dark',
        y: { formatter: (value: number) => formatCurrency(value) },
      },
    }),
    [categories, palette],
  )

  return (
    <div
      className="rounded-xl border border-solid p-5"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary,
      }}
    >
      <h3
        className="mb-2 text-base font-semibold"
        style={{ color: theme.text.primary }}
      >
        Histórico de Transações
      </h3>
      <ReactApexChart
        options={chartOptions}
        series={series}
        type="line"
        height={320}
      />
    </div>
  )
}

export { TransactionsHistoryChart }
