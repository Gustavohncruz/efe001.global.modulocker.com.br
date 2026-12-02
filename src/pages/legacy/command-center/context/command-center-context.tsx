/* eslint-disable react-refresh/only-export-components */

import { createContext, type ReactNode, useContext, useState } from 'react'
import { useLegacyCommandStore } from '@/store'

interface QuerySQL {
  query: string[]
  setQuery: (query: string) => void
}

interface CommandCenterContextProps {
  data: Record<string, unknown>
  setData: (key: string, value: unknown) => void
  querySQL: QuerySQL
}

const CommandCenterContext = createContext<CommandCenterContextProps | null>(null)

export const CommandCenterProvider = ({
  children,
}: { children: ReactNode }) => {
  const [data, setDataState] = useState<Record<string, unknown>>({})

  const { sql, addSql } = useLegacyCommandStore()

  const setData = (key: string, value: unknown) => {
    setDataState((prev) => ({ ...prev, [key]: value }))
  }

  const querySQL: QuerySQL = { query: sql, setQuery: addSql }

  return (
    <CommandCenterContext.Provider value={{ data, setData, querySQL }}>
      {children}
    </CommandCenterContext.Provider>
  )
}

export const useCommandCenter = () => {
  const context = useContext(CommandCenterContext)
  if (!context) {
    throw new Error(
      'useCommandCenter must be used within a CommandCenterProvider',
    )
  }
  return context
}
