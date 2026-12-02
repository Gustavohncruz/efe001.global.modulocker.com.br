import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { SupportEditStore } from '@/pages/support/types'

export const supportEditStore = create(
  persist<SupportEditStore>(
    (set) => ({
      visit: null,
      setVisit: (visit) => set({ visit })
    }),
    { name: 'se' }
  )
)

export const useSupportStore = () => {
  const editVisit = {
    visit: supportEditStore((state) => state.visit),
    setVisit: supportEditStore((state) => state.setVisit)
  }

  return { editVisit }
}
