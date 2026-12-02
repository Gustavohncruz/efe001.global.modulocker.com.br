import { createContext } from 'react'
import type { ParkStatusContextValue } from '../../types'

export const ParkStatusContext =
  createContext<ParkStatusContextValue | null>(null)
