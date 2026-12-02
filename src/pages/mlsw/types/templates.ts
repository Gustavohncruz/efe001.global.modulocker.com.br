import type { BoxList } from '@/pages/template/types'
import type { PaginationInfo } from '@/types/common'

/**
 * Um módulo do template, como o `serialize` do ews008 devolve.
 *
 * `boxes` é o mesmo `BoxList` de `template` — é o que o `boxesSize` consome
 * para desenhar o armário, e por isso o desenho do MLSW reusa o `BuilderLocker`
 * em vez de ter um próprio.
 */
export interface IMlswTemplateModule {
  id: string
  code: string
  description: string
  isHmi: boolean
  address: number
  boxes: BoxList[]
}

export interface IMlswTemplate {
  id: string
  code: string
  description: string
  /** Ausente na criação e presente na listagem e no detalhe */
  modules?: IMlswTemplateModule[]
}

export interface IMlswTemplateListResponse {
  data: IMlswTemplate[]
  info: PaginationInfo
}
