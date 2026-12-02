import { useMemo, useState, type FC, type ReactNode } from 'react'
import { IconDots, IconEdit, IconHome, IconTrash } from '@tabler/icons-react'
import { Modal, ModalContainer } from '@/components/common'
import { useTheme } from '@/theme'
import type {
  ComplementValues,
  IComplementDetails,
  ICondominiumUnitResponse,
} from '../../../types'
import { useComplementsStore } from '../store'
import { getUnitLabel, stripComplementPrefix } from '../transformers/units'
import { ComplementGlyph } from './icons'

const MAX_VISIBLE_ITEMS = 3

type StructureLevel = {
  complement: string
  quantity: number
  detail?: IComplementDetails
}

const levelIcon = (complement: string, isLastLevel: boolean): ReactNode =>
  isLastLevel ? (
    <IconHome size={16} />
  ) : (
    <ComplementGlyph complement={complement} size={16} />
  )

const ShowMore = ({
  count,
  label,
  onClick,
}: {
  count: number
  label: string
  onClick: () => void
}) => {
  const { theme } = useTheme()
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1 self-start rounded-lg border border-dashed px-3 py-2 transition-colors hover:border-[#FF6500] hover:text-[#FF6500]"
      style={{ borderColor: theme.border.secondary, color: theme.text.opacity }}
    >
      <IconDots size={16} />
      <span className="text-xs font-medium">
        +{count} {label.toLowerCase()}
        {count > 1 ? 's' : ''}
      </span>
    </button>
  )
}

const NodeBadge = ({ icon, label }: { icon: ReactNode; label: string }) => {
  const { theme } = useTheme()
  return (
    <div className="flex items-center gap-2">
      <span
        className="flex h-8 w-8 items-center justify-center rounded-lg"
        style={{ backgroundColor: theme.background.success, color: '#FF6500' }}
      >
        {icon}
      </span>
      <span
        className="text-xs font-semibold uppercase"
        style={{ color: theme.text.primary }}
      >
        {label}
      </span>
    </div>
  )
}

/** Nó da estrutura calculada a partir das quantidades (sem árvore persistida). */
const StructureNode: FC<{
  levels: StructureLevel[]
  depth: number
  index: number
}> = ({ levels, depth, index }) => {
  const { theme } = useTheme()
  const [expanded, setExpanded] = useState(false)
  const current = levels[depth]
  if (!current) return null

  const isLastLevel = depth + 1 >= levels.length
  const label = getUnitLabel(current.complement, index, current.detail, isLastLevel)
  const hasChildren = !isLastLevel
  const childLevel = hasChildren ? levels[depth + 1] : null
  const totalChildren = childLevel ? childLevel.quantity : 0
  const visibleChildren = expanded
    ? totalChildren
    : Math.min(totalChildren, MAX_VISIBLE_ITEMS)
  const hiddenChildren = totalChildren - visibleChildren

  return (
    <div
      className="rounded-lg border p-3"
      style={{
        borderColor: theme.border.secondary,
        backgroundColor: depth === 0 ? theme.background.secondary : 'transparent',
      }}
    >
      <div className={hasChildren ? 'mb-3' : ''}>
        <NodeBadge icon={levelIcon(current.complement, isLastLevel)} label={label} />
      </div>

      {hasChildren && (
        <div
          className="ml-2 flex flex-wrap gap-2 border-l-2 pl-2"
          style={{ borderColor: theme.background.success }}
        >
          {Array.from({ length: visibleChildren }).map((_, i) => (
            <StructureNode key={i} levels={levels} depth={depth + 1} index={i} />
          ))}
          {hiddenChildren > 0 && (
            <ShowMore
              count={hiddenChildren}
              label={childLevel!.complement}
              onClick={() => setExpanded(true)}
            />
          )}
        </div>
      )}
    </div>
  )
}

/** Nó da estrutura vinda da API, com edição e exclusão de unidades. */
const TreeStructureNode: FC<{
  node: ICondominiumUnitResponse
  depth: number
  excludedIds: Set<string>
  editedValues: Map<string, string>
  complementOf: (node: ICondominiumUnitResponse, depth: number) => string
  onDeleteUnit?: (id: string) => void
  onEditUnit?: (id: string, value: string) => void
}> = ({
  node,
  depth,
  excludedIds,
  editedValues,
  complementOf,
  onDeleteUnit,
  onEditUnit,
}) => {
  const { theme } = useTheme()
  const [expanded, setExpanded] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [editValue, setEditValue] = useState('')

  const complement = complementOf(node, depth)

  const visibleChildren = useMemo(
    () =>
      (node.items ?? []).filter(
        (child) => !child.id || !excludedIds.has(child.id)
      ),
    [node.items, excludedIds]
  )

  const hasChildren = visibleChildren.length > 0
  const isLastLevel = !hasChildren
  const displayValue = stripComplementPrefix(
    (node.id && editedValues.get(node.id)) || node.value || '',
    complement
  )
  const label = `${complement} ${displayValue}`.trim()
  const visibleCount = expanded
    ? visibleChildren.length
    : Math.min(visibleChildren.length, MAX_VISIBLE_ITEMS)
  const hiddenChildren = visibleChildren.length - visibleCount
  const childComplement = hasChildren
    ? complementOf(visibleChildren[0], depth + 1)
    : ''

  const canDelete = !!onDeleteUnit && !!node.id
  const canEdit = !!onEditUnit && !!node.id

  const handleSaveEdit = () => {
    const trimmed = editValue.trim()
    if (trimmed && node.id && onEditUnit) onEditUnit(node.id, trimmed)
    setEditOpen(false)
  }

  return (
    <div
      className="relative rounded-lg border p-3"
      onMouseOver={(e) => {
        e.stopPropagation()
        setHovered(true)
      }}
      onMouseOut={(e) => {
        e.stopPropagation()
        setHovered(false)
      }}
      style={{
        borderColor: theme.border.secondary,
        backgroundColor: depth === 0 ? theme.background.secondary : 'transparent',
      }}
    >
      {(canDelete || canEdit) && (
        <div
          className="absolute right-1 top-1 flex gap-1 transition-opacity"
          style={{
            opacity: hovered || confirmOpen || editOpen ? 1 : 0,
            pointerEvents:
              hovered || confirmOpen || editOpen ? 'auto' : 'none',
          }}
        >
          {canEdit && (
            <button
              type="button"
              aria-label={`Editar ${label}`}
              onClick={() => {
                setEditValue(displayValue)
                setEditOpen(true)
              }}
              className="rounded-md p-1 hover:bg-black/5"
            >
              <IconEdit size={16} style={{ color: '#FF6500' }} />
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              aria-label={`Excluir ${label}`}
              onClick={() => setConfirmOpen(true)}
              className="rounded-md p-1 hover:bg-black/5"
            >
              <IconTrash size={16} style={{ color: '#FF6500' }} />
            </button>
          )}
        </div>
      )}

      <div className={hasChildren ? 'mb-3' : ''}>
        <NodeBadge icon={levelIcon(complement, isLastLevel)} label={label} />
      </div>

      {hasChildren && (
        <div
          className="ml-2 flex flex-wrap gap-2 border-l-2 pl-2"
          style={{ borderColor: theme.background.success }}
        >
          {visibleChildren.slice(0, visibleCount).map((child, i) => (
            <TreeStructureNode
              key={child.id ?? `${child.value}-${i}`}
              node={child}
              depth={depth + 1}
              excludedIds={excludedIds}
              editedValues={editedValues}
              complementOf={complementOf}
              onDeleteUnit={onDeleteUnit}
              onEditUnit={onEditUnit}
            />
          ))}
          {hiddenChildren > 0 && (
            <ShowMore
              count={hiddenChildren}
              label={childComplement}
              onClick={() => setExpanded(true)}
            />
          )}
        </div>
      )}

      {canDelete && (
        <Modal
          open={confirmOpen}
          title="Excluir unidade"
          text={`Tem certeza que deseja excluir ${label}${
            hasChildren ? ' e todas as suas subunidades' : ''
          } da estrutura?`}
          confirmText="Excluir"
          onClose={() => setConfirmOpen(false)}
          onConfirm={() => {
            onDeleteUnit!(node.id!)
            setConfirmOpen(false)
          }}
        />
      )}

      {canEdit && (
        <ModalContainer
          open={editOpen}
          title="Editar unidade"
          size="sm"
          confirmText="Salvar"
          confirmDisabled={!editValue.trim()}
          onClose={() => setEditOpen(false)}
          onConfirm={handleSaveEdit}
        >
          <div className="flex flex-col">
            <label
              className="mb-1 text-sm font-medium"
              style={{ color: theme.text.primary }}
            >
              {complement || 'Valor'}
            </label>
            <input
              autoFocus
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && editValue.trim()) {
                  e.preventDefault()
                  handleSaveEdit()
                }
              }}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#FF6500]"
              style={{ color: theme.text.primary }}
            />
          </div>
        </ModalContainer>
      )}
    </div>
  )
}

interface StructurePreviewProps {
  list: ComplementValues[]
  tree?: ICondominiumUnitResponse[]
  excludedIds?: Set<string>
  editedValues?: Map<string, string>
  onDeleteUnit?: (id: string) => void
  onEditUnit?: (id: string, value: string) => void
}

/** Visualização da estrutura de unidades (calculada ou vinda da API). */
const StructurePreview: FC<StructurePreviewProps> = ({
  list,
  tree,
  excludedIds,
  editedValues,
  onDeleteUnit,
  onEditUnit,
}) => {
  const { theme } = useTheme()
  const [expanded, setExpanded] = useState(false)

  const {
    data: { complementDetails, complementTypes },
  } = useComplementsStore()

  const excluded = useMemo(
    () => excludedIds ?? new Set<string>(),
    [excludedIds]
  )
  const edits = useMemo(
    () => editedValues ?? new Map<string, string>(),
    [editedValues]
  )

  const detailOf = useMemo(
    () => (complement: string) =>
      complementDetails.find((d) => d.complement === complement),
    [complementDetails]
  )

  // A árvore da API tem um nível por complemento cadastrado, independente da
  // quantidade informada na etapa — por isso ela não filtra por quantity.
  const treeLevels: StructureLevel[] = useMemo(
    () =>
      list.map((item) => ({
        complement: item.complement,
        quantity: item.quantity,
        detail: detailOf(item.complement),
      })),
    [list, detailOf]
  )

  const levels: StructureLevel[] = useMemo(
    () => treeLevels.filter((level) => level.quantity > 0),
    [treeLevels]
  )

  const visibleRoots = useMemo(
    () => (tree ?? []).filter((node) => !node.id || !excluded.has(node.id)),
    [tree, excluded]
  )

  const complementOf = useMemo(
    () => (node: ICondominiumUnitResponse, depth: number) =>
      complementTypes.find((type) => type.value === node.unitKindId)?.label ??
      treeLevels[depth]?.complement ??
      '',
    [complementTypes, treeLevels]
  )

  const hasTree = visibleRoots.length > 0

  if (!hasTree && levels.length === 0) return null

  const containerClass =
    'flex flex-wrap gap-3 rounded-lg border border-dashed p-3'

  const containerStyle = {
    borderColor: theme.border.secondary,
    backgroundColor: theme.background.primary,
  }

  const title = (
    <p
      className="mb-3 text-sm font-semibold"
      style={{ color: theme.text.primary }}
    >
      Visualização da Estrutura
    </p>
  )

  if (hasTree) {
    const rootsCount = expanded
      ? visibleRoots.length
      : Math.min(visibleRoots.length, MAX_VISIBLE_ITEMS)
    const hiddenRoots = visibleRoots.length - rootsCount

    return (
      <div>
        {title}
        <div className={containerClass} style={containerStyle}>
          {visibleRoots.slice(0, rootsCount).map((node, i) => (
            <TreeStructureNode
              key={node.id ?? `${node.value}-${i}`}
              node={node}
              depth={0}
              excludedIds={excluded}
              editedValues={edits}
              complementOf={complementOf}
              onDeleteUnit={onDeleteUnit}
              onEditUnit={onEditUnit}
            />
          ))}
          {hiddenRoots > 0 && (
            <ShowMore
              count={hiddenRoots}
              label={complementOf(visibleRoots[0], 0)}
              onClick={() => setExpanded(true)}
            />
          )}
        </div>
      </div>
    )
  }

  const firstLevel = levels[0]
  const visibleRootsCount = expanded
    ? firstLevel.quantity
    : Math.min(firstLevel.quantity, MAX_VISIBLE_ITEMS)
  const hiddenRoots = firstLevel.quantity - visibleRootsCount

  return (
    <div>
      {title}
      <div className={containerClass} style={containerStyle}>
        {Array.from({ length: visibleRootsCount }).map((_, i) => (
          <StructureNode key={i} levels={levels} depth={0} index={i} />
        ))}
        {hiddenRoots > 0 && (
          <ShowMore
            count={hiddenRoots}
            label={firstLevel.complement}
            onClick={() => setExpanded(true)}
          />
        )}
      </div>
    </div>
  )
}

export { StructurePreview }
