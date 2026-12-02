import { useMemo } from 'react'
import { Select } from '@/components/form'
import { useGetAdminProfiles } from '@/services/self-storage'

interface SelectProfilesProps {
  name: string
  label?: string
  required?: boolean
  searchable?: boolean
  disabled?: boolean
}

const SelectProfiles = ({
  name,
  label = 'Perfil',
  required = false,
  searchable = true,
  disabled = false
}: SelectProfilesProps) => {
  const { data } = useGetAdminProfiles()

  const options = useMemo(
    () => [
      { label: ' -- SELECIONE -- ', value: '' },
      ...(data ?? []).map((profile) => ({
        label: profile.name.toUpperCase().replace('- GV', ''),
        value: profile.id
      }))
    ],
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
    />
  )
}

export { SelectProfiles }
