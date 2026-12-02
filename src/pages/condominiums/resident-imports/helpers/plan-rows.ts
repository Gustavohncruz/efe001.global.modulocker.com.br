import {
  type IResidentImportPlan,
  PLAN_ROW_DECISION,
  PLAN_ROW_PRESENCE,
  PLAN_ROW_VERDICT,
  type IPlanKindConformance,
  type IPlanRow
} from '../../types'
import { WHATSAPP_CONFIRM_CODES } from '../constants'

export type PlanRowDestination = 'invite' | 'existing' | 'invited' | 'out'

export type PlanRowFilter =
  | 'all'
  | 'in'
  | 'loose'
  | 'warning'
  | PlanRowDestination

const DESTINATION_ORDER: Record<PlanRowDestination, number> = {
  out: 0,
  invite: 1,
  invited: 2,
  existing: 3
}

export const rowGoesIn = (row: IPlanRow) => {
  if (row.decision === PLAN_ROW_DECISION.Keep) return true
  if (row.decision === PLAN_ROW_DECISION.Drop) return false

  return (
    row.verdict === PLAN_ROW_VERDICT.Approved ||
    row.verdict === PLAN_ROW_VERDICT.ApprovedWithSignals
  )
}

export const rowDestination = (row: IPlanRow): PlanRowDestination => {
  if (!rowGoesIn(row)) return 'out'
  if (row.presence === PLAN_ROW_PRESENCE.Existing) return 'existing'
  if (row.presence === PLAN_ROW_PRESENCE.Invited) return 'invited'

  return 'invite'
}

export const needsWhatsappConfirm = (row: IPlanRow) =>
  row.errors.some((code) => WHATSAPP_CONFIRM_CODES.includes(code))

/**
 * @returns as linhas fora primeiro, depois as que serão convidadas, as com
 * convite pendente e, no fim, as já cadastradas
 */
export const sortPlanRows = (rows: IPlanRow[]) =>
  [...rows].sort(
    (a, b) =>
      DESTINATION_ORDER[rowDestination(a)] -
        DESTINATION_ORDER[rowDestination(b)] || a.id - b.id
  )

/**
 * @param globalSignals sinais que o engine já reporta para a planilha inteira
 * @returns os sinais que valem para todas as linhas, que sobem para uma nota só
 */
export const sharedSignals = (rows: IPlanRow[], globalSignals: string[] = []) => {
  const inAllRows = rows.length
    ? rows[0].signals.filter((code) =>
        rows.every((row) => row.signals.includes(code))
      )
    : []

  return [...new Set([...globalSignals, ...inAllRows])]
}

/**
 * @param shared sinais que já aparecem na nota acima da tabela
 * @returns os sinais que são só desta linha
 */
export const ownSignals = (row: IPlanRow, shared: string[]) =>
  row.signals.filter((code) => !shared.includes(code))

/**
 * @returns verdadeiro quando algum nível da unidade da linha é um valor que
 * ainda não está em grupo nenhum
 */
export const rowHasLooseValue = (
  row: IPlanRow,
  conformance: IPlanKindConformance[]
) =>
  conformance.some((kind) =>
    (kind.loose ?? []).includes(row.location?.[kind.kindName] ?? '')
  )

export const matchesRowFilter = (
  row: IPlanRow,
  filter: PlanRowFilter,
  shared: string[],
  conformance: IPlanKindConformance[]
) => {
  switch (filter) {
    case 'all':
      return true
    case 'in':
      return rowGoesIn(row)
    case 'loose':
      return rowHasLooseValue(row, conformance)
    case 'warning':
      return row.errors.length > 0 || ownSignals(row, shared).length > 0
    default:
      return rowDestination(row) === filter
  }
}

/**
 * @param term texto digitado; o telefone casa só pelos dígitos
 */
export const matchesRowSearch = (row: IPlanRow, term: string) => {
  const text = term.trim().toLowerCase()
  if (!text) return true

  const digits = text.replace(/\D/g, '')

  return (
    row.name.toLowerCase().includes(text) ||
    (digits !== '' && row.phone.replace(/\D/g, '').includes(digits))
  )
}

export interface PlanCounts {
  goingIn: number
  invite: number
  existing: number
  invited: number
  out: number
  invitePhones: number
}

export const planCounts = (rows: IPlanRow[]): PlanCounts => {
  const counts = { invite: 0, existing: 0, invited: 0, out: 0 }
  const phones = new Set<string>()

  rows.forEach((row) => {
    const destination = rowDestination(row)
    counts[destination] += 1
    if (destination === 'invite') phones.add(row.phone)
  })

  return {
    ...counts,
    goingIn: rows.length - counts.out,
    invitePhones: phones.size
  }
}

export const plural = (count: number, singular: string, pluralForm: string) =>
  `${count} ${count === 1 ? singular : pluralForm}`

/**
 * @returns `true` só com a flag ligada, como o approve do backend; sem o campo, a planilha gera convites
 */
export const planEnrollsDirectly = (plan: Pick<IResidentImportPlan, 'condo'>) =>
  plan.condo?.directResidentEnroll === true
