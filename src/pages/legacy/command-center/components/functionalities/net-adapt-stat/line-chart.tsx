import { useMemo } from 'react'
import ReactApexChart from 'react-apexcharts'
import { usePalette } from '@/theme'
import type { ApexOptions } from 'apexcharts'

interface ChartSeries {
  name: string
  data: number[]
}

interface LineChartProps {
  title: string
  series: ChartSeries[]
  categories: string[]
  options?: Partial<ApexOptions>
}

const LineChart = ({ title, series, categories, options }: LineChartProps) => {
  // ApexCharts calcula gradientes e sombreamentos em runtime, então precisa de
  // valores de cor reais — `theme` só entrega referências a CSS custom properties.
  const palette = usePalette()

  const chartOptions = useMemo<ApexOptions>(
    () => ({
      chart: {
        type: 'area',
        toolbar: { show: false },
        zoom: { enabled: false },
        background: 'transparent',
      },
      title: {
        text: title,
        align: 'center',
        style: {
          fontSize: '14px',
          fontWeight: 500,
          color: palette.text.primary,
        },
      },
      stroke: {
        curve: 'smooth',
        width: 1.5,
      },
      colors: [palette.decoration.main],
      fill: {
        type: 'gradient',
        gradient: {
          shadeIntensity: 1,
          opacityFrom: 0.4,
          opacityTo: 0.05,
          stops: [0, 100],
        },
      },
      dataLabels: { enabled: false },
      grid: {
        borderColor: palette.border.primary,
        strokeDashArray: 3,
      },
      xaxis: {
        categories,
        labels: {
          rotate: -45,
          rotateAlways: true,
          style: {
            fontSize: '9px',
            colors: palette.text.opacity,
          },
        },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: {
        show: true,
        labels: {
          style: {
            fontWeight: 500,
            colors: palette.text.opacity,
          },
        },
      },
      tooltip: {
        theme: 'dark',
        style: { fontSize: '13px' },
        x: { show: true },
      },
      ...options,
    }),
    [title, categories, palette, options],
  )

  return (
    <ReactApexChart
      options={chartOptions}
      series={series}
      type="area"
      height={250}
    />
  )
}

export { LineChart }
