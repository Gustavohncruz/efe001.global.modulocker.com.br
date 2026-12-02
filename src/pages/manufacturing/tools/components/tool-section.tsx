import type { FC } from 'react'
import dayjs from 'dayjs'
import { IconCpu, IconDownload, IconUpload } from '@tabler/icons-react'
import { FieldCard, SkeletonCard } from '@/components/common'
import { Button } from '@/components/form'
import { useTheme } from '@/theme'
import { boardTypeLabel, type ManufacturedBoardType } from '../../types'
import type { IManufacturingTool } from '../../types'

interface ToolSectionProps {
  boardType: ManufacturedBoardType
  tool?: IManufacturingTool
  canUpload: boolean
  loading?: boolean
  downloading?: boolean
  onDownload: (tool: IManufacturingTool) => void
  onUpload: (boardType: ManufacturedBoardType) => void
}

const formatSize = (bytes: number) => {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const ToolSection: FC<ToolSectionProps> = ({
  boardType,
  tool,
  canUpload,
  loading,
  downloading,
  onDownload,
  onUpload
}) => {
  const { theme } = useTheme()

  if (loading)
    return <SkeletonCard mode="section" actionCount={canUpload ? 2 : 1} />

  return (
    <div
      className="rounded-xl border p-4"
      style={{
        borderColor: theme.border.secondary,
        backgroundColor: theme.background.secondary
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <IconCpu size={20} style={{ color: theme.decoration.main }} />
          <h2
            className="text-base font-semibold"
            style={{ color: theme.text.primary }}
          >
            {boardTypeLabel(boardType)}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canUpload && (
            <Button
              label="Enviar pacote"
              variant="outline"
              icon={<IconUpload size={16} />}
              onClick={() => onUpload(boardType)}
            />
          )}
          <Button
            label="Baixar pacote"
            icon={<IconDownload size={16} />}
            disabled={!tool || downloading}
            onClick={() => tool && onDownload(tool)}
          />
        </div>
      </div>

      <div
        className="my-3 h-px w-full"
        style={{ backgroundColor: theme.border.secondary }}
      />

      {tool ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <FieldCard label="Versão" value={tool.version} />
          <FieldCard
            label="Tamanho"
            value={formatSize(Number(tool.sizeBytes))}
          />
          <FieldCard
            label="Enviado em"
            value={dayjs(tool.createdAt).format('DD/MM/YYYY HH:mm')}
          />
          <FieldCard label="Arquivo" value={tool.fileName} />
          <div className="sm:col-span-2 lg:col-span-4">
            <FieldCard label="Descrição" value={tool.description || '—'} />
          </div>
        </div>
      ) : (
        <span className="text-sm" style={{ color: theme.text.opacity }}>
          Nenhum pacote enviado para esta placa.
        </span>
      )}
    </div>
  )
}

export { ToolSection }
