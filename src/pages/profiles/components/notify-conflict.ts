/* eslint-disable @typescript-eslint/no-explicit-any */
import toast from 'react-hot-toast'
import { toConflictMessage } from '@/services/profiles'

/**
 * @param error erro da mutação; só o 409 vira toast aqui, o resto o interceptor já mostrou
 */
export const notifyConflict = (error: any) => {
  if (error?.response?.status === 409)
    toast.error(toConflictMessage(error), { duration: 8000 })
}
