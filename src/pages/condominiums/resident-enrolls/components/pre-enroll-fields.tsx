import type { FC } from 'react'
import { useFormikContext } from 'formik'
import { FormTitle, InputMask } from '@/components/form'
import { brPhoneMask } from '@/constants'
import { useTheme } from '@/theme'
import type { ICondominiumKindUnit, ICondominiumUnitResponse } from '../../types'
import { ResidentRowsEditor } from '../../components'
import { RESIDENT_ENROLLS_TEXTS as T } from '../constants/texts'
import {
  emptyResidentRow,
  levelOptions,
  type ResidentRowValues
} from '../helpers'
import { ResidentFlags } from './resident-flags'

export interface PreEnrollFormValues {
  phone: string
  residents: ResidentRowValues[]
}

interface PreEnrollFieldsProps {
  unitKinds: ICondominiumKindUnit[]
  unitValues: ICondominiumUnitResponse[]
  /** Use enquanto o condomínio que define os níveis da unidade não foi escolhido. */
  disabled?: boolean
}

const PreEnrollFields: FC<PreEnrollFieldsProps> = ({
  unitKinds,
  unitValues,
  disabled = false
}) => {
  const { isMobile } = useTheme()
  const { values, setFieldValue } = useFormikContext<PreEnrollFormValues>()

  return (
    <div className="flex w-full flex-col gap-6">
      <InputMask
        name="phone"
        label={T.form.phone}
        mask={brPhoneMask}
        type="tel"
        required
        disabled={disabled}
      />

      <div className="flex flex-col gap-3">
        <FormTitle title={T.form.residents} />

        <ResidentRowsEditor
          rows={values.residents}
          onChange={(residents) => setFieldValue('residents', residents)}
          levelsOf={(row) => levelOptions(unitKinds, unitValues, row.kindValues)}
          levelLabels={unitKinds.map((kind) => ({
            id: kind.id,
            label: kind.value
          }))}
          newRow={emptyResidentRow}
          renderFlags={(row, onChange) => (
            <ResidentFlags
              values={row}
              onChange={onChange}
              disabled={disabled}
            />
          )}
          emptyText={T.form.noKinds}
          isMobile={isMobile}
          disabled={disabled}
        />
      </div>
    </div>
  )
}

export { PreEnrollFields }
