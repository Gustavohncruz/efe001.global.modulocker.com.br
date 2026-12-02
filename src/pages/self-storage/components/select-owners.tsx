import { useMemo } from 'react'
import { Select } from '@/components/form'
import { useGetOwner } from '@/services/self-storage'

interface SelectOwnersProps {
  name: string
  label?: string
  required?: boolean
  searchable?: boolean
  disabled?: boolean
}

/** Select de empresa (owner) integrado ao Formik. Valor = id da empresa. */
const SelectOwners = ({
  name,
  label = 'Empresa',
  required = false,
  searchable = true,
  disabled = false
}: SelectOwnersProps) => {
  const { data } = useGetOwner()

  const options = useMemo(
    () =>
      data?.data?.map(({ id, name }) => ({
        label: name.toUpperCase(),
        value: id
      })) ?? [],
    [data]
  )

  return (
    <Select
      name={name}
      label={label}
      required={required}
      searchable={searchable}
      disabled={disabled}
      options={options}
      placeholder="Selecionar empresa..."
    />
  )
}

export { SelectOwners }
