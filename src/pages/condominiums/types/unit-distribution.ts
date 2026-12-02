/** Os nós da hierarquia que um modulocker atende; vazio é o padrão (todas as unidades). */
export interface IUnitDistributionItem {
  serialNumber: string
  kindValueIds: string[]
}

export interface IUnitDistributionPayload {
  modulockers: IUnitDistributionItem[]
}

/** Nó da árvore de unidades como o `GET /unit-kind-values/:condoId` devolve. */
export interface IUnitKindValueNode {
  id: string
  unitKindId: string
  value: string
  items?: IUnitKindValueNode[]
}
