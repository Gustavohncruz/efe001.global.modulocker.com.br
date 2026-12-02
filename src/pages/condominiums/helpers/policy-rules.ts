import type { ApprovalMode, IApprovalBySituation, IPolicyRules } from '../types'
export const defaultPolicyRules = (): IPolicyRules => ({
  app: { allowed: true, approval: { firstAssociation: 'MANUAL', unitAddition: 'MANUAL', iddAddition: 'MANUAL' } },
  whatsapp: { allowed: true, approval: { firstAssociation: 'MANUAL', unitAddition: 'MANUAL', iddAddition: 'MANUAL' } },
  admin: { allowed: true },
  file: { allowed: true },
  profileEditAllowed: true
})

export type RuleRow =
  | {
      key: string
      label: string
      kind: 'allowed'
      get: (rules: IPolicyRules) => boolean
      set: (rules: IPolicyRules, value: boolean) => IPolicyRules
    }
  | {
      key: string
      label: string
      kind: 'approval'
      get: (rules: IPolicyRules) => ApprovalMode
      set: (rules: IPolicyRules, value: ApprovalMode) => IPolicyRules
      enabled: (rules: IPolicyRules) => boolean
    }

const SITUATIONS: { key: keyof IApprovalBySituation; label: string }[] = [
  { key: 'firstAssociation', label: 'Primeira Associação' },
  { key: 'unitAddition', label: 'Adição à Unidade' },
  { key: 'iddAddition', label: 'Adição ao IDD' }
]

const selfService = (modality: 'app' | 'whatsapp', name: string): RuleRow[] => [
  {
    key: `${modality}.allowed`,
    label: `${name} · permitida`,
    kind: 'allowed',
    get: (rules) => rules[modality].allowed,
    set: (rules, value) => ({ ...rules, [modality]: { ...rules[modality], allowed: value } })
  },
  ...SITUATIONS.map(
    (situation): RuleRow => ({
      key: `${modality}.${situation.key}`,
      label: `${name} · aprovação na ${situation.label}`,
      kind: 'approval',
      get: (rules) => rules[modality].approval[situation.key],
      set: (rules, value) => ({
        ...rules,
        [modality]: { ...rules[modality], approval: { ...rules[modality].approval, [situation.key]: value } }
      }),
      enabled: (rules) => rules[modality].allowed
    })
  )
]
export const RULE_ROWS: RuleRow[] = [
  ...selfService('app', 'App'),
  ...selfService('whatsapp', 'WhatsApp'),
  {
    key: 'admin.allowed',
    label: 'Admin · permitida',
    kind: 'allowed',
    get: (rules) => rules.admin.allowed,
    set: (rules, value) => ({ ...rules, admin: { allowed: value } })
  },
  {
    key: 'file.allowed',
    label: 'Arquivo · permitida',
    kind: 'allowed',
    get: (rules) => rules.file.allowed,
    set: (rules, value) => ({ ...rules, file: { allowed: value } })
  },
  {
    key: 'profileEditAllowed',
    label: 'Editar perfil · permitido',
    kind: 'allowed',
    get: (rules) => rules.profileEditAllowed,
    set: (rules, value) => ({ ...rules, profileEditAllowed: value })
  }
]

export const sameRules = (a?: IPolicyRules, b?: IPolicyRules) =>
  !!a && !!b && RULE_ROWS.every((row) => row.get(a) === row.get(b))

export type RulesDrafts = Record<string, IPolicyRules>

export const changedRules = (saved: RulesDrafts, drafts: RulesDrafts) =>
  Object.entries(drafts)
    .filter(([policyId, rules]) => !sameRules(saved[policyId], rules))
    .map(([policyId, rules]) => ({ policyId, rules }))
