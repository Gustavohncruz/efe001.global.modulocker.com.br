import { useMemo, useState } from 'react'
import dayjs from 'dayjs'
import toast from 'react-hot-toast'
import {
  IconAppWindow,
  IconBan,
  IconBolt,
  IconDeviceGamepad3,
  IconDeviceTablet,
  IconHistory,
  IconLockOpen,
  IconRestore,
  IconSettingsAutomation,
  IconTrash,
  type Icon as TablerIcon
} from '@tabler/icons-react'
import {
  CodeValue,
  CustomTable,
  FieldCard,
  FunctionalButton,
  Modal,
  RefreshButton,
  SectionTitle,
  SelectionToolbar
} from '@/components/common'
import { useAnimatedViewer } from '@/hooks/useAnimatedViewer'
import { useTheme } from '@/theme'
import { useBoxActions, type BoxActionKey } from '../hooks/use-box-actions'
import { useControlPanelStatus } from '../hooks/use-control-panel-status'
import { useServicesGvSet, useServicesResetApp } from '../services'
import { CommandCenter } from './command-center'
import { customColumns } from './custom-columns'
import { SetPreview } from './set-preview'
import { Modules, ModulockerStatus } from './view-components'
import { History, StatusDetails } from './viewers'

type ViewerMode = 'history' | 'energy' | 'tablet' | 'system'

interface ConfirmAction {
  title: string
  message: string
  fn: () => void
}

const VIEWERS: { mode: ViewerMode; label: string; Icon: TablerIcon }[] = [
  { mode: 'history', label: 'Histórico', Icon: IconHistory },
  { mode: 'energy', label: 'Energia', Icon: IconBolt },
  { mode: 'tablet', label: 'Tablet', Icon: IconDeviceTablet },
  { mode: 'system', label: 'Sistema', Icon: IconAppWindow }
]

const BOX_ACTION_ICONS: Record<BoxActionKey, TablerIcon> = {
  lock: IconBan,
  unlock: IconLockOpen,
  cancel: IconTrash,
  restore: IconSettingsAutomation
}

const formatDateTime = (value?: string) =>
  value ? dayjs(value).format('DD/MM/YYYY HH:mm:ss') : '-'

const DevicePanel = ({ serialNumber }: { serialNumber: string }) => {
  const { theme, isMobile } = useTheme()

  const [viewerMode, setViewerMode] = useState<ViewerMode | null>(null)
  const [commandsOpen, setCommandsOpen] = useState(false)
  const [modalConfirm, setModalConfirm] = useState<ConfirmAction | null>(null)

  const { visible: viewerVisible, content: viewerContent } =
    useAnimatedViewer(viewerMode)

  const {
    status,
    boxes,
    intervals,
    connection,
    readAt,
    historyDate,
    setHistoryDate,
    getStatus,
    loadingStatus,
    refreshingStatus,
    mlId
  } = useControlPanelStatus(serialNumber)

  const { set } = useServicesGvSet(serialNumber)
  const { postResetApp, loadingResetApp } = useServicesResetApp()

  const {
    selectedTags,
    selectedCount,
    toggleBox,
    toggleAllBoxes,
    boxActions,
    loadingBoxActions
  } = useBoxActions(serialNumber, boxes, getStatus)

  const columns = useMemo(
    () =>
      customColumns({
        selectedTags,
        onSelectBox: (tag) => toggleBox(String(tag))
      }),
    [selectedTags, toggleBox]
  )

  const fetchingStatus = loadingStatus || refreshingStatus
  const iconColor = theme.text.secondary

  const toggleViewer = (mode: ViewerMode) =>
    setViewerMode((current) => (current === mode ? null : mode))

  const handleResetApp = () =>
    toast
      .promise(postResetApp(serialNumber), {
        loading: 'Enviando...',
        success: 'Reset do App enviado!',
        error: 'Erro ao enviar o Reset do App.'
      })
      .catch(() => undefined)
      .finally(() => setModalConfirm(null))

  const systemData = {
    systemClock: formatDateTime(status?.system?.systemClock),
    version: status?.system?.version ?? '-'
  }

  return (
    <>
      <div className="flex flex-col gap-3">
        <SectionTitle
          title="Equipamento"
          action={
            <RefreshButton onClick={getStatus} loading={fetchingStatus} />
          }
        />
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 flex flex-col gap-4 md:col-span-7">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <FieldCard
                label="Status"
                loading={loadingStatus}
                value={<ModulockerStatus connection={connection} />}
              />
              <FieldCard
                label="Número de série"
                value={<CodeValue valueType="copy">{serialNumber}</CodeValue>}
              />
              <FieldCard
                label={historyDate ? 'Leitura do histórico' : 'Última leitura'}
                loading={loadingStatus}
                value={formatDateTime(readAt)}
              />
            </div>
            <Modules modules={status?.modules} loading={loadingStatus} />
          </div>
          <div className="col-span-12 md:col-span-5 md:flex md:items-start md:justify-end">
            <SetPreview set={set} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <FunctionalButton
            label={isMobile ? 'Comandos' : 'Central de Comandos'}
            Icon={<IconDeviceGamepad3 size={18} color={iconColor} />}
            fn={() => setCommandsOpen((open) => !open)}
            active={commandsOpen}
          />
          <FunctionalButton
            label="Reset do App"
            Icon={<IconRestore size={18} color={iconColor} />}
            fn={() =>
              setModalConfirm({
                title: 'Reset do App',
                message: 'Tem certeza que deseja efetuar o Reset do App?',
                fn: handleResetApp
              })
            }
          />
          {VIEWERS.map(({ mode, label, Icon }) => (
            <FunctionalButton
              key={mode}
              label={label}
              Icon={<Icon size={18} color={iconColor} />}
              fn={() => toggleViewer(mode)}
              active={viewerMode === mode}
            />
          ))}
        </div>
      </div>

      {commandsOpen && <CommandCenter serialNumber={serialNumber} mlId={mlId} />}

      {viewerContent !== null && (
        <div
          style={{
            opacity: viewerVisible ? 1 : 0,
            transform: viewerVisible ? 'translateY(0)' : 'translateY(-8px)',
            transition: 'opacity 300ms ease, transform 300ms ease'
          }}
        >
          {viewerContent === 'history' && (
            <History
              intervals={intervals}
              historyDate={historyDate}
              onSelect={setHistoryDate}
            />
          )}
          {viewerContent === 'energy' && (
            <StatusDetails title="Energia" data={status?.power} />
          )}
          {viewerContent === 'tablet' && (
            <StatusDetails title="Tablet" data={status?.tablet} />
          )}
          {viewerContent === 'system' && (
            <StatusDetails title="Sistema" data={systemData} />
          )}
        </div>
      )}

      <div className="flex flex-col gap-3">
        <SectionTitle title="Boxes" />
        <SelectionToolbar
          total={boxes.length}
          selectedCount={selectedCount}
          onToggleAll={toggleAllBoxes}
          actions={boxActions.map(({ key, run, title, message, ...action }) => {
            const Icon = BOX_ACTION_ICONS[key]
            return {
              ...action,
              key,
              icon: <Icon size={18} />,
              onClick: () =>
                setModalConfirm({
                  title,
                  message,
                  fn: () => {
                    setModalConfirm(null)
                    run()
                  }
                })
            }
          })}
        />
        <CustomTable
          columns={columns}
          data={boxes}
          loading={fetchingStatus}
          paginated={false}
          pageSize={boxes.length}
        />
      </div>

      <Modal
        open={!!modalConfirm}
        title={modalConfirm?.title ?? ''}
        text={modalConfirm?.message}
        onConfirm={() => modalConfirm?.fn()}
        onClose={() => setModalConfirm(null)}
        loading={loadingResetApp || loadingBoxActions}
      />
    </>
  )
}

export { DevicePanel }
