/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo, type FC } from 'react'
import type { IDraftSettings } from '@/pages/legacy/types'
import type { KeyValue } from '@/types/common'
import { SkeletonCard } from '../skeleton-card'
import { draftSettingsTransformers } from './transformers'
import { DraftSettingsForm } from './form'
import toast from 'react-hot-toast'

interface DraftSettingsProps {
  serialNumber: string
  data: IDraftSettings
  loading?: boolean
  fnPost: (data: any) => Promise<any>
}

const emptyValueFallbacks = [
  { key: 'DeliveryPassword', beauty: 'Senha-Entrega', value: '_' },
  {
    key: 'BluetoothDeviceAddress',
    beauty: 'Endereço-BT',
    value: '00:24:08:00:5E:75'
  },
  { key: 'BluetoothDeviceName', beauty: 'Nome-BT', value: 'MDLK_27' }
]

const DraftSettings: FC<DraftSettingsProps> = ({
  serialNumber,
  data,
  loading = false,
  fnPost
}) => {
  const { mapSettingsToBeauty, mapBeautyToSettings } =
    draftSettingsTransformers()

  const draftSettings = useMemo(() => {
    const settings = data?.payload?.settings ?? {}
    const metadata = data?.payload?.metadata ?? {}

    return mapSettingsToBeauty(settings, metadata)
  }, [data])

  const initialValues: {
    [key: string]: any
  } = useMemo(() => {
    const newFields = {
      newDSKey: undefined,
      newDSValue: undefined
    }

    let dfFields = {}

    for (const setting of draftSettings) {
      dfFields = { ...dfFields, [setting.key]: setting.value }
    }

    return { ...dfFields, ...newFields }
  }, [draftSettings])

  const formSubmit = (values: { [key: string]: any }) => {
    const metadata = data?.payload?.metadata

    const { newDSKey, newDSValue, ...currentValues } = values
    const newKey = typeof newDSKey === 'string' ? newDSKey.trim() : ''
    const allValues = newKey
      ? { ...currentValues, [newKey]: newDSValue ?? '' }
      : currentValues

    const beautyList: KeyValue[] = Object.entries(allValues)
      .filter(
        ([key, value]) => !(key.startsWith('undefined') || value === undefined)
      )
      .map(([key, value]) => {
        if (value !== '') return { key, value }
        const fallback = emptyValueFallbacks.find(
          (item) => key === item.key || key.includes(item.beauty)
        )
        return { key, value: fallback ? fallback.value : value }
      })

    const emptyKeys = beautyList
      .filter(({ value }) => value === '' || value === null)
      .map(({ key }) => key)

    if (emptyKeys.length > 0) {
      toast.error(
        `Todos os valores devem ser preenchidos: ${emptyKeys.join(', ')}`
      )
      return
    }

    const settings = mapBeautyToSettings(beautyList, metadata)

    toast.promise(fnPost({ modulocker: serialNumber, settings }), {
      loading: 'Enviando...',
      success: 'Draft Settings atualizado com sucesso',
      error: 'Falha ao atualizar o Draft Settings'
    })
  }

  if (loading) {
    return <SkeletonCard mode="keyvalue" lineCount={12} />
  }

  return (
    <DraftSettingsForm
      initialValues={initialValues}
      formSubmit={formSubmit}
      list={draftSettings}
      canAdd
    />
  )
}

export { DraftSettings }
export { DraftSettingsForm, DraftSettingsFormSkeleton } from './form'
