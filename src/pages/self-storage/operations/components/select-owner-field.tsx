import { useMemo } from 'react'
import { Select } from '@/components/form'
import { useGetOwner } from '@/services/self-storage'

const SelectOwnerField = () => {
  const { data } = useGetOwner()

  const options = useMemo(
    () =>
      data?.data?.map(({ name, id }) => ({
        label: name,
        value: `${id}_${name}`,
      })) ?? [],
    [data]
  )

  return (
    <Select
      name="owner"
      label="Empresa"
      required
      searchable
      options={options}
      placeholder="Selecionar empresa..."
    />
  )
}

export { SelectOwnerField }
