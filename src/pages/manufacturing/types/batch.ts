// Tipos da seção "Fabricação → Lotes".
// Espelham ManufacturingBatchEntity.serialize() do backend ews023.

import type { ManufacturedBoardType } from './devices'

// Lote de fabricação.
export interface IManufacturingBatch {
  id: string
  createdAt: string
  updatedAt?: string
  state?: string
  boardType: ManufacturedBoardType
  pcbModel: string | null
  operator: string
  plannedQty: number
  notes: string | null
  manufacturedAt: string | null
  // Presente só quando a relação devices foi carregada (detalhe/:id).
  producedQty?: number
}

// Corpo de POST /manufacturing-batches (CreateManufacturingBatchDTO).
export interface CreateBatchPayload {
  boardType: ManufacturedBoardType
  operator: string
  pcbModel?: string
  plannedQty?: number
  notes?: string
  manufacturedAt?: string
}

// Corpo de POST /manufacturing-batches/:id/devices (SeedDevicesDTO).
// Aloca N identidades (serial + uuid + QR) para o lote.
export interface SeedDevicesPayload {
  quantity: number
  operator?: string
  pcbModel?: string
  firmwareVersion?: string
}
