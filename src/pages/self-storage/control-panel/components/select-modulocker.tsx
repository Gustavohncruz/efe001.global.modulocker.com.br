import { useMemo } from 'react'
import { Select } from '@/components/form'
import { useServicesModulockerOptions } from '../services'

interface SelectModulockerProps {
  modulocker?: string
  setModulocker: (serialNumber: string) => void
}

const SelectModulocker = ({
  modulocker = '',
  setModulocker
}: SelectModulockerProps) => {
  const { modulockers, loadingModulockers } = useServicesModulockerOptions()

  const options = useMemo(
    () =>
      modulockers.map((ml) => ({
        value: ml.serialNumber,
        label: ml.serialNumber
          ? `${ml.serialNumber} - ${ml.description}`
          : ml.description
      })),
    [modulockers]
  )

  return (
    <Select
      label="Modulocker"
      name="modulocker"
      options={options}
      value={modulocker}
      onChange={setModulocker}
      placeholder="Selecione um Modulocker"
      loading={loadingModulockers}
      searchable
    />
  )
}

export { SelectModulocker }
