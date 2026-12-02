import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ThemeMode } from '@/theme/theme'

export type ThemeStore = {
  activeTheme: ThemeMode
  setActiveTheme: (theme: ThemeMode) => void
}

export const themeStore = create(
  persist<ThemeStore>(
    (set) => ({
      activeTheme: 'light',
      setActiveTheme: (activeTheme) => set({ activeTheme }),
    }),
    { name: 'th' },
  ),
)
