/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useRef } from 'react'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'
import { IconChartAreaLine } from '@tabler/icons-react'
import { Button } from '@/components/form'
import { TdItem, SkeletonCard } from '@/components/common'
import { useTheme } from '@/theme'
import { FuncContainerTitle } from '../../view-components'
import { useServicesCommandCenter } from '../../../services'
import { LineChart } from './line-chart'

const NetAdaptStatViewer = ({ serialNumber }: { serialNumber: string }) => {
  const { theme } = useTheme()
  const highlightRef = useRef<HTMLDivElement>(null)

  const { getNetAdaptStat, netAdaptStat, loadingGetNetAdaptStat } =
    useServicesCommandCenter()

  const data = useMemo(() => netAdaptStat?.data, [netAdaptStat])

  const operatorsList = useMemo(() => ['CLARO BR', 'VIVO BR', 'TIM BR'], [])

  const operator = useMemo(
    () =>
      data?.map((row: any) => row?.operator_name)?.reduce((acc: any) => acc),
    [data],
  )

  const connectionType = useMemo(() => {
    if (operatorsList.includes(operator)) return 'Mobile'
    return 'WiFi'
  }, [operator, operatorsList])

  const pingIntervalList = useMemo(
    () => ({
      data: [
        {
          name: 'Ping',
          data: data?.map((row: any) => row?.ping_interval),
        },
      ],
      interval: data?.map((row: any) =>
        dayjs(row?.createdAt).format('DD/MM  HH:mm:ss'),
      ),
    }),
    [data],
  )

  const signalIntensity = useMemo(
    () => ({
      data: [
        {
          name: 'Intensidade',
          data: data?.map((row: any) =>
            connectionType === 'WiFi'
              ? row?.signal_intensity?.slice(0, -1)
              : row?.signal_strength_dbm,
          ),
        },
      ],
      interval: data?.map((row: any) =>
        dayjs(row?.createdAt).format('DD/MM  HH:mm:ss'),
      ),
    }),
    [data, connectionType],
  )

  const signalIntensityOptions = useMemo(
    () => ({
      yaxis: {
        show: true,
        tickAmount: 4,
        max: connectionType === 'WiFi' ? 100 : 0,
        labels: {
          style: {
            fontWeight: 500,
            colors: theme.text.opacity,
          },
          formatter: (value: number) => `${value}%`,
        },
      },
    }),
    [connectionType, theme.text.opacity],
  )

  const connection = useMemo(
    () => ({
      data: [
        {
          name: 'Conexão',
          data: data?.map((row: any) => (row?.telnet_success ? 1 : 0)),
        },
      ],
      interval: data?.map((row: any) =>
        dayjs(row?.createdAt).format('DD/MM  HH:mm:ss'),
      ),
    }),
    [data],
  )

  const connectionOptions = useMemo(
    () => ({
      tooltip: {
        style: {
          fontSize: '13px',
        },
        x: { show: false },
        y: { formatter: (val: number) => (val ? 'Online' : 'Offline') },
      },
    }),
    [data],
  )

  const handleGetNetAdaptStat = () => {
    toast.promise(getNetAdaptStat(), {
      loading: 'Enviando...',
      success: 'Net Stat recebido com sucesso!',
      error: 'Erro ao enviar.',
    })
  }

  useEffect(() => {
    const el = highlightRef.current
    if (!el) return
    el.style.transition = 'none'
    el.style.backgroundColor = theme.decoration.opacity ?? theme.decoration.main
    // force reflow so the browser paints the initial color
    void el.offsetHeight
    el.style.transition = 'background-color 2s ease-in-out'
    el.style.backgroundColor = 'transparent'
  }, [theme.decoration])
  return (
    <FuncContainerTitle title="Net Adapt Stat">
      <div ref={highlightRef} className="flex rounded-md">
        <Button
          label="Net Stat"
          icon={<IconChartAreaLine size={20} />}
          className="w-full"
          variant="outline"
          onClick={handleGetNetAdaptStat}
        />
      </div>
      <div className="grid grid-cols-12 gap-2 m-3 items-center">
        <TdItem
          attribute="Número de Série"
          value={serialNumber}
          colProps="col-span-12 md:col-span-4 code"
        />
        {data && (
          <>
            <TdItem
              attribute="Operadora"
              value={operator ?? '-'}
              colProps="col-span-6 md:col-span-4"
            />
            <TdItem
              attribute="Tecnologia"
              value={data ? connectionType : '-'}
              colProps="col-span-6 md:col-span-4"
            />
          </>
        )}
      </div>
      {loadingGetNetAdaptStat && (
        <div className="flex flex-col gap-3">
          <SkeletonCard mode="chart" />
          <SkeletonCard mode="chart" />
          <SkeletonCard mode="chart" />
        </div>
      )}
      {!loadingGetNetAdaptStat && data && pingIntervalList && (
        <div className="col-span-12">
          <LineChart
            title="Ping:"
            series={pingIntervalList.data}
            categories={pingIntervalList.interval}
          />
        </div>
      )}
      {!loadingGetNetAdaptStat && data && signalIntensity && (
        <div className="col-span-12">
          <LineChart
            title="Intensidade da Sinal:"
            series={signalIntensity.data}
            categories={signalIntensity.interval}
            options={signalIntensityOptions}
          />
        </div>
      )}
      {!loadingGetNetAdaptStat && data && connection && (
        <div className="col-span-12">
          <LineChart
            title="Conexão:"
            series={connection.data}
            categories={connection.interval}
            options={connectionOptions}
          />
        </div>
      )}
    </FuncContainerTitle>
  )
}

export { NetAdaptStatViewer }
