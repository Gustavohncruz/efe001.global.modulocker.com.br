import { useEffect, useRef, useState, type FC } from 'react'
import Hls from 'hls.js'
import { IconVideoOff } from '@tabler/icons-react'
import { useTheme, withAlpha } from '@/theme'
import type { IWatchView } from '../../types'
import { WATCH_RETRY_MS, watchAuthorization } from './helpers'

interface LivePlayerProps {
  /** Sessão ligada, ou null quando a câmera está desligada. */
  watch: IWatchView | null
}

/**
 * Toca o vídeo ao vivo que o aparelho publica no relay. O relay responde 404
 * até a primeira imagem chegar (o aparelho ainda está conectando), então erro
 * fatal vira nova tentativa enquanto a sessão estiver ligada.
 */
const DEFAULT_RATIO = 16 / 9

const LivePlayer: FC<LivePlayerProps> = ({ watch }) => {
  const { theme } = useTheme()
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [ratio, setRatio] = useState(DEFAULT_RATIO)

  const handleDimensions = () => {
    const video = videoRef.current
    if (video?.videoWidth && video.videoHeight)
      setRatio(video.videoWidth / video.videoHeight)
  }

  useEffect(() => {
    const video = videoRef.current
    if (!watch || !video || !Hls.isSupported()) return

    let hls: Hls | null = null
    let retry: ReturnType<typeof setTimeout> | undefined
    let disposed = false

    const attach = () => {
      hls = new Hls({
        lowLatencyMode: true,
        xhrSetup: (xhr) =>
          xhr.setRequestHeader(
            'Authorization',
            watchAuthorization(watch.user, watch.readToken)
          )
      })

      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (!data.fatal || disposed) return
        hls?.destroy()
        hls = null
        setPlaying(false)
        retry = setTimeout(attach, WATCH_RETRY_MS)
      })

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setPlaying(true)
        void video.play().catch(() => undefined)
      })

      hls.loadSource(watch.playbackUrl)
      hls.attachMedia(video)
    }

    attach()

    return () => {
      disposed = true
      clearTimeout(retry)
      hls?.destroy()
      setPlaying(false)
    }
  }, [watch])

  const placeholder = (text: string | null) => (
    <div
      className="absolute inset-0 flex items-center justify-center rounded-lg border border-dashed"
      style={{
        borderColor: theme.border.secondary,
        backgroundColor: withAlpha(theme.background.primary, 0.6)
      }}
    >
      {text ? (
        <span
          className="text-[15px] font-semibold"
          style={{ color: theme.text.secondary }}
        >
          {text}
        </span>
      ) : (
        <IconVideoOff size={48} color={theme.text.secondary} />
      )}
    </div>
  )

  return (
    <div
      className="relative flex h-full w-full items-start justify-center"
      style={{ containerType: 'size' }}
    >
      <video
        ref={videoRef}
        className="rounded-lg"
        style={{
          width: `min(100cqw, 100cqh * ${ratio})`,
          aspectRatio: ratio,
          backgroundColor: '#000',
          visibility: playing ? 'visible' : 'hidden'
        }}
        onLoadedMetadata={handleDimensions}
        onResize={handleDimensions}
        muted
        playsInline
      />
      {!watch && placeholder(null)}
      {watch && !Hls.isSupported() &&
        placeholder('Este navegador não reproduz o vídeo ao vivo')}
      {watch && Hls.isSupported() && !playing &&
        placeholder('Aguardando o vídeo da câmera...')}
    </div>
  )
}

export { LivePlayer }
