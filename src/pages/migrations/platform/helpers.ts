// Lógica pura da criação de uma migração de plataforma. Fica fora dos
// componentes de propósito: é o que dá para testar sem montar árvore React.

import dayjs from 'dayjs'
import type { IArtifact } from '@/pages/manufacturing/types'
import {
  PlatformMigrationMode,
  type CreatePlatformMigrationPayload,
  type IPlatformMigrationDevicePayload
} from '../types'

// deviceType do artefato instalado pela migração. Espelha o catálogo canônico
// do backend (ArtifactDeviceType.ML_CONDO_EVO) — é contrato com a API e com as
// pipelines de CI, não rótulo de tela: não traduzir nem renomear aqui.
export const EVO_ARTIFACT_DEVICE_TYPE = 'mlCondoEvo'

export type ScheduleMode = 'immediate' | 'scheduled'

// Um dispositivo escolhido no formulário. `targetSerialNumber` fica vazio
// enquanto o operador não escolher o destino daquela origem — e no modo de mesmo
// serial nunca é preenchido.
export interface IPlatformMigrationFormDevice {
  serialNumber: string
  targetSerialNumber: string
}

export interface IPlatformMigrationFormValues {
  description: string
  scheduleMode: ScheduleMode
  migrationMode: PlatformMigrationMode
  initAt: string
  evoArtifactId: string
  devices: IPlatformMigrationFormDevice[]
}

/**
 * Mantém só os artefatos do tipo pedido. A listagem já vem filtrada do servidor
 * (`deviceType[eq]`); isto é a garantia de que um firmware de controladora nunca
 * aparece no seletor caso o parâmetro seja ignorado.
 */
export const filterArtifactsByDeviceType = (
  artifacts: IArtifact[] | undefined,
  deviceType: string
): IArtifact[] =>
  (artifacts ?? []).filter((artifact) => artifact.deviceType === deviceType)

/** Mais novo primeiro, comparando a versão numericamente ('1.10' > '1.9'). */
export const sortArtifactsByVersionDesc = (
  artifacts: IArtifact[]
): IArtifact[] =>
  [...artifacts].sort((a, b) =>
    (b.version ?? '').localeCompare(a.version ?? '', undefined, {
      numeric: true
    })
  )

/**
 * Dispositivos no formato que o backend exige: sem espaço em volta, sem origem
 * vazia e sem origem repetida (a validação do use-case responde 400 se repetir).
 * O destino é preservado como veio, já trimado; quem decide se ele é obrigatório
 * é o modo da campanha.
 */
export const normalizeDevices = (
  devices: IPlatformMigrationFormDevice[]
): IPlatformMigrationFormDevice[] => {
  const seen = new Set<string>()

  return (devices ?? []).reduce<IPlatformMigrationFormDevice[]>(
    (acc, device) => {
      const serialNumber = (device?.serialNumber ?? '').trim()
      if (!serialNumber || seen.has(serialNumber)) return acc

      seen.add(serialNumber)
      acc.push({
        serialNumber,
        targetSerialNumber: (device?.targetSerialNumber ?? '').trim()
      })
      return acc
    },
    []
  )
}

/** Origens que ainda não têm destino escolhido. Só importa no modo `newSerial`. */
export const devicesMissingTarget = (
  devices: IPlatformMigrationFormDevice[]
): IPlatformMigrationFormDevice[] =>
  normalizeDevices(devices).filter((device) => !device.targetSerialNumber)

/**
 * O que ainda falta para a migração poder ser criada, na ordem em que aparece
 * na tela. Alimenta o resumo do formulário — o operador nunca fica com um botão
 * bloqueado sem explicação.
 */
export const missingRequirements = (
  values: IPlatformMigrationFormValues
): string[] => {
  const missing: string[] = []

  if (!values.description.trim()) missing.push('Descrição')
  if (!values.evoArtifactId) missing.push('APK do EVO')
  if (normalizeDevices(values.devices).length === 0) missing.push('Dispositivos')
  if (
    values.migrationMode === PlatformMigrationMode.newSerial &&
    devicesMissingTarget(values.devices).length > 0
  )
    missing.push('Destino dos dispositivos')
  if (values.scheduleMode === 'scheduled' && !values.initAt)
    missing.push('Data de início')

  return missing
}

/**
 * Monta o corpo do POST /platform-migrations. `initAt` ausente = imediato: o
 * backend agenda para agora + uma folga curta, tempo de enfileirar o comando.
 */
export const buildCreatePayload = (
  values: IPlatformMigrationFormValues
): CreatePlatformMigrationPayload => ({
  description: values.description.trim(),
  evoArtifactId: values.evoArtifactId,
  migrationMode: values.migrationMode,
  // O destino só viaja no modo `newSerial`: mandá-lo no modo de mesmo serial
  // faz o backend recusar a criação inteira.
  devices: normalizeDevices(values.devices).map<IPlatformMigrationDevicePayload>(
    (device) =>
      values.migrationMode === PlatformMigrationMode.newSerial
        ? {
            serialNumber: device.serialNumber,
            targetSerialNumber: device.targetSerialNumber
          }
        : { serialNumber: device.serialNumber }
  ),
  ...(values.scheduleMode === 'scheduled' && values.initAt
    ? { initAt: dayjs(values.initAt).toISOString() }
    : {})
})
