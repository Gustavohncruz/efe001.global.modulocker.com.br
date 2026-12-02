import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { IconUserShield } from '@tabler/icons-react'
import {
  AddItemButton,
  CardList,
  IconTextButton,
  RefreshButton,
  Search
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import { useListingFilters } from '@/contexts/filters-context'
import { PageTitles } from '@/services/filters'
import { useLoginStore } from '@/store'
import type { IVoltsDeviceResponse } from '../../types'
import {
  useServicesGetVoltsDevices,
  useServicesVoltsDevicesActions
} from '../services'
import { DeviceCard, ModalGenerateDevices, ModalSelectOwner } from '../components'
import { commonHeaders } from '@/helpers/headers'

const devicesHeader: ContentHeader = commonHeaders.voltstation.devices

const DevicesList = () => {
  const [selectedDevices, setSelectedDevices] = useState<string[]>([])
  const [modalGenerate, setModalGenerate] = useState(false)
  const [modalOwnerList, setModalOwnerList] = useState(false)

  const { theme } = useTheme()
  const { activeFilters } = useListingFilters()
  const { currentAccount } = useLoginStore()

  const isBackoffice = useMemo(
    () => currentAccount?.type === 'backoffice',
    [currentAccount]
  )

  const {
    devicesData,
    devicesInfo,
    getVoltsDevices,
    loadingDevices,
    refreshingDevices
  } = useServicesGetVoltsDevices(activeFilters)

  const {
    putDevicesLinkOwner,
    loadingLinkOwner,
    postDevicesTransfer,
    loadingTransfer
  } = useServicesVoltsDevicesActions()

  const data = useMemo(
    () => ({
      list: devicesData || [],
      info: devicesInfo
    }),
    [devicesData, devicesInfo]
  )

  const handleSelectDevice = (deviceId: string) => {
    setSelectedDevices((devices) =>
      devices.includes(deviceId)
        ? devices.filter((selectedId) => selectedId !== deviceId)
        : [...devices, deviceId]
    )
  }

  const handleDevicesGenerated = () => {
    setModalGenerate(false)
    getVoltsDevices()
  }

  const handleLinkDevices = (ownerId: string) => {
    const plural = selectedDevices.length > 1 ? 's' : ''
    const request = isBackoffice
      ? putDevicesLinkOwner({ ownerId, voltstations: [...selectedDevices] })
      : postDevicesTransfer({ ownerId, devices: [...selectedDevices] })

    toast.promise(
      request.then(() => {
        setSelectedDevices([])
        setModalOwnerList(false)
        getVoltsDevices()
      }),
      {
        loading: 'Atribuindo administrador...',
        success: isBackoffice
          ? `Dispositivo${plural} vinculado${plural} com sucesso!`
          : `Dispositivo${plural} transferido${plural} com sucesso!`
      }
    )
  }

  const refreshing = useMemo(
    () => refreshingDevices || loadingLinkOwner || loadingTransfer,
    [refreshingDevices, loadingLinkOwner, loadingTransfer]
  )

  return (
    <>
      <ContentWrapper contentHeader={devicesHeader}>
        <PageContent>
          <div className="flex justify-between items-start gap-2">
            <Search
              onRefresh={() => getVoltsDevices()}
              refreshing={loadingDevices || refreshing}
              filters={PageTitles.VOLTS_DEVICES}
            />
            <AddItemButton
              label="+ Gerar"
              onClick={() => setModalGenerate(true)}
              permission={['backoffice']}
            />
          </div>
          <div className="flex justify-between items-center w-full">
            <div className="flex items-center gap-3">
              {selectedDevices.length > 0 && (
                <>
                  <span
                    className="text-sm font-medium"
                    style={{ color: theme.text.secondary }}
                  >
                    {selectedDevices.length} selecionado
                    {selectedDevices.length === 1 ? '' : 's'}
                  </span>
                  <IconTextButton
                    icon={<IconUserShield size={18} />}
                    label="Atribuir administrador"
                    onClick={() => setModalOwnerList(true)}
                  />
                </>
              )}
            </div>
            <RefreshButton
              onClick={() => getVoltsDevices()}
              loading={loadingDevices || refreshing}
              desktopOnly
            />
          </div>
          <CardList<IVoltsDeviceResponse>
            skeletonCount={Number(activeFilters.limit) || undefined}
            data={data.list}
            loading={loadingDevices || refreshingDevices}
            paginationInfo={data.info}
            renderCard={(device) => (
              <DeviceCard
                data={device}
                selected={selectedDevices.includes(device.id)}
                onSelect={handleSelectDevice}
                refetch={getVoltsDevices}
              />
            )}
          />
        </PageContent>
      </ContentWrapper>

      {modalGenerate && (
        <ModalGenerateDevices
          open={modalGenerate}
          onClose={() => setModalGenerate(false)}
          onConfirm={handleDevicesGenerated}
        />
      )}

      {modalOwnerList && (
        <ModalSelectOwner
          open={modalOwnerList}
          loading={loadingLinkOwner || loadingTransfer}
          onClose={() => setModalOwnerList(false)}
          onConfirm={handleLinkDevices}
        />
      )}
    </>
  )
}

export { DevicesList }
