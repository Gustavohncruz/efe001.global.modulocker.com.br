import type { FC } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  IconCalendarEvent,
  IconCopy,
  IconHeartRateMonitor,
  IconHistory,
  IconMapPin,
  IconReceipt,
  IconScreenShare,
  IconSettings
} from '@tabler/icons-react'
import {
  IconButton,
  ModalContainer,
  StatusBadge,
  TdItem,
  Tooltip
} from '@/components/common'
import { useTheme } from '@/theme'
import type { IMlsw } from '../../types'
import { useServicesGetMlswDetail } from '../services'
import { TemplateDrawing, templateSummary } from '../../components'
import {
  ACTIVE_STATE,
  connectionLabel,
  emqxLabel,
  formatDateTime,
  settingsLabel
} from './status'

/** A largura que o desenho tem de verdade na coluna esquerda do modal. */
const DRAWING_AVAILABLE = 528

interface ModalDetailProps {
  open: boolean
  mlsw: IMlsw | null
  onClose: () => void
  onHistoryClick: () => void
  onSettingsClick: () => void
}

/**
 * O equipamento inteiro numa tela só, com o armário desenhado.
 *
 * A linha da listagem responde "como está o parque"; aqui a pergunta é sobre um
 * equipamento, e as respostas estão espalhadas por quatro telas. Por isso os
 * atalhos: quem abriu este detalhe está a um clique de agir sobre ele.
 *
 * A tela separa o volátil do estável: a faixa do topo é "como ele está agora"
 * (conexão, broker, settings, local) e muda sozinha; os cartões abaixo são o
 * que só muda por edição.
 */
const ModalDetail: FC<ModalDetailProps> = ({
  open,
  mlsw,
  onClose,
  onHistoryClick,
  onSettingsClick
}) => {
  const { theme } = useTheme()
  const navigate = useNavigate()

  const { mlswDetail, draftSettingsCode, loadingDetail } =
    useServicesGetMlswDetail(mlsw?.id, { enabled: open && !!mlsw?.id })

  const current = mlswDetail ?? mlsw
  const template = mlswDetail?.template ?? mlsw?.template
  const summary = templateSummary(template)

  const connection = connectionLabel(current?.presence)
  const emqx = emqxLabel(current?.emqxSynched)
  const config = settingsLabel(current?.settingsSynched)

  const handleCopy = async () => {
    if (!draftSettingsCode) return

    await navigator.clipboard.writeText(draftSettingsCode)
    toast.success('Código copiado!')
  }

  const goTo = (path: string) => {
    onClose()
    navigate(path)
  }

  return (
    <ModalContainer
      open={open}
      title={current?.description ?? 'Modulocker SW'}
      size="xl"
      onClose={onClose}
      loading={loadingDetail && !template?.modules}
    >
      <div className="flex max-h-[70vh] flex-col gap-5 overflow-y-auto">
        <div className="flex flex-wrap items-center gap-3">
          <span
            className="font-mono text-xs"
            style={{ color: theme.text.opacity }}
          >
            {current?.serialNumber}
          </span>

          <StatusBadge
            tone={current?.state === ACTIVE_STATE ? 'primary' : 'default'}
          >
            {current?.state === ACTIVE_STATE ? 'Ativo' : 'Inativo'}
          </StatusBadge>
        </div>

        <div
          className="grid grid-cols-12 gap-3 rounded-lg border p-3"
          style={{
            borderColor: theme.border.secondary,
            backgroundColor: theme.background.primary
          }}
        >
          <TdItem
            attribute="Conexão"
            value={
              <Tooltip text={connection.hint}>
                <StatusBadge dot tone={connection.tone}>
                  {connection.label}
                </StatusBadge>
              </Tooltip>
            }
            colProps="col-span-12 md:col-span-3"
          />
          <TdItem
            attribute="Pré-requisitos"
            value={
              <div className="flex flex-wrap gap-2">
                <Tooltip text={emqx.hint}>
                  <StatusBadge dot tone={emqx.synched ? 'success' : 'default'}>
                    {`IoT ${emqx.label}`}
                  </StatusBadge>
                </Tooltip>
                <Tooltip text={config.hint}>
                  <StatusBadge
                    dot
                    tone={config.synched ? 'success' : 'default'}
                  >
                    {`Settings ${config.label}`}
                  </StatusBadge>
                </Tooltip>
              </div>
            }
            colProps="col-span-12 md:col-span-3"
          />
          <TdItem
            attribute="Última comunicação"
            value={formatDateTime(current?.presence?.lastSeenAt)}
            colProps="col-span-12 md:col-span-3"
          />
          <TdItem
            attribute="Local atual"
            value={
              current?.venue ? (
                <div className="flex flex-col gap-1">
                  <StatusBadge tone="primary" icon={<IconMapPin size={12} />}>
                    {current.venue.name}
                  </StatusBadge>
                  <span
                    className="text-xs"
                    style={{ color: theme.text.opacity }}
                  >
                    desde {formatDateTime(current.venue.arrivedAt)}
                  </span>
                </div>
              ) : (
                'Sem local'
              )
            }
            colProps="col-span-12 md:col-span-3"
          />
        </div>

        <div className="flex flex-col gap-4 lg:flex-row">
          <div
            className="flex-1 rounded-lg border p-3"
            style={{ borderColor: theme.border.secondary }}
          >
            <span
              className="text-xs uppercase"
              style={{ color: theme.text.opacity }}
            >
              Armário
            </span>

            {template?.modules?.length ? (
              <>
                <TemplateDrawing
                  template={template}
                  size="md"
                  available={DRAWING_AVAILABLE}
                />

                <span className="text-xs" style={{ color: theme.text.opacity }}>
                  {summary.modules} módulo(s), {summary.boxes} box(es)
                  {summary.thermal ? `, ${summary.thermal} térmico(s)` : ''}
                </span>
              </>
            ) : (
              <p className="text-sm" style={{ color: theme.text.opacity }}>
                Sem template associado. A grade física é definida na edição do
                equipamento.
              </p>
            )}
          </div>

          <div className="flex flex-1 flex-col gap-4">
            <div
              className="rounded-lg border p-3"
              style={{ borderColor: theme.border.secondary }}
            >
              <span
                className="text-xs uppercase"
                style={{ color: theme.text.opacity }}
              >
                Cadastro
              </span>

              <div className="grid grid-cols-12 gap-2">
                <TdItem
                  attribute="Template"
                  value={template?.code ?? '-'}
                  colProps="col-span-6 md:col-span-4 code"
                />
                <TdItem
                  attribute="Descrição do template"
                  value={template?.description ?? '-'}
                  colProps="col-span-6 md:col-span-4"
                />
                <TdItem
                  attribute="Cadastrado em"
                  value={formatDateTime(current?.createdAt)}
                  colProps="col-span-6 md:col-span-4"
                />
                <TdItem
                  attribute="Versão do app"
                  value={current?.presence?.appVersion ?? '-'}
                  colProps="col-span-6 md:col-span-4"
                />
                <TdItem
                  attribute="Android"
                  value={current?.presence?.androidVersion ?? '-'}
                  colProps="col-span-6 md:col-span-4"
                />
              </div>
            </div>

            {/* Tracejado para ler como credencial, apartada do cadastro */}
            <div
              className="rounded-lg border border-dashed p-3"
              style={{ borderColor: theme.border.secondary }}
            >
              <span
                className="text-xs uppercase"
                style={{ color: theme.text.opacity }}
              >
                Código de provisionamento
              </span>

              <div className="flex items-center gap-2">
                <span className="font-mono text-lg font-semibold tracking-[3px]">
                  {draftSettingsCode ?? '...'}
                </span>

                <Tooltip text="Copiar código">
                  <IconButton onClick={handleCopy}>
                    <IconCopy size={16} style={{ color: theme.text.primary }} />
                  </IconButton>
                </Tooltip>
              </div>

              <span className="text-xs" style={{ color: theme.text.opacity }}>
                O instalador digita o número de série e este código na tela do
                equipamento zerado.
              </span>
            </div>
          </div>
        </div>

        <hr style={{ borderColor: theme.border.secondary }} />

        {/* Atalhos: o que se faz com o equipamento depois de olhar para ele */}
        <div className="flex flex-wrap items-center gap-2">
          <Tooltip text="Painel de controle">
            <IconButton
              onClick={() =>
                goTo(`/mlsw/painel/${current?.serialNumber}`)
              }
            >
              <IconHeartRateMonitor
                size={18}
                style={{ color: theme.text.primary }}
              />
            </IconButton>
          </Tooltip>

          <Tooltip text="Espelhamento de tela">
            <IconButton
              onClick={() =>
                goTo(`/mlsw/argus?serial=${current?.serialNumber}`)
              }
            >
              <IconScreenShare
                size={18}
                style={{ color: theme.text.primary }}
              />
            </IconButton>
          </Tooltip>

          <Tooltip text="Settings">
            <IconButton onClick={onSettingsClick}>
              <IconSettings size={18} style={{ color: theme.text.primary }} />
            </IconButton>
          </Tooltip>

          <Tooltip text="Histórico">
            <IconButton onClick={onHistoryClick}>
              <IconHistory size={18} style={{ color: theme.text.primary }} />
            </IconButton>
          </Tooltip>

          <Tooltip text="Locais de instalação">
            <IconButton onClick={() => goTo('/mlsw/locais')}>
              <IconCalendarEvent
                size={18}
                style={{ color: theme.text.primary }}
              />
            </IconButton>
          </Tooltip>

          <Tooltip text="Reservas">
            <IconButton onClick={() => goTo('/mlsw/reservas')}>
              <IconReceipt size={18} style={{ color: theme.text.primary }} />
            </IconButton>
          </Tooltip>
        </div>
      </div>
    </ModalContainer>
  )
}

export { ModalDetail }
