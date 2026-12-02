import type { FC } from 'react'
import { Checkbox } from '@/components/form'
import type { LegacyResidentRowValues } from '../helpers'

type LegacyResidentFlagsValues = Pick<
  LegacyResidentRowValues,
  'isHandicap' | 'receiveInCommonBoxes'
>

interface LegacyResidentFlagsProps {
  values: LegacyResidentFlagsValues
  onChange: (values: Partial<LegacyResidentFlagsValues>) => void
  disabled?: boolean
}

const LegacyResidentFlags: FC<LegacyResidentFlagsProps> = ({
  values,
  onChange,
  disabled = false
}) => (
  <div className="flex flex-wrap items-center gap-4">
    <Checkbox
      label="Acessibilidade"
      checked={values.isHandicap}
      disabled={disabled}
      onCheck={() => onChange({ isHandicap: !values.isHandicap })}
    />
    <Checkbox
      label="Recebe também em box comum"
      checked={values.receiveInCommonBoxes}
      disabled={disabled}
      onCheck={() =>
        onChange({ receiveInCommonBoxes: !values.receiveInCommonBoxes })
      }
    />
  </div>
)

export { LegacyResidentFlags }
