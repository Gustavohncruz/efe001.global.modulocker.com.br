/**
 * Tela "Importação de Legado" — lista os condomínios que existem no Delphi e
 * permite abrir a pipeline de importação de um deles.
 *
 * Os campos são os do contrato do `ec010`
 * (`ews027/legacy-import/legacy-condo-list-item.interface.ts`), acrescidos de
 * `imported`, que o ews034 anexa por join local.
 */

export interface ILegacyCondo {
  /** `UUIDINSTALL` do Delphi — é também o `id` do condomínio no ews034 */
  id: string
  site: string
  description: string
  cnpj: string
  razaoSocial: string
  mcmCount: number
  userCount: number
  /**
   * MCMs ativos. É o próprio critério que o leitor do ews027 usa para o filtro
   * `active`/`inactive` (`COUNT(MLMCM WHERE STMCM = 1) > 0`), então derivar a
   * situação daqui não inventa semântica — repete a do backend.
   */
  activeMcmCount: number
  businessModel: number
  lastTransactionAt: string
  /**
   * **Não** significa "existe no ews034" — o condomínio sempre já existe lá.
   * Significa "tem pipeline `Applied`".
   */
  imported: boolean
}

export interface ILegacyCondosResponse {
  data: ILegacyCondo[]
  info: { total: number; offset: number; limit: number }
}

/**
 * Filtro da listagem.
 *
 * **Só `active` e `inactive` existem no backend.** O contrato é
 * `'active' | 'inactive' | 'all'`, e o leitor do ews027 ignora qualquer outro
 * valor, caindo no comportamento de `all`.
 *
 * `imported` é filtro **do cliente**, aplicado sobre a flag `imported` que o
 * ews034 anexa. Isso tem uma limitação honesta: filtra só a página carregada,
 * não o conjunto. Mandar `status=imported` para o backend seria pior — voltaria
 * tudo, silenciosamente, parecendo que o filtro funcionou.
 */
export const LEGACY_CONDO_FILTER = {
  All: 'all',
  Active: 'active',
  Inactive: 'inactive',
  Imported: 'imported'
} as const

export type LegacyCondoFilter =
  (typeof LEGACY_CONDO_FILTER)[keyof typeof LEGACY_CONDO_FILTER]
