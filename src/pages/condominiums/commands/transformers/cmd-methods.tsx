import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { FullScreenModal, Modal } from '@/components/common'
import { useLoginStore } from '@/store'
import { useServicesCommands } from '../services'
import { TechnicalQRCode } from '../functionalities/technical-qrcode'
import { PostmanPassword } from '../functionalities/postman-password'
import { TechQrCodeViewer } from '../functionalities/tech-qrcode-viewer'
import { RemotePanel } from '../functionalities/remote-panel'
import { LiveCamera } from '../functionalities/live-camera'
import { ExecSQL } from '../functionalities/exec-sql'
import { AppLogs } from '../functionalities/app-logs'
import { Shell } from '../functionalities/shell'
import { AlarmCommand } from '../functionalities/alarm-command'
import { BackupDb } from '../functionalities/backup-db'
import { InspectionOpen } from '../functionalities/inspection-open'
import { ResetMonitorTest } from '../functionalities/reset-monitor-test'
import type { CommandView } from '../types'
import { withFinishNotice } from '@/helpers/platform-notifications'

interface ConfirmAction {
  title: string
  message: string
  onConfirm: () => void
}

/**
 * Concentra a lógica de execução dos comandos: navegação, ações com
 * confirmação, modais (credencial de técnico / senha do carteiro) e a
 * alternância das funcionalidades exibidas no painel de execução.
 */
export const useCommandMethods = (serialNumber: string, condoId: string) => {
  const navigate = useNavigate()
  const { user } = useLoginStore()

  const [currentView, setCurrentView] = useState<CommandView | null>(null)
  const currentViewRef = useRef<CommandView | null>(null)

  const updateView = (view: CommandView | null) => {
    currentViewRef.current = view
    setCurrentView(view)
  }

  const toggleView = (view: CommandView) =>
    updateView(currentViewRef.current === view ? null : view)

  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null)
  const [technicalQrCodeOpen, setTechnicalQrCodeOpen] = useState(false)
  const [postmanPasswordOpen, setPostmanPasswordOpen] = useState(false)
  const [techQrCodeViewerOpen, setTechQrCodeViewerOpen] = useState(false)
  const [remotePanelOpen, setRemotePanelOpen] = useState(false)
  const [resetMonitorTestOpen, setResetMonitorTestOpen] = useState(false)
  const [liveCameraOpen, setLiveCameraOpen] = useState(false)
  const [querySqlOpen, setQuerySqlOpen] = useState(false)
  const [appLogOpen, setAppLogOpen] = useState(false)
  const [shellOpen, setShellOpen] = useState(false)
  const [alarmCommandOpen, setAlarmCommandOpen] = useState(false)
  const [backupDbOpen, setBackupDbOpen] = useState(false)
  const [inspectionOpenOpen, setInspectionOpenOpen] = useState(false)
  const [keysDeployedOpen, setKeysDeployedOpen] = useState(false)

  const {
    postResetApp,
    postResetAndroid,
    postMaintenanceTickets,
    maintenanceTicketViewer,
    postMaintenanceTicketsViewer,
    maintenanceTicketViewerLoading,
    postSyncUnits,
    postSyncResidents,
    postSyncEncryptionKeys,
    getPostmanCredential,
    postmanCredential,
    postmanCredentialLoading
  } = useServicesCommands()

  // Ao trocar de dispositivo, fecha a funcionalidade aberta.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    updateView(null)
  }, [serialNumber])

  const controlPanel = () =>
    navigate(`/condominiums/controlpanel/${serialNumber}`)

  const crashAnalysis = () =>
    navigate(`/condominiums/crash-analysis/${serialNumber}`)

  const resetApp = () =>
    postResetApp({ serialNumber }).then(() =>
      toast.success('Reset do app enviado com sucesso!')
    )

  const resetAndroid = () =>
    postResetAndroid({ serialNumber }).then(() =>
      toast.success('Reset do Android enviado com sucesso!')
    )

  const technicalQrCode = ({ name, phone }: { name: string; phone: string }) =>
    postMaintenanceTickets({
      userId: user?.id ?? '',
      serialNumber,
      name,
      phone
    }).then(() => toast.success('QR Code técnico enviado com sucesso!'))

  const syncUnits = () =>
    postSyncUnits(condoId).then(() =>
      toast.success(
        withFinishNotice('Sincronização de unidades enviada com sucesso!')
      )
    )

  const syncResidents = () =>
    postSyncResidents(condoId).then(() =>
      toast.success(
        withFinishNotice('Reenvio de usuários enviado com sucesso!')
      )
    )

  const syncEncryptionKeys = () =>
    postSyncEncryptionKeys(serialNumber).then(({ status }) => {
      if (status === 'deployed') return setKeysDeployedOpen(true)
      toast.success(
        withFinishNotice('Sincronização das chaves enviada com sucesso!')
      )
    })

  const openTechQrCodeViewer = () => {
    setTechQrCodeViewerOpen(true)
    postMaintenanceTicketsViewer({ serialNumber })
  }

  const openPostmanPassword = () => {
    setPostmanPasswordOpen(true)
    getPostmanCredential()
  }

  const handlers = {
    controlPanel,
    crashAnalysis,
    resetApp: () =>
      setConfirmAction({
        title: 'Reset App',
        message: 'Confirma o reset do aplicativo?',
        onConfirm: resetApp
      }),
    resetAndroid: () =>
      setConfirmAction({
        title: 'Reset Android',
        message: 'Confirma o reset do Android?',
        onConfirm: resetAndroid
      }),
    settings: () => toggleView('settings'),
    querySql: () => setQuerySqlOpen(true),
    connHistory: () => toggleView('connHistory'),
    connQuality: () => toggleView('connQuality'),
    pendingList: () => toggleView('pendingList'),
    appLog: () => setAppLogOpen(true),
    technicalQrCode: () => setTechnicalQrCodeOpen(true),
    techQrCodeViewer: openTechQrCodeViewer,
    postmanCredential: openPostmanPassword,
    camStatus: () => toggleView('camStatus'),
    videoCameras: () => toggleView('videoCameras'),
    syncResidents: () =>
      setConfirmAction({
        title: 'Reenviar Usuários',
        message: 'Confirma o reenvio dos usuários?',
        onConfirm: syncResidents
      }),
    syncUnits: () =>
      setConfirmAction({
        title: 'Sincronizar Unidades',
        message: 'Confirma a sincronização das unidades?',
        onConfirm: syncUnits
      }),
    syncEncryptionKeys,
    messages: () => toggleView('messages'),
    powerInfo: () => toggleView('powerInfo'),
    shell: () => setShellOpen(true),
    backupDb: () => setBackupDbOpen(true),
    restoreBackup: () => toggleView('restoreBackup'),
    offlineAccess: () => toggleView('offlineAccess'),
    logTags: () => toggleView('logTags'),
    remotePanel: () => setRemotePanelOpen(true),
    resetMonitorTest: () => setResetMonitorTestOpen(true),
    liveCamera: () => setLiveCameraOpen(true),
    qrcodeAnalysis: () => toggleView('qrcodeAnalysis'),
    seedDelivery: () => toggleView('seedDelivery'),
    alarmSubsystem: () => toggleView('alarmSubsystem'),
    alarmCommand: () => setAlarmCommandOpen(true),
    inspectionOpen: () => setInspectionOpenOpen(true),
    openBox: () => toggleView('openBox')
  }

  const modal = (
    <>
      {confirmAction && (
        <Modal
          open={!!confirmAction}
          title={confirmAction.title}
          text={confirmAction.message}
          onConfirm={() => {
            confirmAction.onConfirm()
            setConfirmAction(null)
          }}
          onClose={() => setConfirmAction(null)}
        />
      )}
      <Modal
        open={keysDeployedOpen}
        title="Chaves já implantadas"
        text="As chaves de criptografia deste Modulocker já estão gravadas. Nada foi alterado."
        confirmText="OK"
        closeText="Fechar"
        onConfirm={() => setKeysDeployedOpen(false)}
        onClose={() => setKeysDeployedOpen(false)}
      />
      <TechnicalQRCode
        open={technicalQrCodeOpen}
        onClose={() => setTechnicalQrCodeOpen(false)}
        onConfirm={technicalQrCode}
      />
      <TechQrCodeViewer
        open={techQrCodeViewerOpen}
        onClose={() => setTechQrCodeViewerOpen(false)}
        qrcode={maintenanceTicketViewer?.qrcode}
        loading={maintenanceTicketViewerLoading}
      />
      <AlarmCommand
        open={alarmCommandOpen}
        onClose={() => setAlarmCommandOpen(false)}
        serialNumber={serialNumber}
      />
      <ResetMonitorTest
        open={resetMonitorTestOpen}
        onClose={() => setResetMonitorTestOpen(false)}
        serialNumber={serialNumber}
      />
      <BackupDb
        open={backupDbOpen}
        onClose={() => setBackupDbOpen(false)}
        serialNumber={serialNumber}
      />
      <InspectionOpen
        open={inspectionOpenOpen}
        onClose={() => setInspectionOpenOpen(false)}
        serialNumber={serialNumber}
        condoId={condoId}
        boxesSelectable
      />
      <PostmanPassword
        open={postmanPasswordOpen}
        onClose={() => setPostmanPasswordOpen(false)}
        credential={postmanCredential}
        loading={postmanCredentialLoading}
      />
      <FullScreenModal
        open={remotePanelOpen}
        title="Painel Remoto"
        onClose={() => setRemotePanelOpen(false)}
      >
        <RemotePanel serialNumber={serialNumber} />
      </FullScreenModal>
      <FullScreenModal
        open={liveCameraOpen}
        title="Câmera ao Vivo"
        onClose={() => setLiveCameraOpen(false)}
      >
        <LiveCamera serialNumber={serialNumber} />
      </FullScreenModal>
      <FullScreenModal
        open={querySqlOpen}
        title="Executar SQL"
        onClose={() => setQuerySqlOpen(false)}
      >
        <ExecSQL serialNumber={serialNumber} />
      </FullScreenModal>
      <FullScreenModal
        open={appLogOpen}
        title="Log de Aplicação"
        onClose={() => setAppLogOpen(false)}
      >
        <AppLogs serialNumber={serialNumber} />
      </FullScreenModal>
      <FullScreenModal
        open={shellOpen}
        title="Terminal"
        onClose={() => setShellOpen(false)}
      >
        <Shell serialNumber={serialNumber} />
      </FullScreenModal>
    </>
  )

  return { currentView, setCurrentView: updateView, handlers, modal }
}

export type CommandMethodsReturn = ReturnType<typeof useCommandMethods>
