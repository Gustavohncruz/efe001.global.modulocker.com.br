import { useLoginStore } from '@/store'

const useAgentAccess = () => {
  const { currentAccount } = useLoginStore()
  const isBackoffice = currentAccount?.type === 'backoffice'
  const profile = currentAccount?.profile?.toLowerCase()

  return {
    isBackoffice,
    isDevops: isBackoffice && profile === 'devops',
    isManager: isBackoffice && profile === 'manager',
    isSupport: isBackoffice && profile === 'suporte'
  }
}

export { useAgentAccess }
