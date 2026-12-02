import { useEffect, useMemo, type FC } from 'react'
import { useTheme } from '@/theme'
import { CardList, RefreshButton } from '@/components/common'
import type { IVoltsBoxStatus } from '@/pages/voltstation/types'
import { useServicesVoltsControlPanel } from '../services'
import { BoxStatusCard } from './box-status-card'

const DeviceView: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const { theme } = useTheme()
  const { statusData, postDeviceStatus, loadingStatus } =
    useServicesVoltsControlPanel()

  const boxes = useMemo<IVoltsBoxStatus[]>(
    () => statusData?.data?.values?.boxes ?? [],
    [statusData]
  )

  const refetch = () => {
    if (serialNumber) postDeviceStatus({ serialNumber })
  }

  useEffect(() => {
    refetch()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialNumber])

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold" style={{ color: theme.text.primary }}>
          Dispositivo
        </h3>
        <RefreshButton
          onClick={refetch}
          loading={loadingStatus}
          refreshOff={!serialNumber}
        />
      </div>
      <CardList<IVoltsBoxStatus>
        data={boxes}
        loading={loadingStatus}
        paginated={false}
        columns={3}
        emptyMessage="Nenhum box encontrado para esta Voltstation."
        renderCard={(box) => <BoxStatusCard data={box} />}
      />
    </div>
  )
}

export { DeviceView }
