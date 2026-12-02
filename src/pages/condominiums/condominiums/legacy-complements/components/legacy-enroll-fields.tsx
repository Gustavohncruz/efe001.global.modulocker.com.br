import { useMemo, type FC } from 'react'
import { useFormikContext } from 'formik'
import { FormTitle, InputMask } from '@/components/form'
import { brPhoneMask } from '@/constants'
import { useTheme } from '@/theme'
import type { ILegacyCondoKind } from '../../../types'
import { ResidentRowsEditor } from '../../../components'
import {
  emptyLegacyResidentRow,
  legacyLevelOptions,
  type LegacyResidentRowValues
} from '../helpers'
import { LegacyResidentFlags } from './legacy-resident-flags'

export interface LegacyEnrollFormValues {
  phone: string
  residents: LegacyResidentRowValues[]
}

interface LegacyEnrollFieldsProps {
  kinds: ILegacyCondoKind[]
}

const LegacyEnrollFields: FC<LegacyEnrollFieldsProps> = ({ kinds }) => {
  const { isMobile } = useTheme()
  const { values, setFieldValue } = useFormikContext<LegacyEnrollFormValues>()

  const levels = useMemo(() => legacyLevelOptions(kinds), [kinds])

  return (
    <div className="flex w-full flex-col gap-6">
      <InputMask
        name="phone"
        label="Telefone"
        mask={brPhoneMask}
        type="tel"
        required
      />

      <div className="flex flex-col gap-3">
        <FormTitle title="Moradores" />

        <ResidentRowsEditor
          rows={values.residents}
          onChange={(residents) => setFieldValue('residents', residents)}
          levelsOf={() => levels}
          levelLabels={levels.map((level) => ({
            id: level.kindId,
            label: level.label
          }))}
          newRow={emptyLegacyResidentRow}
          renderFlags={(row, onChange) => (
            <LegacyResidentFlags values={row} onChange={onChange} />
          )}
          emptyText="Este condomínio legado não tem complementos cadastrados."
          isMobile={isMobile}
        />
      </div>
    </div>
  )
}

export { LegacyEnrollFields }
