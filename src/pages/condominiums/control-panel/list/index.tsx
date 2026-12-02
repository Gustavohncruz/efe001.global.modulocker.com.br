import { useEffect, useMemo, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import dayjs from 'dayjs'
import {
  IconBox,
  IconDatabaseOff,
  IconDeviceGamepad3,
  IconHistory,
  IconWifi,
  IconWifiOff
} from '@tabler/icons-react'
import {
  CodeValue,
  EmptyState,
  IconButton,
  RefreshButton,
  SelectSheet,
  Tooltip,
  type SelectSheetOption
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useGetCondoModulockers } from '@/services/condominiums'
import type { ContentHeader } from '@/types/common'
import type { ICondoModulockerResponse } from '@/pages/condominiums/types'
import {
  useControlPanelHistory,
  useControlPanelStatus,
  usePendingOperationsWatch
} from '../services'
import { pendingOperationsStore } from '../store/pending-operations.store'
import {
  BoxesStatus,
  BoxesStatusSkeleton,
  ControlPanelStats,
  ControlPanelStatsSkeleton,
  DeviceInfoPanels,
  ModulesBridge,
  StatusHistory
} from '../components'
import { commonHeaders } from '@/helpers/headers'

const CONTROL_PANEL_PATH = '/condominiums/controlpanel'

const controlpanelHeader: ContentHeader =
  commonHeaders.condominiums.controlPanel

const deviceMeta = (device: ICondoModulockerResponse): string => {
  const boxes = device.modules.reduce(
    (total, module) => total + (module.boxes?.length ?? 0),
    0
  )
  return `${boxes} boxes · ${device.modules.length} módulo · ${device.isOnline ? 'online' : 'offline'}`
}

const ControlPanelList = () => {
  const { serialNumber } = useParams<{ serialNumber: string }>()
  const navigate = useNavigate()

  const { status, loadingStatus, refreshStatus, automaticRead } =
    useControlPanelStatus(serialNumber)
  const {
    historyItems,
    activeHistoryDate,
    selectHistory,
    clearHistory,
    historyStatus,
    loadingHistory
  } = useControlPanelHistory(serialNumber)

  usePendingOperationsWatch(serialNumber, status, loadingStatus, refreshStatus)
  const dismissSettled = pendingOperationsStore((state) => state.dismissSettled)

  const effectiveStatus = activeHistoryDate ? historyStatus : status
  // Loading da fonte ativa: snapshot do histórico quando há amostra
  // selecionada, senão o status ao vivo.
  const effectiveLoading = activeHistoryDate ? loadingHistory : loadingStatus

  const hasData = !!effectiveStatus?.payload
  const showSkeleton = !!serialNumber && effectiveLoading && !hasData
  const showEmpty = !serialNumber || (!hasData && !showSkeleton)

  const { data, isLoading } = useGetCondoModulockers({
    limit: 9999,
    offset: 0,
    'order[asc]': 'serialNumber'
  })

  const devices = useMemo(() => data?.data ?? [], [data])

  // Idade da última leitura do status ao vivo (payload.clock.timestamp x agora).
  // O GET (queue-status) pode devolver dados antigos; acima de 2 min tratamos
  // como histórico, selecionando a amostra correspondente na timeline.
  const STALE_THRESHOLD_MIN = 2
  const liveClock = status?.payload?.clock?.timestamp
  const liveAgeMin = liveClock ? dayjs().diff(dayjs(liveClock), 'minute') : null
  const isStale = liveAgeMin !== null && liveAgeMin > STALE_THRESHOLD_MIN

  // Estado de conexão do dispositivo selecionado (usado quando o dado é atual).
  const isOnline = useMemo(
    () =>
      devices.find((device) => device.serialNumber === serialNumber)
        ?.isOnline ?? false,
    [devices, serialNumber]
  )

  // Quando o status ao vivo está defasado, seleciona automaticamente a amostra
  // correspondente do histórico (uma vez por dispositivo, sem impedir que o
  // usuário volte a fechar depois).
  const autoSelectedFor = useRef<string | null>(null)
  useEffect(() => {
    if (!serialNumber || loadingStatus) return
    if (autoSelectedFor.current === serialNumber) return
    if (!isStale || activeHistoryDate || !historyItems.length) return

    const match =
      historyItems.find((item) => item.fetchedAt === status?.fetchedAt) ??
      historyItems[0]

    if (match) {
      autoSelectedFor.current = serialNumber
      selectHistory(match)
    }
  }, [
    serialNumber,
    loadingStatus,
    isStale,
    activeHistoryDate,
    historyItems,
    status?.fetchedAt,
    selectHistory
  ])

  // Refaz o pedido de status ao vivo e reavalia o frescor: volta para a visão
  // ao vivo e libera a auto-seleção para reagir ao novo dado (atual ou defasado).
  // Os selos de falha e de sem confirmação saem: o grid passa a mostrar o dado
  // da leitura nova.
  const handleRefresh = () => {
    autoSelectedFor.current = null
    if (serialNumber) dismissSettled(serialNumber)
    clearHistory()
    refreshStatus()
  }

  const deviceOptions = useMemo<SelectSheetOption[]>(
    () =>
      devices.map((device) => ({
        value: device.serialNumber,
        title: device.serialNumber,
        subtitle: `${device.mlGroup?.ownerDescription ?? '-'} - ${device.description.toUpperCase()}`,
        meta: deviceMeta(device),
        online: device.isOnline
      })),
    [devices]
  )

  return (
    <ContentWrapper contentHeader={controlpanelHeader}>
      <PageContent>
        <div className="flex w-full flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="w-full md:w-1/2">
            <SelectSheet
              value={serialNumber}
              options={deviceOptions}
              onChange={(serial) => navigate(`${CONTROL_PANEL_PATH}/${serial}`)}
              icon={<IconBox size={22} />}
              sheetTitle="Selecionar Modulocker"
              placeholder="Selecione um modulocker"
              searchPlaceholder="Buscar por serial, nome ou descrição..."
              countLabel={(total) => `${total} dispositivos disponíveis`}
              emptyText="Nenhum dispositivo encontrado"
              loading={isLoading}
            />
          </div>

          {serialNumber && (
            <div className="flex justify-between items-center gap-3 md:justify-end">
              {/* Grupo unido: comandos (esq.) · refetch (meio) · status (dir.) */}
              <div className="flex items-center gap-1">
                <Tooltip text="Comandos">
                  <IconButton
                    onClick={() =>
                      navigate(`/condominiums/commands/${serialNumber}`)
                    }
                  >
                    <IconDeviceGamepad3 size={20} />
                  </IconButton>
                </Tooltip>
                <RefreshButton
                  onClick={handleRefresh}
                  loading={loadingStatus}
                />
                {hasData &&
                  (activeHistoryDate || isStale ? (
                    <Tooltip
                      text={
                        liveAgeMin !== null
                          ? `Dados históricos · última leitura há ${liveAgeMin} min`
                          : 'Dados históricos'
                      }
                    >
                      <span className="flex items-center text-amber-500">
                        <IconHistory size={20} />
                      </span>
                    </Tooltip>
                  ) : (
                    <Tooltip text={isOnline ? 'Online' : 'Offline'}>
                      <span
                        className={`flex items-center ${isOnline ? 'text-green-500' : 'text-gray-400'}`}
                      >
                        {isOnline ? (
                          <IconWifi size={20} />
                        ) : (
                          <IconWifiOff size={20} />
                        )}
                      </span>
                    </Tooltip>
                  ))}
              </div>
              <CodeValue valueType="copy">{serialNumber}</CodeValue>
            </div>
          )}
        </div>

        {showSkeleton && (
          <>
            <ControlPanelStatsSkeleton />
            <BoxesStatusSkeleton />
          </>
        )}

        {hasData && !showSkeleton && (
          <>
            <ControlPanelStats status={effectiveStatus} />
            <ModulesBridge status={effectiveStatus} />
            <DeviceInfoPanels status={effectiveStatus} />
            <StatusHistory
              items={historyItems}
              activeHistoryDate={activeHistoryDate}
              onSelect={selectHistory}
            />
            <BoxesStatus
              status={effectiveStatus}
              serialNumber={serialNumber}
              condoId={
                devices.find((device) => device.serialNumber === serialNumber)
                  ?.mlGroup?.ownerId
              }
              selectable={!activeHistoryDate}
              preserveSelection={!activeHistoryDate && automaticRead}
              loading={loadingStatus}
            />
          </>
        )}

        {showEmpty && (
          <EmptyState
            className="flex-1"
            message="Não há informações disponíveis"
            icon={<IconDatabaseOff size={40} />}
          />
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export { ControlPanelList }
