import { useMemo } from 'react'
import { Select } from '@/components/form'
import type { IVoltsDeviceResponse } from '@/pages/voltstation/types'
import { useServicesVoltsDeviceList } from '../services'

interface SelectVoltstationProps {
  voltstation?: string
  onChange: (serialNumber: string) => void
}

const SelectVoltstation = ({
  voltstation = '',
  onChange
}: SelectVoltstationProps) => {
  const { devicesData } = useServicesVoltsDeviceList()

  const options = useMemo(
    () =>
      (devicesData ?? []).map((device: IVoltsDeviceResponse) => ({
        value: device.serialNumber,
        label: device.description
          ? `${device.serialNumber} - ${device.description}`
          : device.serialNumber
      })),
    [devicesData]
  )

  return (
    <Select
      label="Voltstation"
      name="voltstation"
      options={options}
      value={voltstation}
      onChange={onChange}
      placeholder="Selecione uma Voltstation"
      searchable
    />
  )
}

export { SelectVoltstation }
