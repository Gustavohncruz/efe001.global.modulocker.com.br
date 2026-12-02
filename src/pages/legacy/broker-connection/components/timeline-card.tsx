import { useRef, type FC } from 'react'
import { toBlob } from 'html-to-image'
import toast from 'react-hot-toast'
import { IconCopy } from '@tabler/icons-react'
import { ConnectionTimeline, IconButton, Tooltip } from '@/components/common'
import { useTheme } from '@/theme'
import type { IBrokerTimelinePoint } from '../../types'

interface BrokerTimelineCardProps {
  title: string
  list: IBrokerTimelinePoint[]
  loading?: boolean
}

/**
 * Timeline de conexão de um único modulocker. A janela do gráfico é maior que a
 * da tabela e ignora o filtro de tipo — os dois estados são necessários para os
 * segmentos fazerem sentido.
 */
const BrokerTimelineCard: FC<BrokerTimelineCardProps> = ({
  title,
  list,
  loading,
}) => {
  const { theme } = useTheme()
  const chartRef = useRef<HTMLDivElement>(null)

  // O gráfico costuma ir para ticket/WhatsApp: copiar a imagem evita o
  // print-screen recortado à mão.
  const copyChartImage = async () => {
    if (!chartRef.current) return
    try {
      const blob = await toBlob(chartRef.current, {
        backgroundColor: theme.background.primary,
        pixelRatio: 2,
      })
      if (!blob) throw new Error('empty blob')
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      toast.success('Imagem do gráfico copiada!')
    } catch {
      toast.error('Não foi possível copiar a imagem do gráfico')
    }
  }

  return (
    <div
      className="flex flex-col gap-3 rounded-xl border p-4"
      style={{ borderColor: theme.border.secondary }}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className="text-base font-medium uppercase"
          style={{ color: theme.text.primary }}
        >
          {title}
        </span>
        <Tooltip text="Copiar imagem do gráfico">
          <IconButton onClick={copyChartImage} disabled={loading}>
            <IconCopy size={18} />
          </IconButton>
        </Tooltip>
      </div>

      {loading ? (
        <div
          className="h-8 w-full animate-pulse rounded"
          style={{ backgroundColor: theme.background.secondary }}
        />
      ) : (
        <div ref={chartRef}>
          <ConnectionTimeline list={list} />
        </div>
      )}
    </div>
  )
}

export { BrokerTimelineCard }
