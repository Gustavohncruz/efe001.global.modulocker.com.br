import { useTheme } from '@/theme'
import { useGetSiteVisitPicService } from '@/services/support'

interface EvidenceThumbProps {
  picId: string
  index: number
  onOpen: (index: number) => void
}

const EvidenceThumb = ({ picId, index, onOpen }: EvidenceThumbProps) => {
  const { theme } = useTheme()
  const { picUrl, loadingPic } = useGetSiteVisitPicService(picId)

  return (
    <div
      role="button"
      aria-label={`Abrir evidência ${index + 1}`}
      className="h-10 w-8.5 cursor-pointer overflow-hidden rounded-md border"
      style={{ borderColor: theme.border.secondary }}
      onClick={() => picUrl && onOpen(index)}
    >
      {loadingPic || !picUrl ? (
        <div
          className="h-full w-full animate-pulse"
          style={{ backgroundColor: theme.background.tooggle }}
        />
      ) : (
        <img
          src={picUrl}
          alt={`Evidência ${index + 1}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      )}
    </div>
  )
}

export { EvidenceThumb }
