import { useGet } from '@/hooks/useHttpRequest'
import type {
  ITransactionStats,
  TransactionIntervals
} from '@/pages/condominiums/dashboard/types'

export const useGetCondoDashboardStats = (
  interval: TransactionIntervals,
  condoId?: string
) => {
  const { data, ...rest } = useGet(
    {
      url: '/delivery/stats',
      params: { interval, condo: condoId }
    },
    undefined,
    { enabled: !!condoId }
  )

  return { data: data as ITransactionStats | undefined, ...rest }
}
