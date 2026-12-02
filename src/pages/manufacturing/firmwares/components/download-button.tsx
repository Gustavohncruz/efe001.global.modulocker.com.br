import { IconDownload, IconLoader2 } from '@tabler/icons-react'
import { IconButton } from '@/components/common'
import { useTheme } from '@/theme'
import type { IArtifact } from '../../types'
import { useServicesDownloadArtifact } from '../services'

interface FirmwareDownloadButtonProps {
  data: IArtifact
}

const FirmwareDownloadButton = ({ data }: FirmwareDownloadButtonProps) => {
  const { theme } = useTheme()
  const { downloadArtifact, downloadingArtifact } = useServicesDownloadArtifact()

  return (
    <IconButton
      onClick={() => downloadArtifact(data)}
      disabled={downloadingArtifact}
      title="Download"
      aria-label="Download"
    >
      {downloadingArtifact ? (
        <IconLoader2
          size={16}
          className="animate-spin"
          style={{ color: theme.text.opacity }}
        />
      ) : (
        <IconDownload size={16} style={{ color: theme.text.primary }} />
      )}
    </IconButton>
  )
}

export { FirmwareDownloadButton }
