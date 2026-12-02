import { useContext } from 'react'
import { ParkStatusContext } from '../context/park-status-context'

export const useParkStatusContext = () => {
  const context = useContext(ParkStatusContext)
  if (!context) {
    throw new Error(
      'useParkStatusContext must be used within a ParkStatusProvider'
    )
  }
  return context
}
