import type { ManufacturedBoardType } from './devices'

// Pacote de ferramentas de configuração de uma placa.
export interface IManufacturingTool {
  id: string
  createdAt: string
  updatedAt?: string
  state?: string
  boardType: ManufacturedBoardType
  version: string
  fileName: string
  file: string
  hash: string
  sizeBytes: number
  description: string | null
  bucketId: string
}
