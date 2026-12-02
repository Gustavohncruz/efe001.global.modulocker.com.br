/* eslint-disable react-refresh/only-export-components */

import {
  createContext,
  type ReactNode,
  useContext,
  useSyncExternalStore
} from 'react'
import {
  clearPermissionErrors,
  getPermissionErrors,
  subscribePermissionErrors
} from '@/helpers/permission-errors'

interface PermissionErrorsContextProps {
  endpoints: string[]
  clearEndpoints: () => void
}

const PermissionErrorsContext =
  createContext<PermissionErrorsContextProps | null>(null)

export const PermissionErrorsProvider = ({
  children
}: {
  children: ReactNode
}) => {
  const endpoints = useSyncExternalStore(
    subscribePermissionErrors,
    getPermissionErrors,
    getPermissionErrors
  )

  return (
    <PermissionErrorsContext.Provider
      value={{ endpoints, clearEndpoints: clearPermissionErrors }}
    >
      {children}
    </PermissionErrorsContext.Provider>
  )
}

export const usePermissionErrors = () => {
  const context = useContext(PermissionErrorsContext)

  if (!context) {
    throw new Error(
      'usePermissionErrors must be used within a PermissionErrorsProvider'
    )
  }

  return context
}
