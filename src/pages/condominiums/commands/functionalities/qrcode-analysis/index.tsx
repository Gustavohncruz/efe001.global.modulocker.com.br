import { useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { IconQrcode, IconVideoOff } from '@tabler/icons-react'
import { EmptyState, Modal, Overlay } from '@/components/common'
import { Button } from '@/components/form'
import { useTheme } from '@/theme'
import { CommandPanel } from '../../components'
import { useQrcodeAnalysisService } from '../../services'
import type { IDebugVideo } from '../../types'
import { VideoCard } from './video-card'

const QrcodeAnalysis: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const { theme } = useTheme()

  const {
    videos,
    refreshVideos,
    postQrcodeAnalysis,
    getVideoBlob,
    getVideoThumbnail,
    downloadVideoFile,
    deleteVideo,
    loadingVideos,
    refreshingVideos
  } = useQrcodeAnalysisService(serialNumber)

  const [playerOpen, setPlayerOpen] = useState(false)
  const [playerUrl, setPlayerUrl] = useState<string>()
  const [deleteTarget, setDeleteTarget] = useState<IDebugVideo | null>(null)

  const handleStart = (enabled: boolean) => {
    postQrcodeAnalysis({ serialNumber, enabled }).then(() => {
      toast.success(
        enabled
          ? 'Comando enviado. A captura será enviada assim que a tela da câmera for usada.'
          : 'Gravação desligada no dispositivo.'
      )
      // O device só envia a captura depois de gravar; dá um tempo antes de
      // buscar a lista novamente.
      if (enabled) setTimeout(() => refreshVideos(), 4000)
    })
  }

  const handlePlay = (video: IDebugVideo) => {
    setPlayerOpen(true)
    setPlayerUrl(undefined)
    getVideoBlob(video.id).then(setPlayerUrl)
  }

  const handleClosePlayer = () => {
    if (playerUrl) URL.revokeObjectURL(playerUrl)
    setPlayerUrl(undefined)
    setPlayerOpen(false)
  }

  const handleDownload = (video: IDebugVideo, kind: 'video' | 'pdf') =>
    downloadVideoFile({ fileId: video.id, kind, fileName: video.fileName })

  const handleConfirmDelete = () => {
    if (!deleteTarget) return

    deleteVideo(deleteTarget.id).then(() => {
      toast.success('Captura removida com sucesso!')
      setDeleteTarget(null)
      refreshVideos()
    })
  }

  return (
    <CommandPanel
      title="Análise QR Code"
      loading={loadingVideos}
      refreshing={refreshingVideos}
      onAction={() => refreshVideos()}
    >
      <div className="flex w-full flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            label="Iniciar análise"
            variant="primary"
            icon={<IconQrcode size={18} />}
            onClick={() => handleStart(true)}
          />
          <Button
            label="Desligar"
            variant="outline"
            onClick={() => handleStart(false)}
          />
        </div>

        <span className="text-xs" style={{ color: theme.text.opacity }}>
          Ao iniciar, o dispositivo grava a tela da câmera enquanto ela estiver
          aberta e envia o vídeo com os metadados da leitura. As capturas ficam
          disponíveis por alguns dias.
        </span>

        {!videos.length ? (
          <EmptyState
            message="Nenhuma captura disponível para este dispositivo."
            icon={<IconVideoOff size={32} />}
          />
        ) : (
          <div className="flex flex-wrap gap-4">
            {videos.map((video) => (
              <VideoCard
                key={video.id}
                video={video}
                getThumbnail={getVideoThumbnail}
                onPlay={handlePlay}
                onDownload={handleDownload}
                onDelete={setDeleteTarget}
              />
            ))}
          </div>
        )}
      </div>

      <Overlay open={playerOpen} onBackdropClick={handleClosePlayer}>
        <div className="relative w-full max-w-xl rounded-xl bg-black p-2">
          {playerUrl ? (
            <video
              src={playerUrl}
              controls
              autoPlay
              className="max-h-[70vh] w-full rounded-lg bg-black"
            />
          ) : (
            <div className="flex h-40 items-center justify-center text-sm text-white">
              Carregando vídeo...
            </div>
          )}
        </div>
      </Overlay>

      <Modal
        open={!!deleteTarget}
        title="Excluir captura"
        text="Confirma a exclusão desta captura de debug?"
        confirmText="Excluir"
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={loadingVideos || refreshingVideos}
      />
    </CommandPanel>
  )
}

export { QrcodeAnalysis }
