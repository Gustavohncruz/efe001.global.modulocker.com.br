import { useMemo } from 'react'
import { appDataStore } from '@/store'
import { withUiSettingsDefaults } from '@/helpers/ui-settings'

export const useUiSettings = () => {
  const uiSettings = appDataStore((state) => state.uiSettings)

  return useMemo(() => withUiSettingsDefaults(uiSettings), [uiSettings])
}
