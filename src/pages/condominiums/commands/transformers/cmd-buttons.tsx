import { useMemo } from 'react'
import type { ReactNode } from 'react'
import {
  IconAlarm,
  IconApps,
  IconBolt,
  IconBrandAndroid,
  IconBug,
  IconCamera,
  IconDeviceCctv,
  IconDatabase,
  IconDatabaseExport,
  IconMailbox,
  IconManualGearbox,
  IconMessage2,
  IconNetwork,
  IconPlugConnectedX,
  IconPower,
  IconQrcode,
  IconRestore,
  IconPackage,
  IconScan,
  IconScreenShare,
  IconSettings,
  IconSql,
  IconTag,
  IconTerminal2,
  IconTimeline,
  IconUsers,
  IconVideo,
  IconBuildingCommunity,
  IconHeartRateMonitor,
  IconKey,
  IconLockOpen,
  IconTool,
  IconShieldLock,
  IconZoomCheck
} from '@tabler/icons-react'
import { useAppDataStore } from '@/store'
import { useTheme } from '@/theme'
import type { CommandView } from '../types'
import type { CommandMethodsReturn } from './cmd-methods'

interface CommandButton {
  id: string
  label: string
  Icon: ReactNode
  fn: () => void
  disabled: boolean
  /** Funcionalidade associada (para destacar o botão ativo). */
  view?: CommandView
}

// Comandos de backoffice liberados independentemente do config da conta.
const UNGATED = ['postmancredential', 'remotepanel', 'qrcodeanalysis']

/**
 * Monta os botões de comando e os filtra pelas permissões da conta atual
 * (parâmetros da página `condominiums/commands`).
 */
export const useCommandButtons = (
  serialNumber: string | undefined,
  methods: CommandMethodsReturn
) => {
  const { pages } = useAppDataStore()
  const { theme } = useTheme()
  const { handlers } = methods

  const iconColor = theme.text.secondary
  const disabled = !serialNumber

  const allowedIds = useMemo(() => {
    const currentPage = pages?.filter(
      ({ path }) => path.split('#')[0] === 'condominiums/commands'
    )[0]
    return currentPage?.path.split('#')[1]?.split('&') ?? []
  }, [pages])

  const buttons = useMemo<CommandButton[]>(
    () => [
      {
        id: 'controlPanel',
        label: 'Painel de Controle',
        Icon: <IconSettings size={20} color={iconColor} />,
        fn: handlers.controlPanel,
        disabled
      },
      {
        id: 'remotePanel',
        label: 'Painel Remoto',
        Icon: <IconScreenShare size={20} color={iconColor} />,
        fn: handlers.remotePanel,
        disabled
      },
      {
        id: 'resetMonitorTest',
        label: 'Teste Monitor de Reset',
        Icon: <IconPower size={20} color={iconColor} />,
        fn: handlers.resetMonitorTest,
        disabled
      },
      {
        id: 'resetApp',
        label: 'Reset App',
        Icon: <IconRestore size={20} color={iconColor} />,
        fn: handlers.resetApp,
        disabled
      },
      {
        id: 'resetAndroid',
        label: 'Reset Android',
        Icon: <IconBrandAndroid size={20} color={iconColor} />,
        fn: handlers.resetAndroid,
        disabled
      },
      {
        id: 'settings',
        label: 'Settings',
        Icon: <IconApps size={20} color={iconColor} />,
        fn: handlers.settings,
        disabled,
        view: 'settings'
      },
      {
        id: 'querySql',
        label: 'Executar SQL',
        Icon: <IconSql size={20} color={iconColor} />,
        fn: handlers.querySql,
        disabled
      },
      {
        id: 'connHistory',
        label: 'Histórico da Rede',
        Icon: <IconTimeline size={20} color={iconColor} />,
        fn: handlers.connHistory,
        disabled,
        view: 'connHistory'
      },
      {
        id: 'connQuality',
        label: 'Qualidade da Rede',
        Icon: <IconNetwork size={20} color={iconColor} />,
        fn: handlers.connQuality,
        disabled,
        view: 'connQuality'
      },
      {
        id: 'pendingList',
        label: 'Listar Pendências',
        Icon: <IconHeartRateMonitor size={20} color={iconColor} />,
        fn: handlers.pendingList,
        disabled,
        view: 'pendingList'
      },
      {
        id: 'appLog',
        label: 'Log de Aplicação',
        Icon: <IconTerminal2 size={20} color={iconColor} />,
        fn: handlers.appLog,
        disabled
      },
      {
        id: 'technicalQrCode',
        label: 'Credencial de Técnico',
        Icon: <IconQrcode size={20} color={iconColor} />,
        fn: handlers.technicalQrCode,
        disabled
      },
      {
        id: 'techQrCodeViewer',
        label: 'QR Code Téc.',
        Icon: <IconTool size={20} color={iconColor} />,
        fn: handlers.techQrCodeViewer,
        disabled
      },
      {
        id: 'postmanCredential',
        label: 'Senha Carteiro',
        Icon: <IconMailbox size={20} color={iconColor} />,
        fn: handlers.postmanCredential,
        disabled
      },
      {
        id: 'camStatus',
        label: 'Diagnóstico Câmera',
        Icon: <IconCamera size={20} color={iconColor} />,
        fn: handlers.camStatus,
        disabled,
        view: 'camStatus'
      },
      {
        // NAO confundir com 'camStatus', que e' a camera FISICA do aparelho.
        // Esta e' a gravacao do video da operacao a partir de cameras IP.
        id: 'videoCameras',
        label: 'Vídeo da Entrega',
        Icon: <IconDeviceCctv size={20} color={iconColor} />,
        fn: handlers.videoCameras,
        disabled,
        view: 'videoCameras'
      },
      {
        // Camera IP ao vivo (Watch): o aparelho publica no relay, nada e'
        // gravado.
        id: 'liveCamera',
        label: 'Câmera ao Vivo',
        Icon: <IconVideo size={20} color={iconColor} />,
        fn: handlers.liveCamera,
        disabled
      },
      {
        id: 'syncResidents',
        label: 'Reenviar Usuários',
        Icon: <IconUsers size={20} color={iconColor} />,
        fn: handlers.syncResidents,
        disabled
      },
      {
        id: 'syncUnits',
        label: 'Sincronizar Unidades',
        Icon: <IconBuildingCommunity size={20} color={iconColor} />,
        fn: handlers.syncUnits,
        disabled
      },
      {
        id: 'syncEncryptionKeys',
        label: 'Sincronizar Chaves',
        Icon: <IconKey size={20} color={iconColor} />,
        fn: handlers.syncEncryptionKeys,
        disabled
      },
      {
        id: 'messages',
        label: 'Mensagens',
        Icon: <IconMessage2 size={20} color={iconColor} />,
        fn: handlers.messages,
        disabled,
        view: 'messages'
      },
      {
        id: 'powerInfo',
        label: 'Informações da Fonte',
        Icon: <IconBolt size={20} color={iconColor} />,
        fn: handlers.powerInfo,
        disabled,
        view: 'powerInfo'
      },
      {
        id: 'shell',
        label: 'Terminal',
        Icon: <IconManualGearbox size={20} color={iconColor} />,
        fn: handlers.shell,
        disabled
      },
      {
        id: 'backupDb',
        label: 'Gerar Backup',
        Icon: <IconDatabase size={20} color={iconColor} />,
        fn: handlers.backupDb,
        disabled
      },
      {
        id: 'restoreBackup',
        label: 'Restaurar Backup',
        Icon: <IconDatabaseExport size={20} color={iconColor} />,
        fn: handlers.restoreBackup,
        disabled,
        view: 'restoreBackup'
      },
      {
        id: 'offlineAccess',
        label: 'Acesso Offline',
        Icon: <IconPlugConnectedX size={20} color={iconColor} />,
        fn: handlers.offlineAccess,
        disabled,
        view: 'offlineAccess'
      },
      {
        id: 'logTags',
        label: 'Log Tags',
        Icon: <IconTag size={20} color={iconColor} />,
        fn: handlers.logTags,
        disabled,
        view: 'logTags'
      },
      {
        id: 'qrcodeAnalysis',
        label: 'Análise QR Code',
        Icon: <IconScan size={20} color={iconColor} />,
        fn: handlers.qrcodeAnalysis,
        disabled,
        view: 'qrcodeAnalysis'
      },
      {
        id: 'crashAnalysis',
        label: 'Análise de Crash',
        Icon: <IconBug size={20} color={iconColor} />,
        fn: handlers.crashAnalysis,
        disabled
      },
      {
        id: 'seedDelivery',
        label: 'Semear Entrega',
        Icon: <IconPackage size={20} color={iconColor} />,
        fn: handlers.seedDelivery,
        disabled,
        view: 'seedDelivery'
      },
      {
        id: 'alarmSubsystem',
        label: 'Subsistema Alarme',
        Icon: <IconAlarm size={20} color={iconColor} />,
        fn: handlers.alarmSubsystem,
        disabled,
        view: 'alarmSubsystem'
      },
      {
        id: 'alarmCommand',
        label: 'Comando do Alarme',
        Icon: <IconShieldLock size={20} color={iconColor} />,
        fn: handlers.alarmCommand,
        disabled
      },
      {
        id: 'inspectionOpen',
        label: 'Abertura para inspeção',
        Icon: <IconZoomCheck size={20} color={iconColor} />,
        fn: handlers.inspectionOpen,
        disabled
      },
      {
        id: 'openBox',
        label: 'Abrir box',
        Icon: <IconLockOpen size={20} color={iconColor} />,
        fn: handlers.openBox,
        disabled,
        view: 'openBox'
      }
    ],
    [handlers, iconColor, disabled]
  )

  const filteredButtons = useMemo(
    () =>
      buttons.filter(
        (button) =>
          allowedIds.includes(button.id.toLowerCase()) ||
          UNGATED.includes(button.id.toLowerCase())
      ),
    [buttons, allowedIds]
  )

  return { filteredButtons }
}
