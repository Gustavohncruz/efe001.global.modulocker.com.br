import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { IVoltsDeviceFormValues } from '../../types'
import {
  useServicesGetVoltsDeviceById,
  useServicesVoltsDevicesActions
} from '../services'
import { FormDeviceDetails } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const editHeader = childHeader(commonHeaders.voltstation.devices, {
  title: 'Detalhes do Dispositivo',
  goBack: '/voltstation/devices'
})

const VoltstationDevicesEdit = () => {
  const { deviceId: paramDeviceId } = useParams<{ deviceId: string }>()
  const deviceId = paramDeviceId ?? ''
  const navigate = useNavigate()

  const listPath = useOriginPath('/voltstation/devices')

  const { deviceData, loadingDevice } = useServicesGetVoltsDeviceById(deviceId)
  const { putDevicesUpdate, loadingUpdate } = useServicesVoltsDevicesActions()

  const initialValues: IVoltsDeviceFormValues = useMemo(
    () => ({
      serialNumber: deviceData?.serialNumber ?? '',
      id: deviceData?.id ?? '',
      description: deviceData?.description ?? '',
      activeted: deviceData?.activeted ?? false,
      brokerPassword: deviceData?.brokerPassword ?? '',
      vsc: deviceData?.vsc ?? '',
      disabled: deviceData?.disabled ?? false
    }),
    [deviceData]
  )

  const handleSubmit = (values: IVoltsDeviceFormValues) => {
    toast
      .promise(
        putDevicesUpdate({
          serialNumber: deviceData?.serialNumber ?? '',
          description: values.description,
          activeted: deviceData?.activeted,
          disabled: values.disabled
        }),
        {
          loading: 'Salvando...',
          success: 'Dispositivo atualizado com sucesso!'
        }
      )
      .then(() => navigate(listPath))
  }

  return (
    <ContentWrapper contentHeader={editHeader}>
      <PageContent>
        <FormDeviceDetails
          initialValues={initialValues}
          onSubmit={handleSubmit}
          loading={loadingDevice || loadingUpdate}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default VoltstationDevicesEdit
