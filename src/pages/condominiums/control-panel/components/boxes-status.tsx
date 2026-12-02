import { type FC, useMemo, useState } from 'react'
import dayjs from 'dayjs'
import toast from 'react-hot-toast'
import {
  IconAlertTriangle,
  IconBan,
  IconBox,
  IconBoxMultiple,
  IconChevronDown,
  IconCircleFilled,
  IconListDetails
} from '@tabler/icons-react'
import { Modal, RefreshButton, StatusBadge, Tooltip } from '@/components/common'
import { Checkbox } from '@/components/form'
import {
  usePostBlockUnblock,
  usePostDriverRestore,
  usePostTransactionsCancel
} from '@/services/condominiums'
import { useTheme } from '@/theme'
import {
  failureMessage,
  getBoxErrorRate,
  getBoxRows,
  getBoxStatus,
  getDoorStatus,
  outcomesFromCancel,
  outcomesFromProcedure
} from '../transformers'
import {
  pendingOperationsStore,
  usePendingOperations
} from '../store/pending-operations.store'
import type {
  IBoxRow,
  IGetDevicesResponse,
  IPendingOperation,
  IPendingOutcome
} from '../types'
import { InspectionOpen } from '../../commands/functionalities/inspection-open'
import { BoxesActionsBar } from './boxes-actions-bar'
import { PendingBadge } from './pending-badge'

// Grade base: MÓDULO · BOX · TAMANHO · QOS · ENTRADA AUX. · PORTA · STATUS · chevron.
const GRID_COLS =
  'minmax(72px,0.7fr) minmax(64px,0.7fr) minmax(80px,0.8fr) minmax(110px,1fr) minmax(110px,1fr) minmax(100px,1fr) minmax(140px,1.3fr) 36px'
// Grade mobile: sem as colunas Módulo, Protocolo QOS, Entrada Aux. e Porta.
// Coluna Box reduzida (mostra apenas a tag + alertas).
const GRID_COLS_MOBILE =
  'minmax(44px,0.4fr) minmax(80px,0.8fr) minmax(140px,1.3fr) 36px'
// Coluna do checkbox de seleção, prefixada quando a tabela é selecionável.
const SELECT_COL = '32px'

const HEADERS = [
  'Módulo',
  'Box',
  'Tamanho',
  'Protocolo QOS',
  'Entrada Aux.',
  'Porta',
  'Status'
]

// Colunas ocultas no mobile.
const MOBILE_HIDDEN_HEADERS = [
  'Módulo',
  'Protocolo QOS',
  'Entrada Aux.',
  'Porta'
]

type ActionId = 'block' | 'unblock' | 'normalize' | 'cancel'

const ACTION_COPY: Record<ActionId, { title: string; text: string }> = {
  block: {
    title: 'Bloquear Boxes',
    text: 'Tem certeza que deseja bloquear os boxes selecionados?'
  },
  unblock: {
    title: 'Desbloquear Boxes',
    text: 'Tem certeza que deseja desbloquear os boxes selecionados?'
  },
  normalize: {
    title: 'Normalizar Boxes',
    text: 'Tem certeza que deseja normalizar os boxes selecionados?'
  },
  cancel: {
    title: 'Cancelar Transações',
    text: 'Tem certeza que deseja cancelar as transações dos boxes selecionados?'
  }
}

interface DetailItemProps {
  label: string
  value: string
}

const DetailItem: FC<DetailItemProps> = ({ label, value }) => {
  const { theme } = useTheme()
  return (
    <div className="flex flex-col gap-0.5">
      <span
        className="text-[11px] font-semibold uppercase"
        style={{ color: theme.text.opacity }}
      >
        {label}
      </span>
      <span className="text-sm" style={{ color: theme.text.primary }}>
        {value}
      </span>
    </div>
  )
}

interface BoxRowProps {
  box: IBoxRow
  gridCols: string
  selectable: boolean
  checked: boolean
  onToggle: () => void
  /** Ação disparada no box ainda sem confirmação da leitura de status. */
  pending?: IPendingOperation
}

const BoxRow: FC<BoxRowProps> = ({
  box,
  gridCols,
  selectable,
  checked,
  onToggle,
  pending
}) => {
  const { theme, isMobile } = useTheme()
  const [open, setOpen] = useState(false)

  const status = getBoxStatus(box, isMobile)
  const door = getDoorStatus(box)
  const qos = getBoxErrorRate(box)

  const delivery = box.delivery
    ? `${dayjs(box.delivery.deliveredAt).format('DD/MM/YYYY')}${box.delivery.code ? ` · ${box.delivery.code}` : ''}`
    : '-'

  return (
    <div style={{ borderTop: `1px solid ${theme.border.secondary}` }}>
      <div
        className="grid items-center gap-2 px-4 py-3"
        style={{ gridTemplateColumns: gridCols }}
      >
        {/* Seleção */}
        {selectable && <Checkbox checked={checked} onCheck={onToggle} />}

        {/* Módulo — oculto no mobile */}
        {!isMobile && (
          <span
            className="flex items-center gap-1.5 text-sm"
            style={{ color: theme.text.primary }}
          >
            <IconBoxMultiple
              size={16}
              style={{ color: theme.decoration.main }}
            />
            {box.module}
          </span>
        )}

        {/* Box + alertas */}
        <span
          className="flex items-center gap-1 text-sm font-bold"
          style={{ color: theme.text.primary }}
        >
          {box.tag}
          {box.blocked && (
            <Tooltip text="Bloqueado">
              <IconBan size={15} style={{ color: theme.text.error }} />
            </Tooltip>
          )}
          {box.tampered && (
            <Tooltip text="Violado">
              <IconAlertTriangle
                size={15}
                style={{ color: theme.text.warning }}
              />
            </Tooltip>
          )}
        </span>

        {/* Tamanho */}
        <span
          className="flex items-center gap-1.5 text-sm"
          style={{ color: theme.text.primary }}
        >
          <IconBox size={16} style={{ color: theme.decoration.main }} />
          {box.size}
        </span>

        {/* Protocolo QOS — oculto no mobile */}
        {!isMobile && (
          <span
            className="flex items-center gap-1.5 text-sm"
            style={{ color: theme.text.primary }}
          >
            <IconCircleFilled
              size={8}
              style={{ color: theme.decoration.main }}
            />
            {qos}
          </span>
        )}

        {/* Entrada Auxiliar — oculto no mobile */}
        {!isMobile && (
          <StatusBadge dot tone={box.tamperInput ? 'success' : 'default'}>
            {box.tamperInput ? 'Ativada' : 'Desativada'}
          </StatusBadge>
        )}

        {/* Porta — oculto no mobile */}
        {!isMobile && (
          <StatusBadge dot tone={door.tone}>
            {door.label}
          </StatusBadge>
        )}

        {/* Status + acompanhamento da ação disparada no box */}
        <div className="flex flex-col items-start gap-1">
          <StatusBadge dot tone={status.tone}>
            {status.label}
          </StatusBadge>
          {pending && <PendingBadge operation={pending} />}
        </div>

        {/* Expandir */}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="flex cursor-pointer items-center justify-center"
        >
          <IconChevronDown
            size={18}
            className={`transition-transform ${open ? 'rotate-180' : ''}`}
            style={{ color: theme.text.opacity }}
          />
        </button>
      </div>

      {/* Detalhes colapsáveis */}
      <div
        className="grid transition-[grid-template-rows] duration-300 ease-in-out"
        style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden">
          <div
            className="grid grid-cols-2 gap-4 px-4 pt-4 pb-4 sm:grid-cols-4"
            style={{ backgroundColor: theme.background.primary }}
          >
            {/* No mobile, Módulo e Porta ficam ocultos na linha e aparecem aqui. */}
            {isMobile && (
              <DetailItem label="Módulo" value={String(box.module)} />
            )}
            {isMobile && <DetailItem label="Porta" value={door.label} />}
            <DetailItem label="Entrega" value={delivery} />
            <DetailItem label="Tag" value={String(box.tag)} />
            <DetailItem label="Slot" value={String(box.slot)} />
            <DetailItem label="Inscrito" value={box.enrolled ? 'Sim' : 'Não'} />
            <DetailItem
              label="Contadores"
              value={`rx ${box.rxCounter ?? 0} · tx ${box.txCounter ?? 0}`}
            />
            <DetailItem
              label="Conexão"
              value={box.alive ? 'Online' : 'Offline'}
            />
            <DetailItem
              label="Alarme de porta"
              value={box.doorAlarm ? 'Sim' : 'Não'}
            />
            <DetailItem label="Estado de negócio" value={box.businessState} />
          </div>
        </div>
      </div>
    </div>
  )
}

interface BoxesStatusProps {
  status?: IGetDevicesResponse
  serialNumber?: string
  condoId?: string
  onRefresh?: () => void
  loading?: boolean
  /** Habilita seleção de linhas e ações em lote (desligado no histórico). */
  selectable?: boolean
  /** O status veio da leitura automática das pendências: mantém a seleção. */
  preserveSelection?: boolean
}

const BoxesStatus: FC<BoxesStatusProps> = ({
  status,
  serialNumber,
  condoId,
  onRefresh,
  loading,
  selectable = false,
  preserveSelection = false
}) => {
  const { theme, isMobile } = useTheme()

  const rows = useMemo(() => getBoxRows(status), [status])

  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [confirmAction, setConfirmAction] = useState<ActionId | null>(null)
  const [inspectionOpen, setInspectionOpen] = useState(false)

  // Limpa a seleção quando o status muda (refresh, troca de dispositivo),
  // exceto na leitura automática das pendências.
  const [prevStatus, setPrevStatus] = useState(status)
  if (prevStatus !== status) {
    setPrevStatus(status)
    if (!preserveSelection) setSelected(new Set())
  }

  const { mutate: postBlockUnblock, isLoading: loadingBlock } =
    usePostBlockUnblock()
  const { mutate: postDriverRestore, isLoading: loadingRestore } =
    usePostDriverRestore()
  const { mutate: postTransactionsCancel, isLoading: loadingCancel } =
    usePostTransactionsCancel()

  const actionLoading = loadingBlock || loadingRestore || loadingCancel

  const pendingByTag = usePendingOperations(serialNumber)
  const startPending = pendingOperationsStore((state) => state.start)
  const resolvePending = pendingOperationsStore((state) => state.resolve)

  const showSelection = selectable && !!serialNumber

  const selectedBoxes = useMemo(
    () => rows.filter((box) => selected.has(box.tag)),
    [rows, selected]
  )

  const allChecked = rows.length > 0 && selected.size === rows.length

  const toggleAll = () =>
    setSelected((prev) =>
      prev.size === rows.length
        ? new Set()
        : new Set(rows.map((box) => box.tag))
    )

  const toggleRow = (tag: number) =>
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(tag)) next.delete(tag)
      else next.add(tag)
      return next
    })

  const runAction = () => {
    if (!confirmAction || !serialNumber) return

    const tags = selectedBoxes.map((box) => box.tag)
    const deliveries = selectedBoxes
      .map((box) => box.delivery?.id)
      .filter((id): id is string => !!id)

    const action = confirmAction
    // Cancelamento vai por encomenda: só acompanha o box que tem uma.
    const tagByDelivery = new Map(
      selectedBoxes.flatMap((box) =>
        box.delivery?.id ? [[box.delivery.id, box.tag] as const] : []
      )
    )
    const trackedTags =
      action === 'cancel' ? [...tagByDelivery.values()] : tags
    const startedAt = startPending(serialNumber, trackedTags, action)

    const messages: Record<ActionId, string> = {
      block: 'Boxes bloqueados com sucesso!',
      unblock: 'Boxes desbloqueados com sucesso!',
      normalize: 'Boxes normalizados com sucesso!',
      cancel: 'Transações canceladas com sucesso!'
    }

    const request =
      confirmAction === 'block'
        ? postBlockUnblock({ serialNumber, toBlock: tags, toUnBlock: [] })
        : confirmAction === 'unblock'
          ? postBlockUnblock({ serialNumber, toBlock: [], toUnBlock: tags })
          : confirmAction === 'normalize'
            ? postDriverRestore({ serialNumber, tags })
            : postTransactionsCancel({ deliveries })

    request.then(
      (result) =>
        resolvePending(
          serialNumber,
          startedAt,
          action === 'cancel'
            ? outcomesFromCancel(tagByDelivery, result)
            : outcomesFromProcedure(action, tags, result)
        ),
      (error) =>
        resolvePending(
          serialNumber,
          startedAt,
          trackedTags.map<IPendingOutcome>((tag) => ({
            tag,
            ok: false,
            message: failureMessage(error)
          }))
        )
    )

    toast
      .promise(request, {
        loading: 'Processando...',
        success: messages[confirmAction],
        error: 'Falha ao processar a ação.'
      })
      .then(() => {
        setSelected(new Set())
        onRefresh?.()
      })

    setConfirmAction(null)
  }

  const updatedAt = status?.payload?.clock?.timestamp
    ? dayjs(status.payload.clock.timestamp).format('DD/MM/YYYY HH:mm')
    : null

  const baseGrid = isMobile ? GRID_COLS_MOBILE : GRID_COLS
  const gridCols = showSelection ? `${SELECT_COL} ${baseGrid}` : baseGrid

  const headers = isMobile
    ? HEADERS.filter((header) => !MOBILE_HIDDEN_HEADERS.includes(header))
    : HEADERS

  if (!rows.length) return null

  return (
    <div
      className="flex flex-col overflow-hidden rounded-xl border"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-2">
          <IconListDetails size={22} style={{ color: theme.decoration.main }} />
          <span
            className="text-base font-semibold"
            style={{ color: theme.text.primary }}
          >
            Status dos Boxes
          </span>
        </div>

        <div className="flex items-center gap-2">
          {updatedAt && (
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              Atualizado em {updatedAt}
            </span>
          )}
          {onRefresh && <RefreshButton onClick={onRefresh} loading={loading} />}
        </div>
      </div>

      {showSelection && (
        <div className="px-4 pb-3">
          <BoxesActionsBar
            rows={rows}
            selected={selectedBoxes}
            onToggleAll={toggleAll}
            onBlock={() => setConfirmAction('block')}
            onUnblock={() => setConfirmAction('unblock')}
            onNormalize={() => setConfirmAction('normalize')}
            onCancel={() => setConfirmAction('cancel')}
            onInspect={() => setInspectionOpen(true)}
          />
        </div>
      )}

      <div>
        <div className={isMobile ? 'min-w-[380px]' : 'min-w-[820px]'}>
          {/* Cabeçalho da grade */}
          <div
            className="grid items-center gap-3 px-4 py-2"
            style={{
              gridTemplateColumns: gridCols,
              backgroundColor: theme.background.primary
            }}
          >
            {showSelection && (
              <Checkbox checked={allChecked} onCheck={toggleAll} />
            )}
            {headers.map((header) => (
              <span
                key={header}
                className="text-[11px] font-semibold uppercase"
                style={{ color: theme.text.opacity }}
              >
                {header}
              </span>
            ))}
            <span />
          </div>

          {/* Linhas */}
          {rows.map((box) => (
            <BoxRow
              key={`${box.module}-${box.slot}`}
              box={box}
              gridCols={gridCols}
              selectable={showSelection}
              checked={selected.has(box.tag)}
              onToggle={() => toggleRow(box.tag)}
              pending={selectable ? pendingByTag.get(box.tag) : undefined}
            />
          ))}
        </div>
      </div>

      {/* Confirmação da ação em lote */}
      <Modal
        open={!!confirmAction}
        title={confirmAction ? ACTION_COPY[confirmAction].title : ''}
        text={confirmAction ? ACTION_COPY[confirmAction].text : ''}
        loading={actionLoading}
        confirmText="Confirmar"
        onClose={() => setConfirmAction(null)}
        onConfirm={runAction}
      />

      {serialNumber && (
        <InspectionOpen
          open={inspectionOpen}
          onClose={() => setInspectionOpen(false)}
          serialNumber={serialNumber}
          condoId={condoId}
          initialTags={selectedBoxes.map((box) => box.tag)}
          boxesSelectable={false}
        />
      )}
    </div>
  )
}

export { BoxesStatus }
