import { useMemo } from 'react'
import { Select } from '@/components/form'
import { useGetOwner } from '@/services/self-storage'
import { toOwnerOptions } from '../transformers'

interface SelectOwnerFieldProps {
  disabled?: boolean
}

/** Select de empresa (owner) integrado ao Formik. Valor no formato `${id}_${name}`. */
const SelectOwnerField = ({ disabled }: SelectOwnerFieldProps) => {
  const { data } = useGetOwner()

  const options = useMemo(() => toOwnerOptions(data?.data), [data])

  return (
    <Select
      name="owner"
      label="Empresa"
      required
      searchable
      disabled={disabled}
      options={options}
      placeholder="Selecionar empresa..."
    />
  )
}

export { SelectOwnerField }
