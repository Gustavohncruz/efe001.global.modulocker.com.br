import { IconDownload, IconPhotoOff } from '@tabler/icons-react'
import {
  HorizontalScrollHint,
  InfoBanner,
  ModalContainer
} from '@/components/common'
import { Button } from '@/components/form'
import { useTheme } from '@/theme'
import type { useVideoPlayer } from './use-video-player'

type VideoPlayerState = ReturnType<typeof useVideoPlayer>

const FRAME =
  '-mx-6 aspect-video w-[calc(100%+3rem)] max-w-none md:mx-0 md:h-[70vh] md:w-auto md:max-w-[calc(100vw-5rem)]'

/**
 * @param wallClockMs epoch em ms, como string
 * @returns data/hora pt-BR (dd/mm/aa hh:mm:ss), ou `-` quando inválida
 */
const formatWallClock = (wallClockMs: string) => {
  const date = new Date(Number(wallClockMs))
  if (!wallClockMs || Number.isNaN(date.getTime())) return '-'

  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

export const VideoPlayerModal = ({
  playing,
  playlist,
  playingUrl,
  loadingPlayer,
  downloading,
  thumbnails,
  select,
  close,
  download
}: VideoPlayerState) => {
  const { theme } = useTheme()

  return (
    <ModalContainer
      open={playing !== null}
      title={playing?.name ?? 'Vídeo da operação'}
      size="noSize"
      onClose={close}
    >
      <div className="flex flex-col gap-3">
        {loadingPlayer || !playingUrl ? (
          <div className={`${FRAME} flex items-center justify-center`}>
            <span className="text-sm">Carregando vídeo…</span>
          </div>
        ) : (
          <video
            key={playingUrl}
            src={playingUrl}
            controls
            autoPlay
            className={`${FRAME} bg-black md:rounded-md`}
          />
        )}

        {playlist.length > 1 && (
          <div className="w-0 min-w-full">
            <HorizontalScrollHint arrows fadeColor={theme.background.secondary}>
              <div className="flex gap-2 pb-1">
                {playlist.map((video) => {
                  const active = video.id === playing?.id

                  return (
                    <button
                      key={video.id}
                      type="button"
                      title={`Assistir — ${video.name}`}
                      onClick={() => !active && select(video)}
                      className={`flex w-28 shrink-0 flex-col gap-1 text-left ${active ? '' : 'cursor-pointer opacity-70 hover:opacity-100'}`}
                    >
                      <span
                        className="flex aspect-video w-full items-center justify-center overflow-hidden rounded-md border-2"
                        style={{
                          borderColor: active
                            ? theme.text.primary
                            : theme.border.secondary
                        }}
                      >
                        {thumbnails[video.id] ? (
                          <img
                            src={thumbnails[video.id]}
                            alt={video.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <IconPhotoOff
                            size={18}
                            style={{ color: theme.text.opacity }}
                          />
                        )}
                      </span>
                      <span
                        className="text-center text-[11px]"
                        style={{ color: theme.text.opacity }}
                      >
                        {formatWallClock(video.firstSampleWallClockMs)}
                      </span>
                    </button>
                  )
                })}
              </div>
            </HorizontalScrollHint>
          </div>
        )}

        <InfoBanner>
          Os vídeos ficam disponíveis por 90 dias. Baixe o vídeo para guardá-lo
          por mais tempo.
        </InfoBanner>

        {playing && (
          <Button
            variant="outline"
            fullWidth
            icon={<IconDownload size={16} />}
            label={
              downloading === playing.id
                ? 'Baixando…'
                : 'Baixar vídeo em reprodução'
            }
            disabled={downloading !== null}
            onClick={() => download(playing)}
          />
        )}
      </div>
    </ModalContainer>
  )
}
