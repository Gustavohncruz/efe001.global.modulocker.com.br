import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  IconApps,
  IconBraces,
  IconBrandAndroid,
  IconBug,
  IconDatabaseExport,
  IconDatabaseImport,
  IconDatabaseSearch,
  IconDeviceDesktop,
  IconDeviceMobile,
  IconFileText,
  IconHourglassLow,
  IconListDetails,
  IconNetwork,
  IconSettings,
  IconSettingsCog,
  IconTerminal2,
  IconWifi,
  type Icon as TablerIcon
} from '@tabler/icons-react'
import {
  FullScreenModal,
  FunctionalButton,
  Modal,
  SectionTitle
} from '@/components/common'
import { useTheme } from '@/theme'
import {
  useControlPanelTools,
  type ControlPanelTool
} from '../../hooks/use-control-panel-tools'
import {
  ANDROID_SCREENS,
  useDeviceOperations
} from '../../hooks/use-device-operations'
import {
  useServicesModulockerOptions,
  useServicesResetAndroid
} from '../../services'
import type { TAndroidSettingsScreen } from '../../types'
import { Apk } from './apk'
import { AppLog } from './app-log'
import { DownloadDb } from './download-db'
import { DraftSettings } from './draft-settings'
import { Events } from './events'
import { NetworkAdapters } from './network-adapters'
import { QuerySQL } from './query-sql'
import { RebootNetwork } from './reboot-network'
import { RemoteScreen } from './remote-screen'
import { Terminal } from './terminal'
import { Timeout } from './timeout'
import { UploadDbModal } from './upload-db-modal'

type CommandPanel =
  | 'DraftSettings'
  | 'QuerySQL'
  | 'Timeout'
  | 'DownloadDb'
  | 'Apk'
  | 'NetworkAdapters'
  | ControlPanelTool

interface PanelProps {
  serialNumber: string
  mlId?: string
  onClose: () => void
}

interface PanelDefinition {
  label: string
  Icon: TablerIcon
  fillHeight?: boolean
  render: (props: PanelProps) => ReactNode
}

const PANELS: Record<CommandPanel, PanelDefinition> = {
  DraftSettings: {
    label: 'Draft Settings',
    Icon: IconBraces,
    render: ({ serialNumber, onClose }) => (
      <DraftSettings serialNumber={serialNumber} onSaved={onClose} />
    )
  },
  QuerySQL: {
    label: 'Consulta SQL',
    Icon: IconDatabaseSearch,
    render: ({ serialNumber }) => <QuerySQL serialNumber={serialNumber} />
  },
  Timeout: {
    label: 'Timeout',
    Icon: IconHourglassLow,
    render: ({ serialNumber }) => <Timeout serialNumber={serialNumber} />
  },
  DownloadDb: {
    label: 'Download DB',
    Icon: IconDatabaseExport,
    render: ({ serialNumber, mlId }) => (
      <DownloadDb serialNumber={serialNumber} mlId={mlId} />
    )
  },
  Apk: {
    label: 'APK',
    Icon: IconDeviceMobile,
    render: ({ serialNumber }) => <Apk serialNumber={serialNumber} />
  },
  terminal: {
    label: 'Terminal',
    Icon: IconTerminal2,
    fillHeight: true,
    render: ({ serialNumber }) => <Terminal serialNumber={serialNumber} />
  },
  telaremota: {
    label: 'Tela remota',
    Icon: IconDeviceDesktop,
    fillHeight: true,
    render: ({ serialNumber }) => <RemoteScreen serialNumber={serialNumber} />
  },
  logapp: {
    label: 'Log do app',
    Icon: IconFileText,
    fillHeight: true,
    render: ({ serialNumber }) => <AppLog serialNumber={serialNumber} />
  },
  eventos: {
    label: 'Eventos',
    Icon: IconListDetails,
    render: ({ serialNumber }) => <Events serialNumber={serialNumber} />
  },
  rebootrede: {
    label: 'Reboot e rede',
    Icon: IconNetwork,
    render: ({ serialNumber }) => <RebootNetwork serialNumber={serialNumber} />
  },
  NetworkAdapters: {
    label: 'Adaptadores de Rede',
    Icon: IconSettingsCog,
    render: ({ serialNumber }) => (
      <NetworkAdapters serialNumber={serialNumber} />
    )
  }
}

const ANDROID_SCREEN_ICONS: Record<TAndroidSettingsScreen, TablerIcon> = {
  network: IconWifi,
  system: IconSettings,
  modulocker: IconApps
}

interface CommandButton {
  id: string
  label: string
  Icon: TablerIcon
  fn: () => void
  disabled?: boolean
}

interface CommandCenterProps {
  serialNumber: string
  mlId?: string
}

const CommandCenter = ({ serialNumber, mlId }: CommandCenterProps) => {
  const { theme } = useTheme()
  const navigate = useNavigate()
  const [panel, setPanel] = useState<CommandPanel | null>(null)
  const [panelOpen, setPanelOpen] = useState(false)
  const [modalResetAndroid, setModalResetAndroid] = useState(false)
  const [modalUploadDb, setModalUploadDb] = useState(false)

  const { resetAndroid, loadingResetAndroid } = useServicesResetAndroid()
  const { tools, canOperations, canCrashAnalysis } = useControlPanelTools()
  const { modulockers } = useServicesModulockerOptions()
  const {
    running,
    confirmScreen,
    askOpenSettings,
    cancelOpenSettings,
    confirmOpenSettings
  } = useDeviceOperations(serialNumber)

  const description = modulockers.find(
    (modulocker) => modulocker.serialNumber === serialNumber
  )?.description

  const openPanel = (next: CommandPanel) => {
    setPanel(next)
    setPanelOpen(true)
  }

  const closePanel = () => setPanelOpen(false)

  const handleResetAndroid = () =>
    toast
      .promise(resetAndroid(serialNumber), {
        loading: 'Enviando...',
        success: 'Reset do Android enviado!',
        error: 'Erro ao enviar o reset do Android.'
      })
      .catch(() => undefined)
      .finally(() => setModalResetAndroid(false))

  const panelButton = (id: CommandPanel): CommandButton => ({
    id,
    label: PANELS[id].label,
    Icon: PANELS[id].Icon,
    fn: () => openPanel(id)
  })

  const buttons: CommandButton[] = [
    panelButton('DraftSettings'),
    panelButton('QuerySQL'),
    panelButton('Timeout'),
    {
      id: 'UploadDb',
      label: 'Upload DB',
      Icon: IconDatabaseImport,
      fn: () => setModalUploadDb(true)
    },
    panelButton('DownloadDb'),
    panelButton('Apk'),
    {
      id: 'AndroidReset',
      label: 'Reset Android',
      Icon: IconBrandAndroid,
      fn: () => setModalResetAndroid(true)
    },
    ...tools.map(panelButton),
    ...(canOperations
      ? [
          ...ANDROID_SCREENS.map(({ screen, label }) => ({
            id: `android-${screen}`,
            label: `Config. ${label}`,
            Icon: ANDROID_SCREEN_ICONS[screen],
            fn: () => askOpenSettings(screen),
            disabled: running
          })),
          panelButton('NetworkAdapters')
        ]
      : []),
    ...(canCrashAnalysis
      ? [
          {
            id: 'CrashAnalysis',
            label: 'Análise de Crash',
            Icon: IconBug,
            fn: () =>
              navigate(
                `/condominiums/crash-analysis/${serialNumber}?deviceType=selfStorage`
              )
          }
        ]
      : [])
  ]

  const current = panel ? PANELS[panel] : null

  return (
    <div className="flex flex-col gap-3">
      <SectionTitle title="Central de Comandos" />
      <div
        className="flex flex-wrap gap-2 rounded-xl border p-4"
        style={{
          backgroundColor: theme.background.primary,
          borderColor: theme.border.secondary
        }}
      >
        {buttons.map(({ id, label, Icon, fn, disabled }) => (
          <FunctionalButton
            key={id}
            label={label}
            Icon={<Icon size={18} color={theme.text.secondary} />}
            fn={fn}
            disabled={disabled}
          />
        ))}
      </div>

      <FullScreenModal
        open={panelOpen}
        title={[current?.label, serialNumber, description]
          .filter(Boolean)
          .join(' · ')}
        onClose={closePanel}
      >
        <div
          className={
            current?.fillHeight
              ? 'flex min-h-0 flex-1 flex-col'
              : 'min-h-0 flex-1 overflow-y-auto'
          }
        >
          {current?.render({ serialNumber, mlId, onClose: closePanel })}
        </div>
      </FullScreenModal>

      <Modal
        open={modalResetAndroid}
        title="Reset Android"
        text="Confirma o reset do Android?"
        confirmText="Confirmar"
        onConfirm={handleResetAndroid}
        onClose={() => setModalResetAndroid(false)}
        loading={loadingResetAndroid}
      />

      <Modal
        open={!!confirmScreen}
        title="Configurações do Android"
        text={`Abrir a tela de configurações de ${
          ANDROID_SCREENS.find(({ screen }) => screen === confirmScreen)
            ?.label ?? ''
        } no equipamento?`}
        confirmText="Abrir"
        onConfirm={confirmOpenSettings}
        onClose={cancelOpenSettings}
        loading={running}
      />

      <UploadDbModal
        open={modalUploadDb}
        onClose={() => setModalUploadDb(false)}
        serialNumber={serialNumber}
      />
    </div>
  )
}

export { CommandCenter }
