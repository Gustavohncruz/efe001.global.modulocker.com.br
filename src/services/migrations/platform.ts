/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  CreatePlatformMigrationPayload,
  IPlatformMigration,
  IPlatformMigrationItem
} from '@/pages/migrations/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

const BASE = '/platform-migrations'

export const useGetPlatformMigrationsService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: BASE,
      params
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IPlatformMigration[]
      info: PaginationInfo
    },
    ...rest
  }
}

// Detalhe da campanha (sem os itens). Passe { refreshInterval } para acompanhar
// os contadores em tempo real enquanto a migração roda.
export const useGetPlatformMigrationByIdService = (
  id?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `${BASE}/${id}`
    },
    undefined,
    { enabled: Boolean(id), ...options }
  )

  return {
    data: data as IPlatformMigration,
    ...rest
  }
}

// Itens (dispositivos, com a trilha de etapas) de uma migração, paginados e
// filtrados no backend. O id vem DEPOIS do segmento `items` — contrato congelado
// do M03 (ews023 `platform-migration.controller.ts`, `@Get('items/:id')`);
// "corrigir" para `/:id/items` cai no `@Get(':id')` e devolve 404.
export const useGetPlatformMigrationItemsService = (
  migrationId: string | undefined,
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `${BASE}/items/${migrationId}`,
      params
    },
    undefined,
    { enabled: Boolean(migrationId), ...options }
  )

  return {
    data: data as {
      data: IPlatformMigrationItem[]
      info: PaginationInfo
    },
    ...rest
  }
}

// Cria a campanha: a inserção dos itens é o que dispara a execução. O backend
// devolve a migração já serializada, dando para navegar direto ao detalhe.
export const usePostPlatformMigrationCreateService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'POST')

  const postPlatformMigrationCreate = async (
    data: CreatePlatformMigrationPayload
  ) => (await mutate({ data })) as IPlatformMigration

  return { mutate: postPlatformMigrationCreate, ...rest }
}

// Adianta a execução da campanha agendada (zera o adiamento do initAt).
export const usePostPlatformMigrationRunNowService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'POST')

  const postPlatformMigrationRunNow = async (id: string) =>
    (await mutate({ url: `${BASE}/run-now/${id}` })) as IPlatformMigration

  return { mutate: postPlatformMigrationRunNow, ...rest }
}

// Refaz um item que falhou/travou (único jeito sancionado de redisparar).
export const usePostPlatformMigrationItemRetryService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'POST')

  const postPlatformMigrationItemRetry = async (itemId: string) =>
    (await mutate({
      url: `${BASE}/items/retry/${itemId}`
    })) as IPlatformMigrationItem

  return { mutate: postPlatformMigrationItemRetry, ...rest }
}
