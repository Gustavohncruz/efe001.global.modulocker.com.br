import type { FC } from 'react'
import { IconExternalLink, IconTrash } from '@tabler/icons-react'
import { IconButton, Tooltip } from '@/components/common'
import { useTheme } from '@/theme'
import { fixLatin1Utf8 } from '@/utils'
import type { IContractAttachment } from '../../types'

interface ContractAttachmentsListProps {
  attachments: IContractAttachment[]
  onDownload: (attachmentId: string) => void
  /** Sem ele a lista fica só de leitura; a exclusão vive no modal de anexos. */
  onDelete?: (attachmentId: string) => void
  emptyText?: string
}

const ContractAttachmentsList: FC<ContractAttachmentsListProps> = ({
  attachments,
  onDownload,
  onDelete,
  emptyText = 'Não há anexos para este contrato.'
}) => {
  const { theme } = useTheme()

  if (attachments.length === 0) {
    return (
      <p className="text-sm" style={{ color: theme.text.opacity }}>
        {emptyText}
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {attachments.map((file) => (
        <div
          key={file.id}
          className="flex items-center justify-between rounded-md border px-3 py-2"
          style={{ borderColor: theme.border.secondary }}
        >
          <span
            className="truncate text-sm"
            style={{ color: theme.text.primary }}
          >
            {fixLatin1Utf8(file.originalName)}
          </span>
          <div className="flex flex-none items-center gap-1">
            <Tooltip text="Visualizar">
              <IconButton onClick={() => onDownload(file.id)}>
                <IconExternalLink size={16} />
              </IconButton>
            </Tooltip>
            {onDelete && (
              <Tooltip text="Excluir">
                <IconButton onClick={() => onDelete(file.id)}>
                  <IconTrash size={16} />
                </IconButton>
              </Tooltip>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

export { ContractAttachmentsList }
