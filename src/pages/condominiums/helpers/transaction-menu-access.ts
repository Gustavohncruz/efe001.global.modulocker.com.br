export type TransactionAction =
  | 'renew'
  | 'cancel'
  | 'collect'
  | 'append'
  | 'handledelivery'
  | 'pickupextended'

export interface ITransactionMenuAccess {
  actions: TransactionAction[]
  showDetails: boolean
}

const ALL_ACTIONS: TransactionAction[] = [
  'cancel',
  'collect',
  'renew',
  'append',
  'handledelivery',
  'pickupextended'
]

const AGENT_MANAGER_PROFILE = 'agente gestor'

/**
 * @param profile nome do perfil da conta logada, como vem do login
 */
export const isAgentManagerProfile = (profile?: string) =>
  profile?.trim().toLowerCase() === AGENT_MANAGER_PROFILE

/**
 * @param isMasterAdmin a conta logada é o administrador do condomínio
 * @returns as ações liberadas, na ordem do menu, e se o item Detalhes aparece
 */
export const getTransactionMenuAccess = (
  accountType: string | undefined,
  profile: string | undefined,
  isMasterAdmin: boolean
): ITransactionMenuAccess => {
  if (accountType === 'backoffice') {
    return { actions: ALL_ACTIONS, showDetails: true }
  }

  if (accountType !== 'condomanager') {
    return { actions: [], showDetails: false }
  }

  if (isMasterAdmin) {
    return { actions: ALL_ACTIONS, showDetails: true }
  }

  if (isAgentManagerProfile(profile)) {
    return { actions: ALL_ACTIONS, showDetails: false }
  }

  return { actions: [], showDetails: false }
}

export const hasTransactionMenu = (access: ITransactionMenuAccess) =>
  access.showDetails || access.actions.length > 0
