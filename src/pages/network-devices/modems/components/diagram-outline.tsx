import type { FC } from 'react'
import { useTheme } from '@/theme'
import type { IModemModel, INetworkNode } from '../../types'
import { outlineRows } from './diagram-model'
import { DIAGRAM, KIND_LABELS } from './diagram-tokens'

interface DiagramOutlineProps {
  serialNumber: string | null
  topology: INetworkNode[]
  model?: IModemModel
}

const DiagramOutline: FC<DiagramOutlineProps> = ({
  serialNumber,
  topology,
  model
}) => {
  const { theme } = useTheme()

  const rows = outlineRows(topology, model)

  return (
    <div className="overflow-x-auto text-left text-sm">
      <div className="flex items-baseline gap-2 whitespace-nowrap">
        <span className="font-semibold">Modem</span>
        <span className="font-mono" style={{ color: theme.text.opacity }}>
          {serialNumber ?? '—'}
        </span>
      </div>

      {rows.map(({ node, prefix, wire }) => (
        <div
          key={node.id}
          className="flex items-baseline gap-2 whitespace-nowrap leading-7"
        >
          <span
            aria-hidden
            className="font-mono whitespace-pre"
            style={{ color: theme.text.opacity }}
          >
            {prefix}
          </span>

          <span
            className="font-mono text-xs"
            style={{
              color: node.link === 'wifi' ? DIAGRAM.wifi : DIAGRAM.ethernet
            }}
          >
            {wire}
          </span>

          <span className="font-medium">{node.name}</span>

          <span className="text-xs" style={{ color: theme.text.opacity }}>
            {node.kindLabel ?? KIND_LABELS[node.kind]}
            {node.kind === 'switch' && node.portCount
              ? ` · ${node.portCount} portas`
              : ''}
          </span>
        </div>
      ))}
    </div>
  )
}

export { DiagramOutline }
