import type { FC } from 'react'
import { Select, Switch } from '@/components/form'
import type { RuleRow } from '@/pages/condominiums/helpers'
import type { ApprovalMode, IPolicyRules } from '../../../types'

const APPROVAL_OPTIONS = [
  { value: 'MANUAL', label: 'Manual' },
  { value: 'AUTOMATICA', label: 'Automática' }
]

interface RuleInputProps {
  row: RuleRow
  rules: IPolicyRules
  disabled?: boolean
  onChange: (rules: IPolicyRules) => void
}

const RuleInput: FC<RuleInputProps> = ({ row, rules, disabled = false, onChange }) => {
  if (row.kind === 'allowed') {
    return (
      <Switch
        checked={row.get(rules)}
        disabled={disabled}
        label={row.get(rules) ? 'Sim' : 'Não'}
        onCheck={() => onChange(row.set(rules, !row.get(rules)))}
      />
    )
  }

  return (
    <Select
      value={row.get(rules)}
      options={APPROVAL_OPTIONS}
      disabled={disabled || !row.enabled(rules)}
      onChange={(value) => onChange(row.set(rules, value as ApprovalMode))}
    />
  )
}

export { RuleInput }
