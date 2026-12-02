import { useMemo } from 'react'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { IconTrendingDown, IconTrendingUp } from '@tabler/icons-react'
import { usePalette, useTheme, withAlpha } from '@/theme'
import { ProgressBar, SkeletonCard } from '@/components/common'
import { formatCurrency } from '@/utils'
import type { BillingPaymentType } from '../types'

interface RevenueContainerProps {
  totalAmount: number
  paymentTypes: BillingPaymentType[]
  /** Variação percentual vs. período anterior (ex.: 12.4 ou -8). */
  trend?: number
  loading?: boolean
}

const FALLBACK_COLORS = ['#FF6500', '#3B82F6', '#27CE88', '#A855F7', '#F59E0B']

const colorForType = (type: string, index: number) => {
  const value = type.toLowerCase()
  if (value.includes('créd') || value.includes('cred')) return '#FF6500'
  if (value.includes('déb') || value.includes('deb')) return '#3B82F6'
  if (value.includes('pix')) return '#27CE88'
  return FALLBACK_COLORS[index % FALLBACK_COLORS.length]
}

const RevenueContainer = ({
  totalAmount,
  paymentTypes,
  trend,
  loading = false,
}: RevenueContainerProps) => {
  const { theme } = useTheme()
  // ApexCharts calcula gradientes e sombreamentos em runtime, então precisa de
  // valores de cor reais — `theme` só entrega referências a CSS custom properties.
  const palette = usePalette()

  const hasData = totalAmount > 0 && paymentTypes.length > 0

  const colors = useMemo(
    () => paymentTypes.map((payment, index) => colorForType(payment.type, index)),
    [paymentTypes],
  )

  const centerValue = useMemo(
    () =>
      `R$ ${(totalAmount / 100).toLocaleString('pt-BR', {
        maximumFractionDigits: 0,
      })}`,
    [totalAmount],
  )

  const chartOptions = useMemo<ApexOptions>(
    () => ({
      chart: { type: 'donut', background: 'transparent' },
      labels: hasData ? paymentTypes.map((payment) => payment.type) : [''],
      colors: hasData ? colors : [palette.border.secondary],
      legend: { show: false },
      dataLabels: { enabled: false },
      stroke: { width: 0 },
      tooltip: {
        enabled: hasData,
        y: { formatter: (value: number) => formatCurrency(value) },
      },
      plotOptions: {
        pie: {
          donut: {
            size: '72%',
            labels: {
              show: true,
              name: { show: false },
              value: {
                show: true,
                offsetY: 6,
                fontSize: '18px',
                fontWeight: 700,
                color: palette.text.primary,
                formatter: () => centerValue,
              },
              total: {
                show: true,
                showAlways: true,
                label: 'RECEITA',
                fontSize: '11px',
                fontWeight: 600,
                color: palette.text.opacity,
                formatter: () => centerValue,
              },
            },
          },
        },
      },
    }),
    [hasData, paymentTypes, colors, centerValue, palette],
  )

  const series = useMemo(
    () => (hasData ? paymentTypes.map((payment) => payment.amount) : [1]),
    [hasData, paymentTypes],
  )

  if (loading) {
    return <SkeletonCard mode="chart" />
  }

  return (
    <div
      className="grid grid-cols-12 items-center gap-6 rounded-xl border border-solid p-5"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary,
      }}
    >
      {/* Donut */}
      <div className="col-span-12 flex justify-center md:col-span-3">
        <div className="w-full max-w-50">
          <ReactApexChart
            options={chartOptions}
            series={series}
            type="donut"
            height={200}
          />
        </div>
      </div>

      {/* Total + tendência */}
      <div
        className="col-span-12 flex flex-col gap-2 md:col-span-3 md:border-l md:border-solid md:pl-6"
        style={{ borderColor: theme.border.secondary }}
      >
        <span
          className="text-xs font-medium uppercase tracking-wide"
          style={{ color: theme.text.opacity }}
        >
          Receita Total
        </span>
        <span
          className="text-4xl font-bold"
          style={{ color: theme.text.primary }}
        >
          {formatCurrency(totalAmount)}
        </span>
        {trend !== undefined && <TrendBadge trend={trend} />}
      </div>

      {/* Tipos de pagamento */}
      <div className="col-span-12 flex flex-col gap-4 md:col-span-6">
        {paymentTypes.length === 0 ? (
          <span
            className="py-6 text-center text-sm"
            style={{ color: theme.text.opacity }}
          >
            Sem dados disponíveis
          </span>
        ) : (
          paymentTypes.map((payment, index) => (
            <PaymentBar
              key={payment.type}
              label={payment.type}
              amount={payment.amount}
              percentage={
                payment.percentage ??
                (totalAmount > 0
                  ? (payment.amount / totalAmount) * 100
                  : 0)
              }
              color={colors[index]}
            />
          ))
        )}
      </div>
    </div>
  )
}

const TrendBadge = ({ trend }: { trend: number }) => {
  const { theme } = useTheme()
  const positive = trend >= 0

  return (
    <div className="flex items-center gap-2">
      <span
        className="flex items-center gap-1 rounded-md px-2 py-0.5 text-sm font-semibold"
        style={{
          color: positive ? theme.text.success : theme.text.error,
          backgroundColor: withAlpha(positive ? theme.text.success : theme.text.error, 0.1),
        }}
      >
        {positive ? (
          <IconTrendingUp size={14} />
        ) : (
          <IconTrendingDown size={14} />
        )}
        {Math.abs(trend).toLocaleString('pt-BR', {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        })}
        %
      </span>
      <span className="text-xs" style={{ color: theme.text.opacity }}>
        vs período anterior
      </span>
    </div>
  )
}

interface PaymentBarProps {
  label: string
  amount: number
  percentage: number
  color: string
}

const PaymentBar = ({ label, amount, percentage, color }: PaymentBarProps) => {
  const { theme } = useTheme()

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: color }}
          />
          <span style={{ color: theme.text.primary }}>{label}</span>
        </span>
        <span className="font-semibold" style={{ color: theme.text.primary }}>
          {formatCurrency(amount)}
        </span>
      </div>
      <ProgressBar value={percentage} color={color} height={8} />
      <span className="text-xs font-medium" style={{ color }}>
        {percentage.toLocaleString('pt-BR', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
        %
      </span>
    </div>
  )
}

export { RevenueContainer }
