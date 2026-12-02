import type { ContentHeader } from '@/types/common'
import { commonHeaders } from '@/helpers/headers'
import { PageTitles } from '@/services/filters'

export type SupportVariantKey = 'legacy' | 'selfStorage'

export type SupportMlType = 'Legacy' | 'GuardaVolumes'

export interface SupportVariant {
  mlType: SupportMlType
  basePath: string
  header: ContentHeader
  pageTitle: (typeof PageTitles)[keyof typeof PageTitles]
  controlPanelPath?: (serialNumber: string) => string
}

export const supportVariants: Record<SupportVariantKey, SupportVariant> = {
  legacy: {
    mlType: 'Legacy',
    basePath: '/support/legacy',
    header: commonHeaders.support.legacy,
    pageTitle: PageTitles.SUPPORT_LEGACY,
    controlPanelPath: (serialNumber) =>
      `/support/legacy/controlpanel/${serialNumber}`
  },
  selfStorage: {
    mlType: 'GuardaVolumes',
    basePath: '/support/guarda-volumes',
    header: commonHeaders.support.selfStorage,
    pageTitle: PageTitles.SUPPORT_GV
  }
}
