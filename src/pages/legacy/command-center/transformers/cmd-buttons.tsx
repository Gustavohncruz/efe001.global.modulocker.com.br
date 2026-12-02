import { useMemo } from 'react'
import {
  IconSettings,
  IconDoorEnter,
  IconBraces,
  IconRestore,
  IconChecks,
  IconChartAreaLine,
  IconSql,
  IconTablePlus,
  IconDatabaseSmile,
  IconFolders,
  IconMenu2,
  IconSettingsCog,
  IconLayoutNavbarExpand,
  IconPassword,
  IconBroadcast,
  IconBroadcastOff,
  IconDeviceSim,
  IconHistoryToggle,
  IconBrandAndroid,
  IconListDetails,
  IconFlagX,
  // IconProgressDown,
  IconOctagonMinusFilled,
  IconBarrierBlock,
  IconBarrierBlockOff,
  IconRefreshAlert,
  IconCloudComputingFilled,
  IconPrompt,
  IconHandStop,
  IconTerminal2,
  IconQrcode,
  IconFileDownload,
  IconScreenShare
} from '@tabler/icons-react'
import { useAppDataStore } from '@/store'
import { useLoginStore } from '@/store'
import { useTheme } from '@/theme'
import type { CurrentView } from '../../types'
import {
  isCommandButtonVisible,
  parseCommandButtonParameters
} from '../helpers'
import type { CommandFunctionReturn } from './cmd-modal-services'

type CommandButton = {
  id: string
  /** Usado quando o id do botão difere da view renderizada (ex.: legado com typo) */
  view?: CurrentView
  label: string
  disabled: boolean
  Icon: React.ReactNode
  fn: () => void
}

const CommandButtons = (
  serialNumber: string | undefined,
  commandFunction: CommandFunctionReturn
) => {
  const { pages } = useAppDataStore()
  const { currentAccount } = useLoginStore()

  const { theme, isMobile } = useTheme()

  const modulockerSN = useMemo(() => serialNumber, [serialNumber])

  const isBackoffice = currentAccount?.type === 'backoffice'

  const getButtonParameter = useMemo(
    () => parseCommandButtonParameters(pages),
    [pages]
  )

  const {
    handleAccessCode,
    handleBoxNormalize,
    handleCarrierConnection,
    handleCarrierData,
    handleCarrierReset,
    handleClone,
    handleCopyTable,
    handleListDB,
    handleModulockerMenu,
    handleNetworkMenu,
    handleQuerySQL,
    handleResetApp,
    handleSettings,
    handleSettingsMenu,
    handleActiveTransactionList,
    handleTerminateTransactionList,
    // handleUpdateVersion,
    handleFinishConnection,
    handleAndroidReset,
    handleApplicationLogs,
    handleStopLogs,
    handleDownloadLogs,
    handleShell,
    handleDraftSettings,
    handleBlockRabbitUser,
    handleCreateRabbitUser,
    handleRestoreBoxes,
    handleSyncDevices,
    handleConnectionDetails,
    handleNetAdaptStat,
    handleTechnicalQrCode,
    handleInspectionOpen,
    handleRemotePanel
  } = commandFunction

  const buttons = useMemo<CommandButton[]>(
    () => [
      {
        id: 'Settings',
        label: isMobile ? 'P Ctrl' : 'Paínel de Ctrl',
        disabled: !modulockerSN,
        Icon: <IconSettings size={20} color={theme.text.secondary} />,
        fn: () => handleSettings?.()
      },
      {
        id: 'DraftSettings',
        label: isMobile ? 'Draft S' : 'Draft Settings',
        disabled: !modulockerSN,
        Icon: <IconBraces size={20} color={theme.text.secondary} />,
        fn: () => handleDraftSettings?.()
      },
      {
        id: 'ResetApp',
        label: isMobile ? 'Reset' : 'Reset App',
        disabled: !modulockerSN,
        Icon: <IconRestore size={20} color={theme.text.secondary} />,
        fn: () => handleResetApp?.()
      },
      {
        id: 'BoxNormalize',
        label: isMobile ? 'Normal' : 'Normalizar',
        disabled: !modulockerSN,
        Icon: <IconChecks size={20} color={theme.text.secondary} />,
        fn: () => handleBoxNormalize?.()
      },
      {
        id: 'NetAdaptStat',
        label: isMobile ? 'Net Stat' : 'Net Adapt Stat',
        disabled: !modulockerSN,
        Icon: <IconChartAreaLine size={20} color={theme.text.secondary} />,
        fn: () => handleNetAdaptStat?.()
      },
      {
        id: 'QuerySQL',
        label: isMobile ? 'SQL' : 'Query SQL',
        disabled: !modulockerSN,
        Icon: <IconSql size={20} color={theme.text.secondary} />,
        fn: () => handleQuerySQL?.()
      },
      {
        id: 'CopyTable',
        label: isMobile ? 'Copy Tb' : 'Copiar Tabela',
        disabled: !modulockerSN,
        Icon: <IconTablePlus size={20} color={theme.text.secondary} />,
        fn: () => handleCopyTable?.()
      },
      {
        id: 'ListDB',
        label: isMobile ? 'List. DB' : 'Listar DB',
        disabled: !modulockerSN,
        Icon: <IconDatabaseSmile size={20} color={theme.text.secondary} />,
        fn: () => handleListDB?.()
      },
      {
        id: 'Clone',
        label: 'Clone',
        disabled: !modulockerSN,
        Icon: <IconFolders size={20} color={theme.text.secondary} />,
        fn: () => handleClone?.()
      },
      {
        id: 'NetworkMenu',
        label: isMobile ? 'Mn Rede' : 'Menu de Rede',
        disabled: !modulockerSN,
        Icon: <IconMenu2 size={20} color={theme.text.secondary} />,
        fn: () => handleNetworkMenu?.()
      },
      {
        id: 'SettingsMenu',
        label: isMobile ? 'Config' : 'Configuração',
        disabled: !modulockerSN,
        Icon: <IconSettingsCog size={20} color={theme.text.secondary} />,
        fn: () => handleSettingsMenu?.()
      },
      {
        id: 'ModulockerMenu',
        label: isMobile ? 'Mn Mod' : 'Modulocker',
        disabled: !modulockerSN,
        Icon: <IconLayoutNavbarExpand size={20} color={theme.text.secondary} />,
        fn: () => handleModulockerMenu?.()
      },
      {
        id: 'AccessCode',
        label: 'Acesso',
        disabled: !modulockerSN,
        Icon: <IconPassword size={20} color={theme.text.secondary} />,
        fn: () => handleAccessCode?.()
      },
      {
        id: 'CarrierData',
        label: isMobile ? 'Operad' : 'Dados Op.',
        disabled: !modulockerSN,
        Icon: <IconBroadcast size={20} color={theme.text.secondary} />,
        fn: () => handleCarrierData?.()
      },
      {
        id: 'CarrierReset',
        label: isMobile ? 'Reset' : 'Reset Op.',
        disabled: !modulockerSN,
        Icon: <IconBroadcastOff size={20} color={theme.text.secondary} />,
        fn: () => handleCarrierReset?.()
      },
      {
        id: 'CarrierConnection',
        label: isMobile ? 'Conex Op' : 'Conexão da Op.',
        disabled: !modulockerSN,
        Icon: <IconDeviceSim size={20} color={theme.text.secondary} />,
        fn: () => handleCarrierConnection?.()
      },
      {
        id: 'ConectionDetails',
        view: 'ConnectionDetails',
        label: isMobile ? 'Histor' : 'Histórico',
        disabled: !modulockerSN,
        Icon: <IconHistoryToggle size={20} color={theme.text.secondary} />,
        fn: () => handleConnectionDetails?.()
      },
      {
        id: 'AndroidReset',
        label: isMobile ? 'Reset' : 'Reset OS',
        disabled: !modulockerSN,
        Icon: <IconBrandAndroid size={20} color={theme.text.secondary} />,
        fn: () => handleAndroidReset?.()
      },
      {
        id: 'ActiveTransactionList',
        label: isMobile ? 'Listar Tr' : 'Listar Transações',
        disabled: !modulockerSN,
        Icon: <IconListDetails size={20} color={theme.text.secondary} />,
        fn: () => handleActiveTransactionList?.()
      },
      {
        id: 'TerminateTransactionList',
        label: isMobile ? 'Final Tr' : 'Finalizar Transações',
        disabled: !modulockerSN,
        Icon: <IconFlagX size={20} color={theme.text.secondary} />,
        fn: () => handleTerminateTransactionList?.()
      },
      // {
      //   id: 'UpdateVersion',
      //   label: isMobile ? 'Atualiz' : 'Atualizar',
      //   disabled: !modulockerSN,
      //   Icon: <IconProgressDown size={20} color={theme.text.secondary} />,
      //   fn: () => handleUpdateVersion?.()
      // },
      {
        id: 'FinishConnection',
        label: isMobile ? 'Enc Con' : 'Encerrar Conn.',
        disabled: !modulockerSN,
        Icon: <IconOctagonMinusFilled size={20} color={theme.text.secondary} />,
        fn: () => handleFinishConnection?.()
      },
      {
        id: 'BlockRabbitUser',
        label: isMobile ? 'Bl Brok' : 'Bloquear Broker',
        disabled: !modulockerSN,
        Icon: <IconBarrierBlock size={20} color={theme.text.secondary} />,
        fn: () => handleBlockRabbitUser?.()
      },
      {
        id: 'CreateRabbitUser',
        label: isMobile ? 'Des Brok' : 'Desbloquear Broker',
        disabled: !modulockerSN,
        Icon: <IconBarrierBlockOff size={20} color={theme.text.secondary} />,
        fn: () => handleCreateRabbitUser?.()
      },
      {
        id: 'RestoreBoxes',
        label: isMobile ? 'Rest Viol' : 'Restaurar Violados',
        disabled: !modulockerSN,
        Icon: <IconRefreshAlert size={20} color={theme.text.secondary} />,
        fn: () => handleRestoreBoxes?.()
      },
      {
        id: 'SyncDevices',
        label: isMobile ? 'Sin Disp' : 'Sincronizar Dispositivos',
        disabled: !modulockerSN,
        Icon: (
          <IconCloudComputingFilled size={20} color={theme.text.secondary} />
        ),
        fn: () => handleSyncDevices?.()
      },
      {
        // O id é o que o backend provisiona (`…#terminal&…`) — a view é que se
        // chama `Shell`. Trocar o id aqui esconde o botão de todas as contas.
        id: 'Terminal',
        view: 'Shell',
        label: 'Terminal',
        disabled: !modulockerSN,
        Icon: <IconTerminal2 size={20} color={theme.text.secondary} />,
        fn: () => handleShell?.()
      },
      {
        id: 'ApplicationLogs',
        label: isMobile ? 'Log App' : 'Logs de Aplicação',
        disabled: !modulockerSN,
        Icon: <IconPrompt size={20} color={theme.text.secondary} />,
        fn: () => handleApplicationLogs?.()
      },
      {
        id: 'StopLogs',
        label: isMobile ? 'Enc Logs' : 'Encerrar Logs',
        disabled: !modulockerSN,
        Icon: <IconHandStop size={20} color={theme.text.secondary} />,
        fn: () => handleStopLogs?.()
      },
      {
        // Provisionável à parte do streaming: há contas que só podem baixar o
        // arquivo de logs, sem acompanhar a transmissão ao vivo.
        id: 'DownloadLogs',
        label: isMobile ? 'Down Logs' : 'Download Logs',
        disabled: !modulockerSN,
        Icon: <IconFileDownload size={20} color={theme.text.secondary} />,
        fn: () => handleDownloadLogs?.()
      },
      {
        id: 'TechnicalQrCode',
        label: isMobile ? 'QR Code' : 'QR Code Técnico',
        disabled: !modulockerSN,
        Icon: <IconQrcode size={20} color={theme.text.secondary} />,
        fn: () => handleTechnicalQrCode?.()
      },
      {
        id: 'InspectionOpen',
        label: isMobile ? 'Inspeção' : 'Abertura p/ Inspeção',
        disabled: !modulockerSN,
        Icon: <IconDoorEnter size={20} color={theme.text.secondary} />,
        fn: () => handleInspectionOpen?.()
      },
      {
        id: 'RemotePanel',
        label: isMobile ? 'P Remoto' : 'Painel Remoto',
        disabled: !modulockerSN,
        Icon: <IconScreenShare size={20} color={theme.text.secondary} />,
        fn: () => handleRemotePanel?.()
      }
    ],
    [
      modulockerSN,
      theme,
      isMobile,
      handleApplicationLogs,
      handleStopLogs,
      handleDownloadLogs,
      handleShell,
      handleSyncDevices,
      handleRestoreBoxes,
      handleCreateRabbitUser,
      handleBlockRabbitUser,
      handleDraftSettings,
      handleResetApp,
      handleSettings,
      handleSettingsMenu,
      handleNetworkMenu,
      handleModulockerMenu,
      handleListDB,
      handleCopyTable,
      handleQuerySQL,
      handleNetAdaptStat,
      handleAndroidReset,
      handleFinishConnection,
      // handleUpdateVersion,
      handleTerminateTransactionList,
      handleActiveTransactionList,
      handleCarrierConnection,
      handleCarrierReset,
      handleCarrierData,
      handleAccessCode,
      handleBoxNormalize,
      handleClone,
      handleConnectionDetails,
      handleTechnicalQrCode,
      handleInspectionOpen,
      handleRemotePanel
    ]
  )

  const filteredButtons = useMemo(
    () =>
      buttons.filter((button) =>
        isCommandButtonVisible(button.id, getButtonParameter, isBackoffice)
      ),
    [buttons, getButtonParameter, isBackoffice]
  )

  return { filteredButtons }
}

export { CommandButtons }
export type { CommandButton }
