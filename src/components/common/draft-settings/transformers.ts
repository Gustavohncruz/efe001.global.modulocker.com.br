/* eslint-disable @typescript-eslint/no-explicit-any */

import type { KeyValue } from "@/types/common"

type SettingsObject = { [key: string]: any }
type MetadataRecord = { [key: string]: IDraftSettingsMetaData }

interface IDraftSettingsMetaData {
  beauty: string
  description: string
  enumValues: string[]
  type: string
}

export const draftSettingsTransformers = () => {

  const mapSettingsToBeauty = (
    settings: SettingsObject,
    metadata?: MetadataRecord,
  ): KeyValue[] => {

    const settingsEntries = Object.entries(settings ?? {})

    if (!metadata) {
      return settingsEntries
        .map(([key, value]) => ({ key, value }))
        .sort((a, b) => a.key.localeCompare(b.key))
    }

    const metadataEntries = Object.entries(metadata)

    return settingsEntries
      .map(([key, value]) => {
        const beautyKey = metadataEntries.find(([metaKey]) => metaKey === key)?.[1]

        return {
          key: beautyKey?.beauty || key,
          value,
          description: beautyKey?.description,
          type: beautyKey?.type,
          enumValues: beautyKey?.enumValues,
        }
      })
      .sort((a, b) => a.key.localeCompare(b.key))
  }

  const mapBeautyToSettings = (
    beautyList: KeyValue[],
    metadata?: MetadataRecord,
  ): KeyValue[] => {

    if (!metadata) {
      return beautyList
    }

    const metadataEntries = Object.entries(metadata)

    return beautyList.map(({ key: beautyKey, value }) => {
      const originalKey =
        metadataEntries.find(([, meta]) => meta.beauty === beautyKey)?.[0] ||
        beautyKey

      return { key: originalKey, value }
    })
  }

  return {
    mapSettingsToBeauty,
    mapBeautyToSettings,
  }
}