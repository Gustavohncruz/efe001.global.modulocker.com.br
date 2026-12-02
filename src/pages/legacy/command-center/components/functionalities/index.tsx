import type { FC } from 'react'
import type { CurrentView } from '../../../types'
import { DraftSettingsViewer } from './draft-settings'
import { NetAdaptStatViewer } from './net-adapt-stat'
import { BoxNormalizeViewer } from './box-normalize'
import { ListDbViewer } from './list-db'
import { CarrierDataViewer } from './carrier-data'
import { CarrierConnectionViewer } from './carrier-connection'
import { ConnectionDetailsViewer } from './connection-details'
import { ActiveTransactionListViewer } from './active-transaction-list'
import { TerminateTransactionListViewer } from './terminate-transaction-list'

const functionalityComponents: Partial<
  Record<CurrentView, FC<{ serialNumber: string; mlId: string }>>
> = {
  DraftSettings: DraftSettingsViewer,
  BoxNormalize: BoxNormalizeViewer,
  NetAdaptStat: NetAdaptStatViewer,
  ListDB: ListDbViewer,
  CarrierData: CarrierDataViewer,
  CarrierConnection: CarrierConnectionViewer,
  ConnectionDetails: ConnectionDetailsViewer,
  ActiveTransactionList: ActiveTransactionListViewer,
  TerminateTransactionList: TerminateTransactionListViewer,
}

const resolveFunctionality = (
  currentView: CurrentView | null,
): FC<{ serialNumber: string; mlId: string }> | null => {
  if (!currentView) return null
  return functionalityComponents[currentView] ?? null
}

export { resolveFunctionality }
