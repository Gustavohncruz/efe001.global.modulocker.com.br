import { IconPencil } from '@tabler/icons-react'
import { IconButton, type DataTableColumn } from '@/components/common'
import type { RuleRow } from '@/pages/condominiums/helpers'
import type { Theme } from '@/theme'
import type { ICondoPolicySummary, IPolicyRules } from '../../../types'
import { RuleInput } from './rule-input'

interface PoliciesColumnsOptions {
  policies: ICondoPolicySummary[]
  usedBy: (policyId: string) => string
  rules: Record<string, IPolicyRules>
  readOnly: boolean
  editLocked: boolean
  onChangeRules: (policyId: string, rules: IPolicyRules) => void
  onEditPolicy: (policyId: string) => void
}

export const policiesColumns = (theme: Theme, options: PoliciesColumnsOptions): DataTableColumn<RuleRow>[] => [
  {
    id: 'label',
    header: 'Permissão',
    width: 260,
    cell: (row) => (
      <span className="text-sm" style={{ color: theme.text.primary }}>
        {row.label}
      </span>
    )
  },
  ...options.policies.map(
    (policy): DataTableColumn<RuleRow> => ({
      id: policy.id,
      width: 220,
      header: (
        <div className="flex flex-col gap-0.5">
          <span className="inline-flex items-center gap-1">
            P{policy.code} · {policy.name}
            {!options.editLocked && (
              <IconButton aria-label={`Editar P${policy.code}`} onClick={() => options.onEditPolicy(policy.id)}>
                <IconPencil size={14} color={theme.text.opacity} />
              </IconButton>
            )}
          </span>
          <span className="text-xs font-normal" style={{ color: theme.text.opacity }}>
            {policy.state === 'active' ? options.usedBy(policy.id) || 'Nenhuma categoria' : 'Inativa'}
          </span>
        </div>
      ),
      cell: (row) => {
        const rules = options.rules[policy.id]
        return rules ? (
          <RuleInput
            row={row}
            rules={rules}
            disabled={options.readOnly}
            onChange={(next) => options.onChangeRules(policy.id, next)}
          />
        ) : (
          '-'
        )
      }
    })
  )
]
