/* eslint-disable @typescript-eslint/no-explicit-any */
import { handleError } from '@/hooks/useHttpRequest'
import type {
  IReferenceConflict,
  IUiSettingsConflict
} from '@/pages/profiles/types'

const REFERENCE_LABELS: Record<IReferenceConflict['kind'], string> = {
  profile: 'perfil',
  resource: 'resource',
  account: 'conta',
  managedProfile: 'perfil gerenciador'
}

/**
 * @param error erro do axios; o `useMutate` repassa o mesmo erro duas vezes (fetcher e SWR)
 * @returns nada: o 409 fica para o toast da tela, que lista quem aponta; o resto vai ao interceptor uma vez só
 */
const onErrorExceptConflict = (error: any) => {
  if (error?.response?.status === 409 || error?.toasted) return

  error.toasted = true
  handleError(error, error?.config ?? {})
}

export const skipConflictToast = { onError: onErrorExceptConflict }

/**
 * @param error erro do axios
 * @returns a mensagem do backend seguida de quem aponta ou dos conflitos de uiSettings
 */
export const toConflictMessage = (error: any): string => {
  const body = error?.response?.data ?? {}
  const message: string = body.message ?? 'Não foi possível concluir a operação'

  const references: IReferenceConflict[] = Array.isArray(body.references)
    ? body.references
    : []
  const conflicts: IUiSettingsConflict[] = Array.isArray(body.conflicts)
    ? body.conflicts
    : []

  const details = [
    ...references.map(
      (ref) => `${REFERENCE_LABELS[ref.kind] ?? ref.kind} ${ref.name}`
    ),
    ...conflicts.map(
      (conflict) =>
        `${conflict.profile}: grupo ${conflict.group} em ${conflict.resources.join(' e ')}`
    )
  ]

  return details.length ? `${message}: ${details.join('; ')}` : message
}
