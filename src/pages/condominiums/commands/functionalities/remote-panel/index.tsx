import { useEffect, useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { Modal } from '@/components/common'
import { Button, Switch } from '@/components/form'
import { useTheme } from '@/theme'
import {
  useArgusClick,
  useArgusControl,
  useAutoResetSimulate,
  useCameraReset,
  useGetArgusFrame,
  useResetMonitorTest
} from '@/services/condominiums'
import type { IArgusPoint } from '../../types'
import { ArgusScreen } from '@/components/common'

/** Duração do pulso no CAM_ENABLE, em segundos (o backend aceita 1..300). */
const CAMERA_RESET_SECONDS = 5

/** Prazo do guarda mostrado na confirmação; é o mesmo default do device. */
const AUTO_RESET_GUARD_MINUTES = 15

/** Prazo do teste de reset pelo monitor; fixo no device. */
const RESET_MONITOR_TIMEOUT_MINUTES = 20

/**
 * Painel remoto (Argus): espelha a tela do dispositivo e injeta toques. O
 * espelhamento é ligado/desligado pelo switch e o polling do frame só ocorre
 * enquanto ativo. Ao trocar de device ou sair, o espelhamento é desligado.
 */
const RemotePanel: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const { theme } = useTheme()

  const [active, setActive] = useState(false)

  const { setEnabled, isLoading: controlLoading } = useArgusControl()
  const { sendClick } = useArgusClick()
  const { frameDataUrl } = useGetArgusFrame(serialNumber, active)

  const { start: startAutoReset, isLoading: autoResetLoading } =
    useAutoResetSimulate()
  const { reset: resetCamera, isLoading: cameraResetLoading } = useCameraReset()
  const { start: startResetMonitorTest, isLoading: resetMonitorLoading } =
    useResetMonitorTest()

  const [autoResetDialog, setAutoResetDialog] = useState(false)
  const [cameraResetDialog, setCameraResetDialog] = useState(false)
  const [resetMonitorDialog, setResetMonitorDialog] = useState(false)

  // Ao trocar de device (ou desmontar), desliga o espelhamento no device
  // anterior — para de capturar/enviar e dá flush na fila.
  useEffect(() => {
    setActive(false)
    return () => {
      if (serialNumber) setEnabled(serialNumber, false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialNumber])

  const handleToggle = async () => {
    if (!serialNumber) return
    const next = !active
    setActive(next)
    await setEnabled(serialNumber, next)
  }

  const handleTap = ({ x, y }: IArgusPoint) => {
    if (!serialNumber || !active) return
    sendClick(serialNumber, x, y)
  }

  /**
   * O teste derruba o terminal de propósito: o device silencia a controladora
   * para que ela corte a energia do host. Enquanto isso o armário fica travado,
   * sem entrega e sem retirada — por isso a confirmação.
   */
  const handleAutoReset = async () => {
    if (!serialNumber) return

    try {
      await startAutoReset(serialNumber)
      toast.success(
        'Teste de auto-reset armado. O terminal será travado e reiniciado.'
      )
    } catch {
      toast.error('Não foi possível iniciar o teste de auto-reset.')
    } finally {
      setAutoResetDialog(false)
    }
  }

  /**
   * O device encerra a comunicação com a controladora pelo resto da sessão e
   * espera o monitor dela reiniciar o equipamento. O armário fica travado até
   * o reset — por isso a confirmação.
   */
  const handleResetMonitorTest = async () => {
    if (!serialNumber) return

    try {
      await startResetMonitorTest(serialNumber)
      toast.success(
        'Teste de reset pelo monitor aceito. O terminal será travado até o reinício.'
      )
    } catch {
      toast.error('Não foi possível iniciar o teste de reset pelo monitor.')
    } finally {
      setResetMonitorDialog(false)
    }
  }

  /** Pulso no CAM_ENABLE: só existe em hardware Rockchip. */
  const handleCameraReset = async () => {
    if (!serialNumber) return

    try {
      await resetCamera(serialNumber, CAMERA_RESET_SECONDS)
      toast.success('Reset da câmera disparado.')
    } catch {
      toast.error('Não foi possível resetar a câmera.')
    } finally {
      setCameraResetDialog(false)
    }
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <Switch
          label={active ? 'Espelhamento ligado' : 'Espelhamento desligado'}
          checked={active}
          onCheck={handleToggle}
          disabled={!serialNumber || controlLoading}
        />
        <span className="text-[13px]" style={{ color: theme.text.secondary }}>
          {serialNumber}
        </span>
      </div>

      <div className="min-h-0 flex-1">
        <ArgusScreen
          frameDataUrl={active ? frameDataUrl : null}
          active={active}
          onTap={handleTap}
        />
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <Button
          label="Teste reset câmera"
          variant="secondary"
          disabled={!serialNumber || cameraResetLoading}
          onClick={() => setCameraResetDialog(true)}
        />
        <Button
          label="Testar auto-reset"
          variant="primary"
          disabled={!serialNumber || autoResetLoading}
          onClick={() => setAutoResetDialog(true)}
        />
        <Button
          label="Testar monitor de reset"
          variant="primary"
          disabled={!serialNumber || resetMonitorLoading}
          onClick={() => setResetMonitorDialog(true)}
        />
      </div>

      <Modal
        open={resetMonitorDialog}
        title="Testar monitor de reset"
        size="md"
        onClose={() => setResetMonitorDialog(false)}
        onConfirm={handleResetMonitorTest}
        confirmText="Iniciar teste"
        loading={resetMonitorLoading}
      >
        <p className="text-[14px]">
          O device vai encerrar a comunicação com a controladora até reiniciar,
          para validar que o monitor da controladora reinicia o equipamento. O
          device continua respondendo pelo painel.
        </p>
        <p className="mt-2 text-[14px]">
          Enquanto o teste corre, a tela mostra que o teste está em execução e o
          armário <strong>não aceita entrega nem retirada</strong>. Se o
          equipamento não reiniciar em {RESET_MONITOR_TIMEOUT_MINUTES} minutos, o
          teste é registrado como falha e o app se reinicia.
        </p>
      </Modal>

      <Modal
        open={autoResetDialog}
        title="Testar auto-reset"
        size="md"
        onClose={() => setAutoResetDialog(false)}
        onConfirm={handleAutoReset}
        confirmText="Iniciar teste"
        loading={autoResetLoading}
      >
        <p className="text-[14px]">
          O device vai parar de falar com a controladora de propósito, para que
          ela corte a energia do terminal — é assim que se valida a única
          recuperação de hardware do equipamento.
        </p>
        <p className="mt-2 text-[14px]">
          Enquanto o teste corre, a tela fica travada com a contagem regressiva e
          o armário <strong>não aceita entrega nem retirada</strong>. Se o corte
          não vier em {AUTO_RESET_GUARD_MINUTES} minutos, o app se reinicia
          sozinho.
        </p>
      </Modal>

      <Modal
        open={cameraResetDialog}
        title="Teste reset câmera"
        size="md"
        onClose={() => setCameraResetDialog(false)}
        onConfirm={handleCameraReset}
        confirmText="Resetar câmera"
        loading={cameraResetLoading}
      >
        <p className="text-[14px]">
          Pulso de {CAMERA_RESET_SECONDS}s na alimentação da câmera. Só existe em
          hardware Rockchip; nos demais o device responde que não há o que
          resetar.
        </p>
      </Modal>
    </div>
  )
}

export { RemotePanel }
