import type { FC } from 'react'
import { IconBan, IconCategory, IconCircleCheck, IconEdit, IconHash, IconMapPin, IconShieldCheck, IconX } from '@tabler/icons-react'
import {
  Chip,
  EntityCard,
  EntityCardDivider,
  EntityCardRow,
  IconButton,
  InfoBanner,
  RowOptions,
  StatusBadge
} from '@/components/common'
import { useTheme, withAlpha } from '@/theme'
import type { BoardTree } from '@/pages/condominiums/helpers'
import type { ICondoPolicySummary, IDeliveryCategory } from '../../../types'
import { categoryColor, chipsOf, navigationLabel, unitCount, type CategoryDraft } from '../model/category-model'

interface CategoryCardProps {
  category: IDeliveryCategory
  draft: CategoryDraft
  tree: BoardTree
  policy?: ICondoPolicySummary
  isTarget: boolean
  readOnly: boolean
  editLocked: boolean
  notice?: string
  problems: string[]
  inactiveUnits: number
  onEdit: () => void
  onToggleState: () => void
  onRemoveNodes: (nodeIds: string[]) => void
}

const CategoryCard: FC<CategoryCardProps> = ({
  category,
  draft,
  tree,
  policy,
  isTarget,
  readOnly,
  editLocked,
  notice,
  problems,
  inactiveUnits,
  onEdit,
  onToggleState,
  onRemoveNodes
}) => {
  const { theme } = useTheme()
  const active = draft.state === 'active'
  const color = categoryColor(category.code, theme)
  const chips = readOnly
    ? category.unitPaths.map((path) => ({ key: path, label: path, ids: [] as string[] }))
    : chipsOf(draft.kindValueIds, tree)

  return (
    <div
      data-drop-category={active && !readOnly ? category.id : undefined}
      className="h-full rounded-xl"
      style={{ boxShadow: isTarget ? `0 0 0 2px ${color}` : undefined, opacity: active ? 1 : 0.6 }}
    >
      <EntityCard
        className="h-full"
        title={`C${category.code} · ${category.name}`}
        icon={<IconCategory size={22} color={color} />}
        subtitle={navigationLabel(draft.kindValueIds, tree) || 'Sem unidades'}
        headerAction={
          readOnly ? undefined : (
            <RowOptions
              items={[
                ...(editLocked ? [] : [{ Icon: <IconEdit size={14} />, label: 'Editar', fn: onEdit }]),
                active
                  ? { Icon: <IconBan size={14} />, label: 'Inativar', fn: onToggleState }
                  : { Icon: <IconCircleCheck size={14} />, label: 'Reativar', fn: onToggleState }
              ]}
            />
          )
        }
        footer={
          <div className="flex items-end justify-between gap-2">
            <span className="text-sm" style={{ color: theme.text.primary }}>
              {active ? `${unitCount(draft.kindValueIds, tree)} unidade(s)` : '-'}
              {active && inactiveUnits ? ` · ${inactiveUnits} inativa(s)` : ''}
            </span>
            <StatusBadge tone={active ? 'success' : 'error'} dot>
              {active ? 'Ativa' : 'Inativa'}
            </StatusBadge>
          </div>
        }
      >
        <EntityCardRow
          icon={<IconShieldCheck size={18} />}
          label="Política"
          value={policy ? `P${policy.code} · ${policy.name}` : 'Sem política'}
        />
        <EntityCardRow
          icon={<IconHash size={18} />}
          label="Referência"
          value={category.referenceKind === 'FECHADA' ? 'Fechada' : 'Aberta'}
        />
        {active && (
          <>
            <EntityCardDivider />
            <div className="flex flex-col gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-medium uppercase" style={{ color: theme.text.primary }}>
                <IconMapPin size={18} />
                Unidades
              </span>
              <div className="flex flex-wrap gap-1.5">
                {chips.map((chip) => (
                  <span
                    key={chip.key}
                    className="inline-flex items-center gap-1 rounded-full"
                    style={{ backgroundColor: withAlpha(color, 0.14) }}
                  >
                    <Chip>{chip.label}</Chip>
                    {!readOnly && (
                      <IconButton aria-label={`Tirar ${chip.label} de C${category.code}`} onClick={() => onRemoveNodes(chip.ids)}>
                        <IconX size={14} color={theme.text.opacity} />
                      </IconButton>
                    )}
                  </span>
                ))}
                {!chips.length && (
                  <span className="text-xs italic" style={{ color: theme.text.opacity }}>
                    Arraste unidades do grafo para cá
                  </span>
                )}
              </div>
            </div>
            {!policy && (
              <InfoBanner variant="warning" appearance="soft">
                Sem política: não aceita novas associações.
              </InfoBanner>
            )}
            {problems.length > 0 && (
              <InfoBanner variant="error" appearance="soft">
                {problems.length} problema(s) de referência: {problems[0]}
              </InfoBanner>
            )}
            {notice && (
              <InfoBanner variant="info" appearance="soft">
                {notice}
              </InfoBanner>
            )}
          </>
        )}
      </EntityCard>
    </div>
  )
}

export { CategoryCard }
