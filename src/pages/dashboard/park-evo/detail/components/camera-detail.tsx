import { type FC } from 'react'
import toast from 'react-hot-toast'
import { KeyValueGrid, Modal } from '@/components/common'
import { Button } from '@/components/form'
import { useDeviceConsoleStore } from '@/store'
import { useTheme } from '@/theme'
import {
  useServicesParkEvoCameraCheck,
  useServicesParkEvoCameraReset
} from '../../services'

const CAMERA_RESET_SECONDS = 5

const CameraResetModal: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const { camera } = useDeviceConsoleStore()
  const { resetCamera, resettingCamera } = useServicesParkEvoCameraReset()

  const confirmar = async () => {
    await toast
      .promise(resetCamera(serialNumber, CAMERA_RESET_SECONDS), {
        loading: 'Enviando o reset da câmera...',
        success: 'Reset da câmera enviado.',
        error: 'Não foi possível resetar a câmera.'
      })
      .catch(() => null)
      .finally(() => camera.setCameraResetOpen(false))
  }

  return (
    <Modal
      open={camera.cameraResetOpen}
      title="Resetar câmera"
      size="md"
      onClose={() => camera.setCameraResetOpen(false)}
      onConfirm={confirmar}
      confirmText="Resetar câmera"
      loading={resettingCamera}
    >
      <p className="text-[14px]">
        Corta a alimentação da câmera por {CAMERA_RESET_SECONDS} s. Durante o
        reset o leitor de QR code fica parado.
      </p>
    </Modal>
  )
}

interface CameraDetailProps {
  serialNumber: string
  camera: Record<string, unknown> | undefined
}

const CameraDetail: FC<CameraDetailProps> = ({ serialNumber, camera }) => {
  const { theme } = useTheme()
  const { camera: state } = useDeviceConsoleStore()
  const { checkCamera, cameraCheck, checkingCamera, errorCameraCheck } =
    useServicesParkEvoCameraCheck()

  const saida =
    cameraCheck?.response?.stdout ||
    cameraCheck?.response?.stderr ||
    cameraCheck?.error?.message ||
    (cameraCheck && cameraCheck.code !== 'Ok' ? cameraCheck.code : null)

  return (
    <div className="flex flex-col gap-4">
      <KeyValueGrid
        rows={[
          ['Rockchip', camera?.isRockchip ? 'Sim' : 'Não'],
          ['Ativa', camera?.isActive ? 'Sim' : 'Não'],
          ['Câmeras', camera?.cameraCount as number | undefined],
          ['Câmera em uso', camera?.activeCameraId as string | undefined],
          ['Quadro de preview', camera?.hasPreviewFrame ? 'Sim' : 'Não'],
          ['Preview estabilizado', camera?.isPreviewStabilized ? 'Sim' : 'Não'],
          [
            'Decodificações pedidas',
            camera?.decodeSubmitted as number | undefined
          ],
          [
            'Decodificações concluídas',
            camera?.decodeCompleted as number | undefined
          ],
          [
            'Última decodificação (ms)',
            camera?.lastDecodeMs as number | undefined
          ],
          [
            'Trocas da thread de decode',
            camera?.threadReplacements as number | undefined
          ]
        ]}
      />

      <div className="flex flex-wrap gap-2">
        <Button
          label="Resetar câmera"
          size="sm"
          variant="outline"
          disabled={!camera?.isRockchip}
          onClick={() => state.setCameraResetOpen(true)}
        />
        <Button
          label={
            checkingCamera
              ? 'Executando camera check...'
              : 'Executar camera check'
          }
          size="sm"
          variant="primary"
          disabled={checkingCamera}
          onClick={() => checkCamera(serialNumber).catch(() => null)}
        />
      </div>

      {(saida || errorCameraCheck) && (
        <pre
          className="max-h-[40vh] overflow-auto rounded-[10px] border p-3 font-mono text-xs whitespace-pre-wrap"
          style={{
            borderColor: theme.border.secondary,
            color: theme.text.primary
          }}
        >
          {saida ?? 'Não foi possível executar o camera check.'}
        </pre>
      )}
    </div>
  )
}

export { CameraDetail, CameraResetModal }
