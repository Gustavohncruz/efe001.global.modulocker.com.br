import { type FC, useMemo, useState } from 'react'
import dayjs from 'dayjs'
import { IconCalendar, IconDatabase, IconUser } from '@tabler/icons-react'
import { useLoginStore } from '@/store'
import { useTheme } from '@/theme'
import type { IVoltsFileResponse } from '../../types'
import { FileThumbnail } from './file-thumbnail'
import { FilesContextMenu } from './context-menu'
import { ModalVideoPlayer } from './modal-video-player'

interface FileCardProps {
  data: IVoltsFileResponse
  refetch?: () => void
}

const FileCard: FC<FileCardProps> = ({ data, refetch }) => {
  const [modalVideo, setModalVideo] = useState(false)

  const { theme } = useTheme()
  const { currentAccount } = useLoginStore()
  const isBackoffice = currentAccount?.type === 'backoffice'

  const title = useMemo(
    () => data.metadata?.description || 'Sem título',
    [data]
  )

  const size = useMemo(
    () => `${((data.metadata?.size ?? 0) / (1024 * 1024)).toFixed(2)} MB`,
    [data]
  )

  return (
    <>
      <div
        className="flex h-full flex-col gap-3 rounded-xl border p-3 shadow-sm"
        style={{
          backgroundColor: theme.background.primary,
          borderColor: theme.border.secondary
        }}
      >
        <FileThumbnail
          fileId={data.id}
          title={title}
          onPlay={() => setModalVideo(true)}
        />

        <div className="flex items-start justify-between gap-2">
          <span
            className="truncate text-sm font-semibold uppercase"
            style={{ color: theme.text.primary }}
            title={title}
          >
            {title}
          </span>
          <FilesContextMenu data={data} refetch={refetch} />
        </div>

        <div className="mt-auto flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span
              className="inline-flex items-center gap-1.5"
              style={{ color: theme.text.opacity }}
            >
              <IconCalendar size={15} />
              {dayjs(data.createdAt).format('DD/MM/YYYY')}
            </span>
            <span
              className="inline-flex items-center gap-1.5"
              style={{ color: theme.text.opacity }}
            >
              <IconDatabase size={15} />
              {size}
            </span>
          </div>

          {isBackoffice && (
            <span
              className="inline-flex items-center gap-1.5 truncate text-xs uppercase"
              style={{ color: theme.text.opacity }}
              title={data.owner?.name}
            >
              <IconUser size={15} />
              {data.owner?.name || '-'}
            </span>
          )}
        </div>
      </div>

      {modalVideo && (
        <ModalVideoPlayer
          open={modalVideo}
          fileId={data.id}
          title={title}
          onClose={() => setModalVideo(false)}
        />
      )}
    </>
  )
}

export { FileCard }
