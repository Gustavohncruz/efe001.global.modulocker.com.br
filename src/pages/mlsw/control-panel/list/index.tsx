import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import toast from 'react-hot-toast'
import {
  FieldCard,
  InfoBanner,
  RefreshButton,
  Spinner,
  StatusBadge
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import { SelectMlsw } from '../../components'
import { formatDateTime } from '../../modulockers/components'
import { useServicesMlswOptions } from '../../modulockers/services'
import type { IBoxCell, IMlsw, IMlswLiveStatus } from '../../types'
import {
  ActionTiles,
  BoxGrid,
  CabinetLegend,
  CabinetStatus,
  ModalBoxDetail,
  ModalExecSql,
  ShellTerminal
} from '../components'
import { useServicesKnownStatus } from '../services'

const controlPanelHeader: ContentHeader = commonHeaders.mlsw.controlPanel

const ControlPanelList = ({ serialNumber }: { serialNumber?: string }) => {
  const { theme } = useTheme()
  const navigate = useNavigate()
  const origin = useCurrentPathWithFilters()

  const [serial, setSerial] = useState(serialNumber ?? '')
  const [live, setLive] = useState<IMlswLiveStatus | null>(null)
  const [selectedBox, setSelectedBox] = useState<number | undefined>()
  const [boxModalOpen, setBoxModalOpen] = useState(false)
  const [sqlOpen, setSqlOpen] = useState(false)
  const [terminalOpen, setTerminalOpen] = useState(false)

  const { mlswData } = useServicesMlswOptions()

  useEffect(() => {
    if (serialNumber && serialNumber !== serial) setSerial(serialNumber)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialNumber])

  const selected = useMemo<IMlsw | null>(
    () =>
      ((mlswData ?? []) as IMlsw[]).find(
        (device) => device.serialNumber === serial
      ) ?? null,
    [mlswData, serial]
  )

  const {
    knownStatus,
    getKnownStatus,
    loadingKnown,
    readLiveStatus,
    readingLive
  } = useServicesKnownStatus(selected?.serialNumber)

  const presence = knownStatus?.presence
  const online = !!presence?.online

  const boxes = useMemo<IBoxCell[]>(() => {
    if (live?.boxes?.length)
      return live.boxes.map((box) => ({
        tag: box.tag,
        enrolled: box.enrolled,
        occupied: box.occupied,
        doorClosed: box.doorClosed,
        size: box.size,
        userDoc: box.rent?.userDoc,
        rentDeviceId: box.rent?.id,
        startedAt: box.rent?.startedAt
      }))

    return (knownStatus?.boxes ?? []).map((box) => ({
      tag: box.box,
      enrolled: box.enrolled,
      occupied: box.occupied,
      doorClosed: box.doorClosed,
      size: box.size,
      tampered: box.tampered,
      userDoc: box.userDoc,
      rentDeviceId: box.rentDeviceId
    }))
  }, [live, knownStatus])

  const source = useMemo(() => {
    if (live)
      return {
        label: `Leitura ao vivo de ${formatDateTime(live.at)}`,
        live: true
      }

    if (knownStatus?.at)
      return {
        label: `Último reporte do equipamento em ${formatDateTime(knownStatus.at)}`,
        live: false
      }

    return { label: 'O equipamento ainda não reportou nada', live: false }
  }, [live, knownStatus])

  const infoFields = useMemo(() => {
    const fields = [
      {
        label: 'App',
        value: live?.build?.appVersion ?? presence?.appVersion ?? '-'
      },
      {
        label: 'Android',
        value: live?.build?.androidVersion ?? presence?.androidVersion ?? '-'
      }
    ]

    if (live?.power)
      fields.push(
        { label: 'AC', value: live.power.ac ? 'Presente' : 'Ausente' },
        {
          label: 'Bateria',
          value: live.power.battery ? 'Conectada' : 'Desconectada'
        }
      )

    if (live?.network)
      fields.push({
        label: 'Rede',
        value: `${live.network.mode} ${live.network.ip}`
      })

    return fields
  }, [live, presence])

  const selectedCell = boxes.find((box) => box.tag === selectedBox)

  const handleChangeSerial = (value: string) => {
    setSerial(value)
    setLive(null)
    setSelectedBox(undefined)
    navigate(`/mlsw/painel/${value}`)
  }

  const handleReadLive = () => {
    toast
      .promise(readLiveStatus(), {
        loading: 'Lendo o equipamento...',
        success: 'Leitura ao vivo concluída!',
        error: 'O equipamento não respondeu.'
      })
      .then((status) => setLive(status))
  }

  const handleSelectBox = (tag: number) => {
    const cell = boxes.find((box) => box.tag === tag)

    setSelectedBox(tag)

    if (cell?.occupied) setBoxModalOpen(true)
  }

  return (
    <ContentWrapper contentHeader={controlPanelHeader}>
      <PageContent>
        <Spinner active={loadingKnown} />

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-[280px] flex-1 sm:max-w-[520px]">
            <SelectMlsw serialNumber={serial} onChange={handleChangeSerial} />
          </div>

          <RefreshButton
            onClick={handleReadLive}
            loading={readingLive}
            refreshOff={!selected || !online || readingLive}
          />
        </div>

        {!selected && (
          <span className="text-sm" style={{ color: theme.text.opacity }}>
            Escolha um equipamento para ver o painel.
          </span>
        )}

        {!!selected && (
          <>
            {!online && (
              <InfoBanner variant="warning">
                O equipamento não está no ar
                {presence?.connected === false && presence?.appAlive
                  ? ' — a aplicação reportou há pouco, mas ele não está conectado ao broker.'
                  : presence?.connected
                    ? ' — está no broker, mas a aplicação não reporta há minutos.'
                    : '.'}{' '}
                O painel mostra o último dado conhecido; comandos ficam
                indisponíveis até ele voltar.
              </InfoBanner>
            )}

            <div
              className="flex flex-col gap-4 rounded-xl border p-4"
              style={{
                borderColor: theme.border.secondary,
                backgroundColor: theme.background.primary
              }}
            >
              <StatusBadge dot tone={source.live ? 'success' : 'default'}>
                {source.label}
              </StatusBadge>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {infoFields.map((field) => (
                  <FieldCard
                    key={field.label}
                    label={field.label}
                    value={field.value}
                  />
                ))}
              </div>

              {!!live?.bridges?.length && (
                <div className="flex flex-wrap gap-2">
                  {live.bridges.map((bridge) => (
                    <StatusBadge
                      key={bridge.address}
                      dot
                      tone={bridge.online ? 'success' : 'error'}
                    >
                      {`Bridge ${bridge.address}${bridge.isHdmi ? ' (MCM)' : ''}`}
                    </StatusBadge>
                  ))}
                </div>
              )}

              <hr style={{ borderColor: theme.border.secondary }} />

              <div className="flex flex-wrap items-center gap-3">
                <span className="text-base font-semibold">
                  Armários do equipamento
                </span>
                <CabinetLegend />
              </div>

              {selected.template?.modules?.length ? (
                <CabinetStatus
                  template={selected.template}
                  boxes={boxes}
                  selected={selectedBox}
                  onSelect={handleSelectBox}
                />
              ) : (
                <BoxGrid boxes={boxes} />
              )}

              <hr style={{ borderColor: theme.border.secondary }} />

              <ActionTiles
                serialNumber={selected.serialNumber}
                online={online}
                onOpenTerminal={() => setTerminalOpen(true)}
                onOpenSql={() => setSqlOpen(true)}
                onOpenSettings={() =>
                  navigate(`/mlsw/modulockers/${selected.id}/settings`, {
                    state: { from: origin }
                  })
                }
                onDone={() => getKnownStatus()}
              />
            </div>

            <ModalBoxDetail
              open={boxModalOpen}
              box={selectedCell}
              onClose={() => setBoxModalOpen(false)}
            />

            <ModalExecSql
              open={sqlOpen}
              serialNumber={selected.serialNumber}
              deviceLabel={selected.description || selected.serialNumber}
              online={online}
              onClose={() => setSqlOpen(false)}
            />

            <ShellTerminal
              open={terminalOpen}
              serialNumber={selected.serialNumber}
              deviceLabel={selected.description || selected.serialNumber}
              onClose={() => setTerminalOpen(false)}
            />
          </>
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export { ControlPanelList }
