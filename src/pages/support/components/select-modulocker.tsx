import { useEffect, useMemo } from 'react'
import { useField } from 'formik'
import { Select } from '@/components/form'
import { useServicesGetModulockerList } from '../services'
import type { SupportVariant } from '../variants'

interface SelectModulockerProps {
  variant: SupportVariant
  label?: string
  required?: boolean
  disabled?: boolean
}

/**
 * @param id UUID do modulocker — o backend espera `mlId` como UUID, não o campo
 * numérico `mlId`
 */
const formatModulockerValue = (
  id: string,
  serialNumber: string,
  description: string
) => `${id}/${serialNumber}/${description}`

const SelectModulocker = ({
  variant,
  label = 'Modulocker',
  required,
  disabled = false
}: SelectModulockerProps) => {
  const { modulockers } = useServicesGetModulockerList(variant)
  const [field, , helpers] = useField('mlId')

  const options = useMemo(
    () =>
      modulockers.map(({ id, serialNumber, description }) => ({
        label: `${description} (${serialNumber})`,
        value: formatModulockerValue(id, serialNumber, description)
      })),
    [modulockers]
  )

  useEffect(() => {
    if (!modulockers.length || !field.value) return
    if (String(field.value).includes('/')) return

    const match = modulockers.find(
      ({ serialNumber }) => serialNumber === field.value
    )

    if (match) {
      helpers.setValue(
        formatModulockerValue(match.id, match.serialNumber, match.description)
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modulockers, field.value])

  return (
    <Select
      name="mlId"
      label={label}
      options={options}
      placeholder="Selecione"
      searchable
      required={required}
      disabled={disabled}
    />
  )
}

export { SelectModulocker }
