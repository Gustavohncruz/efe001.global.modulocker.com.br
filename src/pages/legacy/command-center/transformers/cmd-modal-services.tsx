import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import type { CurrentView } from '../../types'
import { useServicesCommandCenter } from '../services'
import { useCommandCenter } from '../context/command-center-context'
import { FullScreenModal, Modal } from '@/components/common'
import { ModalClone } from '../components/functionalities/clone'
import { ModalAccessCode } from '../components/functionalities/access-code'
import { ModalUpdateVersion } from '../components/functionalities/update-version'
import { ModalTechnicalQrCode } from '../components/functionalities/technical-qrcode'
import { ModalInspectionOpen } from '../components/functionalities/inspection-open'
import { RemotePanel } from '../components/functionalities/remote-panel'
import { QuerySQLViewer } from '../components/functionalities/query-sql'
import { ShellViewer } from '../components/functionalities/shell'
import { ApplicationLogsViewer } from '../components/functionalities/application-logs'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const CommandFunction = (serialNumber?: string) => {
  const [currentView, setCurrentView] = useState<CurrentView | null>(null)
  const currentViewRef = useRef<CurrentView | null>(null)

  const updateCurrentView = (view: CurrentView | null) => {
    currentViewRef.current = view
    setCurrentView(view)
  }

  const [modalConfirm, setModalConfirm] = useState<{
    title: string
    message: string
    fn: () => void
    onClose?: () => void
  } | null>(null)

  const [cloneModalOpen, setCloneModalOpen] = useState(false)
  const [accessCodeModalOpen, setAccessCodeModalOpen] = useState(false)
  const [updateVersionModalOpen, setUpdateVersionModalOpen] = useState(false)
  const [technicalQrCodeModalOpen, setTechnicalQrCodeModalOpen] =
    useState(false)
  const [technicalTicket, setTechnicalTicket] = useState<string>()
  const [inspectionOpenModalOpen, setInspectionOpenModalOpen] = useState(false)
  const [remotePanelOpen, setRemotePanelOpen] = useState(false)
  const [querySqlOpen, setQuerySqlOpen] = useState(false)
  const [shellOpen, setShellOpen] = useState(false)
  const [applicationLogsOpen, setApplicationLogsOpen] = useState(false)

  const {
    postResetApp,
    postStatusBySerialNumber,
    postNetAdaptStat,
    postCopyTable,
    postMenuNetwork,
    postMenuSystem,
    postMenuModulocker,
    postResetSimCard,
    postResetAndroid,
    apkList,
    getApkList,
    deleteForceDesconnection,
    deleteRabbitUser,
    postRabbitUser,
    postRestoreBoxes,
    postSyncMlDescription,
    postLegacyLogs,
    postLegacyLogsFinish,
    postLegacyDownloadLogs,
    postTechnicalQrCode,
  } = useServicesCommandCenter()
  const { setData } = useCommandCenter()

  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const toggleView = (view: CurrentView) => {
    const next = currentViewRef.current === view ? null : view
    updateCurrentView(next)
  }

  const handleSettings = () => {
    if (serialNumber) {
      navigate(`/legacy/controlpanel/${serialNumber}`, {
        state: { from: origin }
      })
    }
  }

  const handleRemotePanel = () => {
    if (serialNumber) setRemotePanelOpen(true)
  }

  const handleDraftSettings = () => toggleView('DraftSettings')
  const handleResetApp = () => {
    setModalConfirm({
      title: 'Reset App',
      message: 'Confirma a execução do Reset do App?',
      fn: () => {
        toast
          .promise(postResetApp(serialNumber!), {
            loading: 'Enviando...',
            success: 'Reset do App executado com sucesso!',
            error: 'Erro ao executar Reset do App.',
          })
          .finally(() => setModalConfirm(null))
      },
    })
  }
  const handleBoxNormalize = () => {
    if (currentView === 'BoxNormalize') {
      toggleView('BoxNormalize')
      setData('boxNormalize', null)
      return
    }
    toast
      .promise(postStatusBySerialNumber(serialNumber!), {
        loading: 'Enviando...',
        success: 'Comando enviado com sucesso!',
      })
      .then((res) => setData('boxNormalize', res))
      .finally(() => toggleView('BoxNormalize'))
  }
  const handleNetAdaptStat = () => {
    if (currentView === 'NetAdaptStat') {
      toggleView('NetAdaptStat')
      return
    }
    toast
      .promise(postNetAdaptStat({ modulocker: serialNumber! }), {
        loading: 'Enviando...',
        success: 'Comando enviado com sucesso!',
      })
      .finally(() => toggleView('NetAdaptStat'))
  }
  const handleQuerySQL = () => setQuerySqlOpen(true)
  const handleCopyTable = () => {
    setModalConfirm({
      title: 'Copiar Tabela do Modulocker',
      message: 'Tem certeza que deseja copiar a tabela do Modulocker?',
      fn: () => {
        toast
          .promise(postCopyTable(serialNumber!), {
            loading: 'Enviando...',
            success: 'Tabela copiada com sucesso!',
            error: 'Erro ao copiar a tabela do Modulocker.',
          })
          .finally(() => setModalConfirm(null))
      },
    })
  }
  const handleListDB = () => toggleView('ListDB')
  const handleClone = () => setCloneModalOpen(true)
  const handleNetworkMenu = () => {
    setModalConfirm({
      title: 'Abrir Menu de Rede Android',
      message: 'Confirma a abertura do Menu de Rede do Android?',
      fn: () => {
        toast
          .promise(postMenuNetwork(serialNumber!), {
            loading: 'Enviando...',
            success: 'Menu de Rede do Android aberto com sucesso!',
            error: 'Erro ao abrir o Menu de Rede do Android.',
          })
          .finally(() => setModalConfirm(null))
      },
    })
  }
  const handleSettingsMenu = () => {
    setModalConfirm({
      title: 'Abrir Menu de Configuração Android',
      message: 'Confirma a abertura do Menu de Configuração do Android?',
      fn: () => {
        toast
          .promise(postMenuSystem(serialNumber!), {
            loading: 'Enviando...',
            success: 'Menu de Configuração do Android aberto com sucesso!',
            error: 'Erro ao abrir o Menu de Configuração do Android.',
          })
          .finally(() => setModalConfirm(null))
      },
    })
  }
  const handleModulockerMenu = () => {
    setModalConfirm({
      title: 'Abrir Menu do Modulocker',
      message: 'Confirma a abertura do Menu do Modulocker?',
      fn: () => {
        toast
          .promise(postMenuModulocker(serialNumber!), {
            loading: 'Enviando...',
            success: 'Menu do Modulocker aberto com sucesso!',
            error: 'Erro ao abrir o Menu do Modulocker.',
          })
          .finally(() => setModalConfirm(null))
      },
    })
  }
  const handleAccessCode = () => setAccessCodeModalOpen(true)
  const handleCarrierData = () => toggleView('CarrierData')
  const handleCarrierReset = () => {
    setModalConfirm({
      title: 'Reset Operadora',
      message: 'Confirma a execução do Reset da Operadora?',
      fn: () => {
        toast
          .promise(postResetSimCard(serialNumber!), {
            loading: 'Enviando...',
            success: 'Reset da Operadora executado com sucesso!',
            error: 'Erro ao executar o Reset da Operadora.',
          })
          .finally(() => setModalConfirm(null))
      },
    })
  }
  const handleCarrierConnection = () => toggleView('CarrierConnection')
  const handleConnectionDetails = () => toggleView('ConnectionDetails')
  const handleAndroidReset = () => {
    setModalConfirm({
      title: 'Reset Android',
      message: 'Confirma a execução do Reset do Android?',
      fn: () => {
        toast
          .promise(postResetAndroid(serialNumber!), {
            loading: 'Enviando...',
            success: 'Reset do Android executado com sucesso!',
            error: 'Erro ao executar o Reset do Android.',
          })
          .finally(() => setModalConfirm(null))
      },
    })
  }
  const handleActiveTransactionList = () => toggleView('ActiveTransactionList')
  const handleTerminateTransactionList = () =>
    toggleView('TerminateTransactionList')
  const handleUpdateVersion = () => {
    toast
      .promise(getApkList(), {
        loading: 'Buscando versões disponíveis...',
        success: 'Versões do APK carregadas!',
        error: 'Erro ao buscar versões disponíveis.',
      })
      .then(() => setUpdateVersionModalOpen(true))
  }
  const handleFinishConnection = () => {
    setModalConfirm({
      title: 'Encerrar Todas as Conexões',
      message: 'Confirma o encerramento de todas as conexões?',
      fn: () => {
        toast
          .promise(deleteForceDesconnection(serialNumber!), {
            loading: 'Enviando...',
            success: 'Conexões encerradas com sucesso!',
            error: 'Erro ao encerrar as conexões.',
          })
          .finally(() => setModalConfirm(null))
      },
    })
  }
  const handleBlockRabbitUser = () => {
    setModalConfirm({
      title: 'Bloquear Modulocker no Broker',
      message: 'Confirma o bloqueio do Modulocker no Broker?',
      fn: () => {
        toast
          .promise(deleteRabbitUser(serialNumber!), {
            loading: 'Enviando...',
            success: 'Modulocker bloqueado com sucesso!',
            error: 'Erro ao bloquear o Modulocker.',
          })
          .finally(() => setModalConfirm(null))
      },
    })
  }
  const handleCreateRabbitUser = () => {
    setModalConfirm({
      title: 'Desbloquear Modulocker no Broker',
      message: 'Confirma o desbloqueio do Modulocker no Broker?',
      fn: () => {
        toast
          .promise(postRabbitUser(serialNumber!), {
            loading: 'Enviando...',
            success: 'Modulocker desbloqueado com sucesso!',
            error: 'Erro ao desbloquear o Modulocker.',
          })
          .finally(() => setModalConfirm(null))
      },
    })
  }
  const handleRestoreBoxes = () => {
    setModalConfirm({
      title: 'Restaurar Violados',
      message: 'Confirma a execução do comando para restaurar violados?',
      fn: () => {
        toast
          .promise(postRestoreBoxes(serialNumber!), {
            loading: 'Enviando...',
            success: 'Comando de restaurar violados enviado com sucesso!',
            error: 'Erro ao enviar o comando de restaurar violados.',
          })
          .finally(() => setModalConfirm(null))
      },
    })
  }
  const handleSyncDevices = () => {
    setModalConfirm({
      title: 'Sincronizar Dispositivos',
      message: 'Confirma a execução do comando para sincronizar dispositivos?',
      fn: () => {
        toast
          .promise(postSyncMlDescription(), {
            loading: 'Enviando...',
            success: 'Dispositivos sincronizados com sucesso!',
            error: 'Erro ao sincronizar dispositivos.',
          })
          .finally(() => setModalConfirm(null))
      },
    })
  }
  const handleApplicationLogs = () => {
    setApplicationLogsOpen(true)
    toast
      .promise(postLegacyLogs(serialNumber!), {
        loading: 'Enviando...',
        success: 'Logs de aplicação iniciados com sucesso!',
        error: 'Erro ao iniciar os logs de aplicação.',
      })
      .catch(() => {
        setApplicationLogsOpen(false)
        setModalConfirm({
          title: 'Download dos Logs',
          message:
            'Não foi possível iniciar a transmissão dos logs. Deseja baixar o arquivo de logs do dispositivo?',
          fn: () => {
            downloadLogs()
            setModalConfirm(null)
          },
        })
      })
  }

  const downloadLogs = () =>
    toast.promise(postLegacyDownloadLogs(serialNumber!), {
      loading: 'Baixando logs...',
      success: 'Logs baixados com sucesso!',
      error: 'Erro ao baixar os logs.',
    })

  const handleDownloadLogs = () => {
    downloadLogs()
  }

  const handleShell = () => setShellOpen(true)

  const handleTechnicalQrCode = () => {
    toast
      .promise(postTechnicalQrCode(), {
        loading: 'Gerando QR Code...',
        success: 'QR Code técnico gerado com sucesso!',
        error: 'Erro ao gerar o QR Code técnico.',
      })
      .then((response) => {
        setTechnicalTicket(response?.ticket)
        setTechnicalQrCodeModalOpen(true)
      })
  }

  const handleInspectionOpen = () => setInspectionOpenModalOpen(true)

  const handleStopLogs = () => {
    setApplicationLogsOpen(false)
    setModalConfirm({
      title: 'Encerrar Logs de Aplicação',
      message: 'Deseja encerrar os logs de aplicação?',
      fn: () => {
        toast
          .promise(postLegacyLogsFinish(serialNumber!), {
            loading: 'Enviando...',
            success: 'Logs de aplicação encerrados com sucesso!',
            error: 'Erro ao encerrar os logs de aplicação.',
          })
          .finally(() => setModalConfirm(null))
      },
    })
  }

  return {
    currentView,
    setCurrentView: updateCurrentView,
    handleSettings,
    handleDraftSettings,
    handleResetApp,
    handleBoxNormalize,
    handleNetAdaptStat,
    handleQuerySQL,
    handleCopyTable,
    handleListDB,
    handleClone,
    handleNetworkMenu,
    handleSettingsMenu,
    handleModulockerMenu,
    handleAccessCode,
    handleCarrierData,
    handleCarrierReset,
    handleCarrierConnection,
    handleConnectionDetails,
    handleAndroidReset,
    handleActiveTransactionList,
    handleTerminateTransactionList,
    handleUpdateVersion,
    handleFinishConnection,
    handleBlockRabbitUser,
    handleCreateRabbitUser,
    handleRestoreBoxes,
    handleSyncDevices,
    handleApplicationLogs,
    handleStopLogs,
    handleDownloadLogs,
    handleShell,
    handleTechnicalQrCode,
    handleInspectionOpen,
    handleRemotePanel,
    modal: (
      <>
        {modalConfirm && (
          <Modal
            open={!!modalConfirm}
            title={modalConfirm.title}
            text={modalConfirm.message}
            onConfirm={modalConfirm.fn}
            onClose={modalConfirm.onClose ?? (() => setModalConfirm(null))}
          />
        )}
        <ModalClone
          open={cloneModalOpen}
          onClose={() => setCloneModalOpen(false)}
          serialNumber={serialNumber!}
        />
        <ModalAccessCode
          open={accessCodeModalOpen}
          onClose={() => setAccessCodeModalOpen(false)}
        />
        <ModalUpdateVersion
          open={updateVersionModalOpen}
          onClose={() => setUpdateVersionModalOpen(false)}
          serialNumber={serialNumber!}
          list={
            apkList?.map(({ originalFileName, file, version }) => ({
              label: `${originalFileName} / v${version}`,
              value: `${file ?? null}`,
            })) || []
          }
        />
        <ModalTechnicalQrCode
          open={technicalQrCodeModalOpen}
          ticket={technicalTicket}
          onClose={() => {
            setTechnicalQrCodeModalOpen(false)
            setTechnicalTicket(undefined)
          }}
        />
        <ModalInspectionOpen
          open={inspectionOpenModalOpen}
          serialNumber={serialNumber ?? ''}
          onClose={() => setInspectionOpenModalOpen(false)}
        />
        <FullScreenModal
          open={remotePanelOpen}
          title="Painel Remoto"
          onClose={() => setRemotePanelOpen(false)}
        >
          <RemotePanel serialNumber={serialNumber ?? ''} />
        </FullScreenModal>
        <FullScreenModal
          open={querySqlOpen}
          title="Query SQL"
          onClose={() => setQuerySqlOpen(false)}
        >
          <QuerySQLViewer serialNumber={serialNumber ?? ''} />
        </FullScreenModal>
        <FullScreenModal
          open={shellOpen}
          title="Terminal"
          onClose={() => setShellOpen(false)}
        >
          <ShellViewer serialNumber={serialNumber ?? ''} />
        </FullScreenModal>
        <FullScreenModal
          open={applicationLogsOpen}
          title="Logs de Aplicação"
          onClose={handleStopLogs}
        >
          <ApplicationLogsViewer serialNumber={serialNumber ?? ''} />
        </FullScreenModal>
      </>
    ),
  }
}

type CommandFunctionReturn = ReturnType<typeof CommandFunction>

export { CommandFunction }
export type { CommandFunctionReturn }
