/* eslint-disable @typescript-eslint/no-explicit-any */

import type { JSX, ReactNode } from 'react'
import type { SWRConfiguration } from 'swr'
import type { ACCOUNT_TYPES } from '@/constants/account-types'

export type AccountType = (typeof ACCOUNT_TYPES)[number]

export interface CustomSWRConfiguration extends SWRConfiguration {
  enabled?: boolean
  public?: boolean
}

export interface KeyValue {
  key: string
  value: any
}

export interface Pagination {
  offset?: number
  limit?: number
}

export interface PaginationInfo extends Pagination {
  size: number
  total: number
}

export type ContentHeader = {
  breadcrumbs?: string[]
  Icon: JSX.Element
  title: string
  /** Destino da seta de voltar quando a navegação não trouxe origem no `state.from`. */
  goBack?: string
  /** Intercepta a seta de voltar (ex.: confirmar descarte de formulário) no lugar de navegar para `goBack`. */
  onGoBack?: () => void
  /** Ações da página, à direita do título. */
  actions?: ReactNode
  /** Barra abaixo do título; fica visível com a página rolada. */
  toolbar?: ReactNode
}

export interface IFilter {
  attribute: any
  operators: string[] | 'search'
  mainOperator?: string
  type: string
  label: string
  enumValues: string[]
  enumLabels: string[]
  value?: string
  isLink?: boolean
  subFilterSettings?: {
    path: string
    showAttribute: string
    useAttribute: string
  }
}

export type List = {
  label: any
  value: any
}
