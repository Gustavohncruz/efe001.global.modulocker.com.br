import { useState } from 'react'
import { useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  IconAntenna,
  IconArrowsMaximize,
  IconDeviceLaptop,
  IconPencil,
  IconPhoto,
  IconPlus,
  IconTopologyStar3
} from '@tabler/icons-react'
import { Button } from '@/components/form'
import { FullScreenModal, SkeletonCard, StatusBadge } from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import type { INetworkNode } from '../../types'
import {
  useServicesAssets,
  useServicesDiagram,
  useServicesModem,
  useServicesModemModels,
  useServicesRemoveNode,
  useServicesSaveTopology,
  useServicesTopology
} from '../services'
import {
  DiagramLegend,
  DiagramOutline,
  ModalLinkPhoto,
  ModalLiveClients,
  ModalRemoveNode,
  ModalSaveNode,
  NetworkDiagram,
  NetworkDiagramEditor,
  connectionLabel,
  formatDateTime,
  toPayload,
  type DiagramState
} from '../components'

const diagramHeader = childHeader(commonHeaders.networkDevices.modems, {
  title: 'Diagrama de rede',
  goBack: '/network-devices/modems',
  Icon: <IconDeviceLaptop size={26} />,
  extraCrumbs: ['Diagrama de rede']
})

const NetworkDevicesModemsClients = () => {
  const { id } = useParams()
  const { theme } = useTheme()

  const [modalLive, setModalLive] = useState(false)
  const [selectedId, setSelectedId] = useState<string>()
  const [editing, setEditing] = useState<INetworkNode | null>(null)
  const [modalNode, setModalNode] = useState(false)
  const [removing, setRemoving] = useState<INetworkNode | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [diagramOpen, setDiagramOpen] = useState(false)
  const [modalPhoto, setModalPhoto] = useState(false)

  const { modem, loadingModem } = useServicesModem(id, !!id)
  const { topology, loadingTopology, refetchTopology } = useServicesTopology(
    id,
    !!id
  )

  const { diagram, loadingDiagram, refetchDiagram } = useServicesDiagram(
    id,
    !!id
  )
  const { models } = useServicesModemModels()
  const { assets } = useServicesAssets(undefined, editorOpen)
  const { saveTopology, savingTopology } = useServicesSaveTopology(id)

  const { removeNode, removingNode } = useServicesRemoveNode(removing?.id)

  const model = models.find((item) => item.model === modem?.model)

  const connection = connectionLabel(modem?.presence)

  const openNew = () => {
    setEditing(null)
    setModalNode(true)
  }

  const openEdit = (node: INetworkNode) => {
    setEditing(node)
    setModalNode(true)
  }

  const confirmRemove = () => {
    toast
      .promise(removeNode({ data: {} }), {
        loading: 'Removendo...',
        success: (result: unknown) => {
          const promoted = (result as { promoted?: number })?.promoted ?? 0

          return promoted
            ? `Dispositivo removido. ${promoted} equipamento(s) subiram um nível.`
            : 'Dispositivo removido do cadastro.'
        },
        error: 'Não foi possível remover.'
      })
      .then(() => {
        setSelectedId(undefined)
        setRemoving(null)
        refetchTopology()
      })
      .catch(() => undefined)
  }

  const saveDiagram = (state: DiagramState) => {
    toast
      .promise(saveTopology({ data: toPayload(state) }), {
        loading: 'Salvando o diagrama...',
        success: 'Diagrama salvo!',
        error: (err: { response?: { data?: { message?: string } } }) =>
          err?.response?.data?.message ?? 'Não foi possível salvar o diagrama.'
      })
      .then(() => {
        refetchTopology()
        refetchDiagram()
        setEditorOpen(false)
      })
      .catch(() => undefined)
  }

  const modemInfo = {
    operator: modem?.operator ?? null,
    apn: modem?.apn ?? null,
    ip: modem?.mobile?.wanIp ?? modem?.lanIp ?? null,
    since: formatDateTime(modem?.presence?.lastKeepaliveAt),
    online: !!modem?.presence?.online
  }

  const loading = loadingTopology || loadingModem || loadingDiagram

  const closeDiagram = () => {
    setEditorOpen(false)
    setSelectedId(undefined)
    setDiagramOpen(false)
  }

  const deviceCount = topology.length

  return (
    <ContentWrapper contentHeader={diagramHeader}>
      <PageContent>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-medium">MODEM</span>
            <span
              className="font-mono text-sm"
              style={{ color: theme.text.opacity }}
            >
              {modem?.serialNumber ?? '—'}
            </span>
          </div>
          <StatusBadge tone={connection.tone} dot>
            {connection.label}
          </StatusBadge>
        </div>

        {loading ? (
          <SkeletonCard mode="list" lineCount={3} />
        ) : (
          <>
            <div
              role="button"
              tabIndex={0}
              className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border px-5 py-6 text-center transition-opacity hover:opacity-80"
              style={{
                backgroundColor: theme.background.primary,
                borderColor: theme.border.secondary
              }}
              onClick={() => setDiagramOpen(true)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  setDiagramOpen(true)
                }
              }}
            >
              <IconTopologyStar3 size={32} color={theme.decoration.main} />

              <span className="flex items-center gap-2 font-semibold">
                Abrir diagrama de rede
                <IconArrowsMaximize size={24} color={theme.text.opacity} />
              </span>

              <span className="text-sm" style={{ color: theme.text.opacity }}>
                {deviceCount
                  ? `${deviceCount} dispositivo(s) cadastrado(s) neste modem`
                  : 'Nenhum dispositivo cadastrado neste modem'}
              </span>
            </div>

            {deviceCount ? (
              <DiagramOutline
                serialNumber={modem?.serialNumber ?? null}
                topology={topology}
                model={model}
              />
            ) : null}
          </>
        )}

        <FullScreenModal
          open={diagramOpen}
          title={`Diagrama de rede · ${modem?.serialNumber ?? '—'}`}
          onClose={closeDiagram}
        >
          <div className="flex min-h-0 flex-1 flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <StatusBadge tone={connection.tone} dot>
                {connection.label}
              </StatusBadge>

              {editorOpen ? null : (
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    label="Conectados agora"
                    variant="outline"
                    icon={<IconAntenna size={16} />}
                    onClick={() => setModalLive(true)}
                  />

                  <Button
                    label="Vincular foto"
                    variant="outline"
                    icon={<IconPhoto size={16} />}
                    onClick={() => setModalPhoto(true)}
                    disabled={loading || topology.length === 0}
                  />

                  <Button
                    label="Editar diagrama"
                    variant="outline"
                    icon={<IconPencil size={16} />}
                    onClick={() => {
                      setSelectedId(undefined)
                      setEditorOpen(true)
                    }}
                    disabled={loading}
                  />

                  <Button
                    label="Adicionar dispositivo"
                    icon={<IconPlus size={16} />}
                    onClick={openNew}
                  />
                </div>
              )}
            </div>

            <div
              className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border"
              style={{
                backgroundColor: theme.background.primary,
                borderColor: theme.border.secondary
              }}
            >
              <DiagramLegend editing={editorOpen} />

              <div className="min-h-0 flex-1 overflow-auto">
                {loading ? (
                  <div className="p-5">
                    <SkeletonCard mode="list" lineCount={3} />
                  </div>
                ) : editorOpen ? (
                  <NetworkDiagramEditor
                    serialNumber={modem?.serialNumber ?? null}
                    online={modemInfo.online}
                    topology={topology}
                    diagram={diagram}
                    model={model}
                    assets={assets}
                    saving={savingTopology}
                    onSave={saveDiagram}
                    onDiscard={() => setEditorOpen(false)}
                  />
                ) : topology.length === 0 ? (
                  <div className="flex justify-center px-5 py-16">
                    <div
                      className="w-85 rounded-xl border-2 border-dashed px-6 py-8 text-center"
                      style={{ borderColor: theme.border.secondary }}
                    >
                      <div className="font-semibold">
                        Nenhum dispositivo conectado
                      </div>

                      <div
                        className="mt-1.5 text-sm"
                        style={{ color: theme.text.opacity }}
                      >
                        Adicione o primeiro dispositivo ligado a este modem.
                      </div>

                      <div className="mt-4 flex justify-center">
                        <Button
                          label="Adicionar dispositivo"
                          icon={<IconPlus size={16} />}
                          onClick={openNew}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <NetworkDiagram
                    serialNumber={modem?.serialNumber ?? null}
                    topology={topology}
                    diagram={diagram}
                    model={model}
                    selectedId={selectedId}
                    onSelect={(node) => setSelectedId(node?.id)}
                    onEdit={openEdit}
                    onRemove={setRemoving}
                    modemInfo={modemInfo}
                  />
                )}
              </div>
            </div>
          </div>
        </FullScreenModal>

        <ModalSaveNode
          modemId={id}
          node={editing}
          topology={topology}
          defaultParentId={editing ? undefined : selectedId}
          open={modalNode}
          onClose={() => setModalNode(false)}
          onSaved={refetchTopology}
        />

        <ModalLinkPhoto
          topology={topology}
          defaultNodeId={selectedId}
          open={modalPhoto}
          onClose={() => setModalPhoto(false)}
        />

        <ModalRemoveNode
          node={removing}
          loading={removingNode}
          onConfirm={confirmRemove}
          onClose={() => setRemoving(null)}
        />

        <ModalLiveClients
          modemId={id}
          open={modalLive}
          onClose={() => setModalLive(false)}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default NetworkDevicesModemsClients
