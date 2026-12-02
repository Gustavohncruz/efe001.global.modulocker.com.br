import { useField } from 'formik'
import { useMemo } from 'react'
import { IconBuilding } from '@tabler/icons-react'
import { SelectSheet, type SelectSheetOption } from '@/components/common'
import { FieldError, Label } from '@/components/form'
import { upperToFirstLetter } from '@/utils'
import { useMlGroupOptions } from '../services'

interface SelectMlGroupProps {
  name: string
  label?: string
  required?: boolean
}

/** Select de empresa (mlGroup) integrado ao Formik. Valor = ownerId. */
const SelectMlGroup = ({
  name,
  label = 'Condomínio',
  required = false
}: SelectMlGroupProps) => {
  const { options, loadingMlGroups } = useMlGroupOptions()
  const [field, meta, helpers] = useField<string>(name)

  const sheetOptions = useMemo<SelectSheetOption[]>(
    () =>
      options.map(
        (option: { value: string; label: string; address?: string }) => ({
          value: option.value,
          title: option.label,
          meta: option.address && upperToFirstLetter(option.address)
        })
      ),
    [options]
  )

  return (
    <div className="flex flex-col gap-1">
      <Label label={label} required={required} />
      <SelectSheet
        value={field.value || undefined}
        options={sheetOptions}
        onChange={(value) => {
          helpers.setValue(value)
          helpers.setTouched(true, false)
        }}
        icon={<IconBuilding size={22} />}
        sheetTitle="Selecionar condomínio"
        placeholder="Selecionar condomínio..."
        searchPlaceholder="Buscar condomínio..."
        countLabel={(total) => `${total} condomínio(s) disponível(is)`}
        emptyText="Nenhum condomínio encontrado"
        loading={loadingMlGroups}
      />
      <FieldError message={meta.touched ? meta.error : undefined} />
    </div>
  )
}

export { SelectMlGroup }
