import type { FC } from 'react'
import { Checkbox } from '@/components/form'
import { Tooltip } from '@/components/common'
import { RESIDENT_ENROLLS_TEXTS as T } from '../constants/texts'

export interface ResidentFlagsValues {
  isHandi: boolean
  receiveOnlyOnAccessible: boolean
  receiveIfood: boolean
}

interface ResidentFlagsProps {
  values: ResidentFlagsValues
  onChange: (values: Partial<ResidentFlagsValues>) => void
  disabled?: boolean
}

const ResidentFlags: FC<ResidentFlagsProps> = ({
  values,
  onChange,
  disabled = false
}) => (
  <div className="flex flex-wrap items-center gap-4">
    <Tooltip text={T.form.handiHint}>
      <Checkbox
        label={T.form.handi}
        checked={values.isHandi}
        disabled={disabled}
        onCheck={() => onChange({ isHandi: !values.isHandi })}
      />
    </Tooltip>
    <Tooltip text={T.form.onlyAccessibleHint}>
      <Checkbox
        label={T.form.onlyAccessible}
        checked={values.receiveOnlyOnAccessible}
        disabled={disabled}
        onCheck={() =>
          onChange({ receiveOnlyOnAccessible: !values.receiveOnlyOnAccessible })
        }
      />
    </Tooltip>
    <Tooltip text={T.form.ifoodHint}>
      <Checkbox
        label={T.form.ifood}
        checked={values.receiveIfood}
        disabled={disabled}
        onCheck={() => onChange({ receiveIfood: !values.receiveIfood })}
      />
    </Tooltip>
  </div>
)

export { ResidentFlags }
