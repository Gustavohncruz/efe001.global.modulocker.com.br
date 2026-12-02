import { useMemo, type FC } from 'react'
import { IconPencil, IconTrash } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import type { IDiagram, IModemModel, INetworkNode } from '../../types'
import { modulockerKindLabel } from './modulocker-panel-link'
import { DIAGRAM, KIND_LABELS } from './diagram-tokens'
import { fromTopology, parentLabel, stageSize } from './diagram-model'
import {
  BalloonAction,
  BalloonField,
  DiagramAnnotations,
  DiagramBalloon,
  DiagramModemCard,
  DiagramNodeCard,
  DiagramWireLabels,
  DiagramWires
} from './diagram-parts'

interface NetworkDiagramProps {
  serialNumber: string | null
  topology: INetworkNode[]
  diagram?: IDiagram
  model?: IModemModel
  selectedId?: string
  onSelect: (node?: INetworkNode) => void
  onEdit: (node: INetworkNode) => void
  onRemove: (node: INetworkNode) => void
  modemInfo?: {
    operator: string | null
    apn: string | null
    ip: string | null
    since: string | null
    online: boolean
  }
}

/**
 * @param serialNumber série do modem
 * @param topology a árvore aninhada
 * @param diagram posições gravadas pelo editor e anotações
 * @param model modelo do modem, que decide as portas desenhadas
 * @param selectedId nó com o balão de detalhes aberto
 * @param onSelect clique no card; sem nó, fecha o balão
 * @param onEdit ação Editar do balão
 * @param onRemove ação Remover do balão
 * @param modemInfo o quadro de conexão do modem
 */
const NetworkDiagram: FC<NetworkDiagramProps> = ({
  serialNumber,
  topology,
  diagram,
  model,
  selectedId,
  onSelect,
  onEdit,
  onRemove,
  modemInfo
}) => {
  const { theme } = useTheme()

  const state = useMemo(
    () => fromTopology(topology, diagram),
    [topology, diagram]
  )

  const { width, height } = stageSize(state)

  const byId = useMemo(() => {
    const map = new Map<string, INetworkNode>()

    const walk = (list: INetworkNode[]) =>
      list.forEach((node) => {
        map.set(node.id, node)
        walk(node.children ?? [])
      })

    walk(topology)

    return map
  }, [topology])

  const selected = state.nodes.find((node) => node.ref === selectedId)
  const selectedNode = selectedId ? byId.get(selectedId) : undefined

  return (
    <div
      className="h-full overflow-auto"
      style={{
        backgroundColor: DIAGRAM.stage,
        backgroundImage: `radial-gradient(${DIAGRAM.stageDot} 1.1px, transparent 1.1px)`,
        backgroundSize: '22px 22px'
      }}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onSelect(undefined)
      }}
    >
      <div
        className="relative"
        style={{ width, height }}
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) onSelect(undefined)
        }}
      >
        <DiagramAnnotations
          annotations={state.annotations}
          width={width}
          height={height}
        />

        <DiagramWires
          state={state}
          model={model}
          width={width}
          height={height}
          highlight={selectedId}
        />

        <DiagramWireLabels state={state} model={model} />

        <DiagramModemCard
          state={state}
          model={model}
          serialNumber={serialNumber}
          online={!!modemInfo?.online}
        />

        {modemInfo ? (
          <div
            className="absolute w-52 overflow-hidden rounded-xl border"
            style={{
              left: state.modem.x + state.modem.w + 24,
              top: state.modem.y,
              backgroundColor: theme.background.primary,
              borderColor: theme.border.secondary,
              boxShadow: '0 8px 22px rgba(30, 42, 66, .10)'
            }}
          >
            <div
              className="flex items-center justify-between border-b px-3.5 py-2"
              style={{
                borderColor: theme.border.secondary,
                backgroundColor: theme.background.secondary
              }}
            >
              <span
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: theme.text.opacity }}
              >
                Conexão do modem
              </span>

              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor: modemInfo.online
                    ? DIAGRAM.online
                    : DIAGRAM.offline
                }}
              />
            </div>

            <div className="flex flex-col gap-2 px-3.5 pb-3 pt-2">
              <BalloonField label="Operadora" value={modemInfo.operator} />
              <BalloonField label="APN" value={modemInfo.apn} />
              <BalloonField label="IP" value={modemInfo.ip} />
              <BalloonField label="Último keepalive" value={modemInfo.since} />
            </div>
          </div>
        ) : null}

        {state.nodes.map((node) => (
          <DiagramNodeCard
            key={node.ref}
            state={state}
            node={node}
            selected={node.ref === selectedId}
            onPointerDown={() => onSelect(byId.get(node.ref))}
          />
        ))}

        {selected && selectedNode ? (
          <DiagramBalloon
            anchor={selected.layout}
            stageWidth={width}
            title={selected.name}
            onClose={() => onSelect(undefined)}
            footer={
              <>
                <BalloonAction
                  label="Editar"
                  icon={<IconPencil size={13} />}
                  color={DIAGRAM.ethernet}
                  onClick={() => onEdit(selectedNode)}
                />
                <BalloonAction
                  label="Remover"
                  icon={<IconTrash size={13} />}
                  color={DIAGRAM.offline}
                  onClick={() => onRemove(selectedNode)}
                />
              </>
            }
          >
            <BalloonField label="Código" value={selected.trackingCode} />
            <BalloonField
              label="Tipo"
              value={
                selected.kind === 'switch'
                  ? `Switch ${selected.portCount ?? ''} portas`
                  : KIND_LABELS[selected.kind]
              }
            />
            <BalloonField
              label="Ligado em"
              value={parentLabel(state, selected, model)}
            />
            <BalloonField
              label="Como chega"
              value={selected.link === 'wifi' ? 'Wi-Fi' : 'Cabo'}
            />
            <BalloonField label="IP" value={selected.ip} />
            <BalloonField label="Máscara" value={selected.mask} />
            <BalloonField label="Gateway" value={selected.gateway} />
            <BalloonField label="MAC" value={selected.mac} />
            {selected.kind === 'modulocker' ? (
              <>
                <BalloonField
                  label="Tipo de Modulocker"
                  value={
                    selected.modulockerKind
                      ? modulockerKindLabel[selected.modulockerKind]
                      : null
                  }
                />
                <BalloonField
                  label="Modulocker"
                  value={selected.modulockerSerial}
                />
              </>
            ) : null}
          </DiagramBalloon>
        ) : null}
      </div>
    </div>
  )
}

export { NetworkDiagram }
