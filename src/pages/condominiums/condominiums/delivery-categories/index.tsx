import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'
import {
  IconBinaryTree,
  IconCategory,
  IconCube,
  IconLayoutGridRemove,
  IconListCheck,
  IconPlus
} from '@tabler/icons-react'
import {
  AddItemButton,
  CardList,
  DataTable,
  EmptyState,
  InfoBanner,
  PageTabs,
  SectionTitle,
  SkeletonCard
} from '@/components/common'
import { Button, Checkbox, DatePicker, Input, Select } from '@/components/form'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'
import { usePalette, useTheme } from '@/theme'
import { changedRules, RULE_ROWS, type BoardNode, type RuleRow, type RulesDrafts } from '@/pages/condominiums/helpers'
import { modulesToBuilderSets } from '../../modulockers/transformers'
import type { IDeliveryCategory, LifeState } from '../../types'
import {
  CategoryCard,
  policiesColumns,
  ScopeCategories,
  ScopeLockerCard,
  UnitTreeCanvas,
  type ScopeLocker
} from './components'
import {
  assignNodes,
  categoryColor,
  changedIds,
  changedInstallations,
  leavesOf,
  ownerOf,
  removeNodes,
  scopeStatus,
  setCategoryState,
  toDrafts,
  toggleScope,
  toPayload,
  uncategorizedCount,
  type Drafts,
  type Installations
} from './model/category-model'
import { categoryLeaves, DEFAULT_REFERENCE_FIELDS, referenceProblems } from './model/reference-model'
import { emptySelection, select, type SelectMode } from './model/selection-model'
import { categoriesPath, type CategoriesTab } from './paths'
import {
  useServicesDeliveryCategories,
  useServicesDeliveryCategoriesActions,
  useServicesScopeModulockers
} from './services'

const LIST_PATH = '/condominiums/condominiums'

const DeliveryCategories = () => {
  const { condominiumId = '' } = useParams<{ condominiumId: string }>()
  const listPath = useOriginPath(LIST_PATH)
  const { state } = useLocation()
  const navigate = useNavigate()
  const { theme } = useTheme()
  const palette = usePalette()

  const [tab, setTab] = useState<CategoriesTab>((state as { tab?: CategoriesTab } | null)?.tab ?? 'policies')
  const [at, setAt] = useState('')
  const atIso = at ? dayjs(at).endOf('day').toISOString() : undefined
  const readOnly = !!atIso

  const { condoName, tree, levels, categoriesData, getCategories, loadingCategories } = useServicesDeliveryCategories(
    condominiumId,
    atIso
  )
  const { putCategories, updatePolicy, changeUnitsState, savingCategories, changingUnits } =
    useServicesDeliveryCategoriesActions()

  const categories = useMemo(() => categoriesData?.categories ?? [], [categoriesData])
  const policies = useMemo(() => categoriesData?.policies ?? [], [categoriesData])
  const modulockers = useMemo(() => categoriesData?.modulockers ?? [], [categoriesData])
  const units = useMemo(() => categoriesData?.units ?? [], [categoriesData])

  const savedDrafts = useMemo(() => toDrafts(categories), [categories])
  const [drafts, setDrafts] = useState<Drafts>({})
  useEffect(() => setDrafts(savedDrafts), [savedDrafts])

  const savedRules = useMemo<RulesDrafts>(
    () => Object.fromEntries(policies.map((policy) => [policy.id, policy.rules])),
    [policies]
  )
  const [rules, setRules] = useState<RulesDrafts>({})
  useEffect(() => setRules(savedRules), [savedRules])

  const savedInstallations = useMemo<Installations>(
    () => Object.fromEntries(modulockers.map((m) => [m.serialNumber, m.installationPoint ?? ''])),
    [modulockers]
  )
  const [installations, setInstallations] = useState<Installations>({})
  useEffect(() => setInstallations(savedInstallations), [savedInstallations])

  const [selection, setSelection] = useState(emptySelection)
  const [dropTarget, setDropTarget] = useState<string | null>(null)
  const [notice, setNotice] = useState<Record<string, string>>({})
  const [showInactive, setShowInactive] = useState(false)
  const [reason, setReason] = useState('')

  const serials = useMemo(() => modulockers.map((m) => m.serialNumber), [modulockers])
  const { modulockersData, searchModulockers } = useServicesScopeModulockers(serials)
  useEffect(() => {
    if (serials.length) void searchModulockers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serials.join(',')])

  const lockers: ScopeLocker[] = useMemo(() => {
    const modules = new Map(modulockersData.map((device) => [device.serialNumber, device.modules]))
    return modulockers.map((m) => ({
      serialNumber: m.serialNumber,
      description: m.description,
      state: m.state,
      sets: modulesToBuilderSets(modules.get(m.serialNumber))
    }))
  }, [modulockers, modulockersData])

  const dirtyCategories = changedIds(savedDrafts, drafts)
  const dirtyRules = changedRules(savedRules, rules)
  const dirtyInstallations = changedInstallations(savedInstallations, installations)
  const dirty =
    dirtyCategories.length > 0 || dirtyRules.length > 0 || dirtyInstallations.length > 0

  const codeById = useMemo(() => new Map(categories.map((category) => [category.id, category.code])), [categories])
  const activeCategories = categories.filter((category) => drafts[category.id]?.state === 'active')
  const visibleCategories = categories.filter((category) => showInactive || drafts[category.id]?.state === 'active')
  const policyById = new Map(policies.map((policy) => [policy.id, policy]))

  const colorOf = useMemo(
    () => (node: BoardNode) => {
      const owner = ownerOf(node, drafts)
      return owner ? categoryColor(codeById.get(owner) ?? 1, palette) : null
    },
    [drafts, codeById, palette]
  )

  const inactiveLeaves = useMemo(() => {
    const out = new Set<string>()
    for (const unit of units) {
      if (unit.state !== 'inactive' || !unit.kindValueId) continue
      const node = tree.byId.get(unit.kindValueId)
      if (node && ownerOf(node, drafts) === unit.categoryId) out.add(unit.kindValueId)
    }
    return out
  }, [units, tree, drafts])

  const inactiveUnits = useMemo(() => {
    const out: Record<string, number> = {}
    for (const unit of units) if (unit.state === 'inactive') out[unit.categoryId] = (out[unit.categoryId] ?? 0) + 1
    return out
  }, [units])

  const problems = useMemo(() => {
    if (!levels.length) return {} as Record<string, string[]>
    return Object.fromEntries(
      activeCategories.map((category) => [
        category.id,
        referenceProblems(categoryLeaves(tree, drafts[category.id].kindValueIds, category.referenceFields, levels))
      ])
    ) as Record<string, string[]>
  }, [activeCategories, drafts, tree, levels])

  const status = useMemo(() => scopeStatus(modulockers, drafts, installations), [modulockers, drafts, installations])

  const goTo = (path: string) => navigate(path, { state: { from: listPath, tab } })

  const handleAssign = (categoryId: string, nodeIds: string[]) => {
    if (readOnly) return
    const result = assignNodes(drafts, categoryId, nodeIds, tree)
    if (result.kind === 'already') return void toast(`Já está em C${codeById.get(categoryId)}.`)

    const fields = categories.find((category) => category.id === categoryId)?.referenceFields ?? DEFAULT_REFERENCE_FIELDS
    const found = referenceProblems(categoryLeaves(tree, result.drafts[categoryId].kindValueIds, fields, levels))
    if (found.length) {
      return void toast.error(`C${codeById.get(categoryId)}: ${found[0]}${found.length > 1 ? ` (e mais ${found.length - 1})` : ''}`)
    }

    const used = new Set([
      ...(categoriesData?.usedKindValueIds ?? []),
      ...units.filter((unit) => unit.kindValueId).map((unit) => unit.kindValueId as string)
    ])
    const succeeded = leavesOf(nodeIds, tree).filter((leafId) => {
      const node = tree.byId.get(leafId)
      const before = node ? ownerOf(node, savedDrafts) : null
      return used.has(leafId) && !!before && before !== categoryId
    }).length

    setDrafts(result.drafts)
    setNotice({
      [categoryId]: [
        result.moved ? `${result.moved} unidade(s) vieram de outra categoria` : '',
        succeeded ? `${succeeded} com uso: salvar registra a sucessão` : ''
      ]
        .filter(Boolean)
        .join(' · ')
    })
    setSelection(emptySelection)
  }

  const handleSave = () =>
    toast
      .promise(
        (async () => {
          if (dirtyCategories.length || dirtyInstallations.length) {
            await putCategories(condominiumId, toPayload(categories, drafts, dirtyCategories), dirtyInstallations)
          }
          for (const { policyId, rules: next } of dirtyRules) await updatePolicy(condominiumId, policyId, { rules: next })
        })(),
        {
          loading: 'Salvando...',
          success: 'Categorias salvas com sucesso!',
          error: (err) => (err instanceof Error && err.message) || 'Falha ao salvar as categorias.'
        }
      )
      .then(() => {
        setNotice({})
        void getCategories()
      })

  const handleDiscard = () => {
    setDrafts(savedDrafts)
    setRules(savedRules)
    setInstallations(savedInstallations)
    setNotice({})
    setSelection(emptySelection)
  }

  const handleUnitsState = (next: LifeState) => {
    if (!reason.trim()) return void toast.error('Informe o motivo.')
    const kindValueIds = leavesOf(selection.ids, tree)
    toast
      .promise(changeUnitsState(condominiumId, { kindValueIds, state: next, reason: reason.trim() }), {
        loading: next === 'inactive' ? 'Inativando...' : 'Reativando...',
        success: `${kindValueIds.length} unidade(s) ${next === 'inactive' ? 'inativada(s)' : 'reativada(s)'} com sucesso!`,
        error: (err) => (err instanceof Error && err.message) || 'Falha ao mudar a situação das unidades.'
      })
      .then(() => {
        setReason('')
        setSelection(emptySelection)
        void getCategories()
      })
  }

  const header = childHeader(commonHeaders.condominiums.condominiums, {
    title: 'Categorias Condomínio',
    goBack: listPath,
    crumb: condoName || undefined
  })

  const renderUnits = () =>
    !tree.total ? (
      <EmptyState message="Este condomínio ainda não tem unidades cadastradas." />
    ) : (
      <>
        <div className="flex flex-col gap-3">
          <SectionTitle title="Árvore de unidades" icon={<IconBinaryTree size={20} />} />
          <UnitTreeCanvas
            tree={tree}
            colorOf={colorOf}
            inactive={inactiveLeaves}
            readOnly={readOnly}
            selection={selection.ids}
            onSelect={(nodeId: string, mode: SelectMode) => setSelection((current) => select(current, nodeId, mode, tree))}
            onClearSelection={() => setSelection(emptySelection)}
            onDragOver={setDropTarget}
            onDrop={handleAssign}
          />
          {tree.total > 0 && uncategorizedCount(tree, drafts) > 0 && (
            <InfoBanner variant="warning">{uncategorizedCount(tree, drafts)} unidade(s) sem categoria.</InfoBanner>
          )}
          {selection.ids.length > 0 && (
            <div className="grid grid-cols-12 items-end gap-3">
              <div className="col-span-12 md:col-span-3">
                <Select
                  label={`${leavesOf(selection.ids, tree).length} unidade(s) selecionada(s)`}
                  placeholder="Mover para a categoria…"
                  value=""
                  disabled={readOnly}
                  options={activeCategories.map((category) => ({
                    value: category.id,
                    label: `C${category.code} · ${category.name}`
                  }))}
                  onChange={(id) => id && handleAssign(id, selection.ids)}
                />
              </div>
              {!readOnly && (
                <div className="col-span-12 md:col-span-4">
                  <Input
                    name="unitsReason"
                    label="Motivo para inativar ou reativar"
                    placeholder="Ex.: em obras"
                    value={reason}
                    disabled={dirty}
                    onChange={(event) => setReason(event.target.value)}
                  />
                </div>
              )}
              <div className="col-span-12 md:col-span-5 flex flex-wrap justify-end gap-2">
                {!readOnly && (
                  <>
                    <Button
                      label="Inativar unidades"
                      variant="outline"
                      disabled={dirty || changingUnits}
                      onClick={() => handleUnitsState('inactive')}
                    />
                    <Button
                      label="Reativar unidades"
                      variant="outline"
                      disabled={dirty || changingUnits}
                      onClick={() => handleUnitsState('active')}
                    />
                  </>
                )}
                <Button label="Limpar seleção" variant="outline" onClick={() => setSelection(emptySelection)} />
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <SectionTitle
            title="Categorias"
            icon={<IconCategory size={20} />}
            action={
              <div className="flex items-center gap-3">
                <Checkbox label="Mostrar inativas" checked={showInactive} onCheck={() => setShowInactive((v) => !v)} />
                {!readOnly && !dirty && (
                  <AddItemButton label="+ Categoria" onClick={() => goTo(`${categoriesPath(condominiumId)}/category/new`)} />
                )}
              </div>
            }
          />
          <CardList<IDeliveryCategory>
            data={visibleCategories}
            paginated={false}
            emptyMessage="Nenhuma categoria. Crie a primeira e arraste as unidades do grafo até ela."
            renderCard={(category) => (
              <CategoryCard
                category={category}
                draft={drafts[category.id] ?? { state: category.state, kindValueIds: [], serialNumbers: [] }}
                tree={tree}
                policy={category.policyId ? policyById.get(category.policyId) : undefined}
                isTarget={dropTarget === category.id}
                readOnly={readOnly}
                editLocked={dirty}
                notice={notice[category.id]}
                problems={problems[category.id] ?? []}
                inactiveUnits={inactiveUnits[category.id] ?? 0}
                onEdit={() => goTo(`${categoriesPath(condominiumId)}/category/${category.id}`)}
                onToggleState={() =>
                  setDrafts((current) =>
                    setCategoryState(current, category.id, current[category.id].state === 'active' ? 'inactive' : 'active')
                  )
                }
                onRemoveNodes={(nodeIds) => setDrafts((current) => removeNodes(current, category.id, nodeIds))}
              />
            )}
          />
        </div>
      </>
    )

  const renderScope = () => (
    <>
      <div className="flex flex-col gap-3">
        <SectionTitle title="Categorias ativas" icon={<IconCategory size={20} />} />
        {activeCategories.length ? (
          <ScopeCategories categories={activeCategories} uncovered={status.uncovered} readOnly={readOnly} />
        ) : (
          <EmptyState message="Crie categorias na aba Unidades para alocá-las nos modulockers." />
        )}
        {status.uncovered.length > 0 && (
          <InfoBanner variant="warning">
            Sem cobertura (nenhum modulocker em operação atende):{' '}
            {status.uncovered.map((id) => `C${codeById.get(id)}`).join(', ')}
          </InfoBanner>
        )}
      </div>
      <div className="flex flex-col gap-3">
        <SectionTitle title="Modulockers" icon={<IconCube size={20} />} />
        <CardList<ScopeLocker>
          data={lockers}
          paginated={false}
          emptyMessage="Este condomínio ainda não tem modulocker."
          renderCard={(locker) => {
            const assigned = activeCategories.filter((category) =>
              drafts[category.id].serialNumbers.includes(locker.serialNumber)
            )
            const pending = [
              status.withoutPoint.includes(locker.serialNumber) && 'sem ponto de instalação',
              status.withoutCategory.includes(locker.serialNumber) && 'sem categoria'
            ]
              .filter(Boolean)
              .join(' e ')
            return (
              <ScopeLockerCard
                locker={locker}
                assigned={assigned}
                available={activeCategories.filter((category) => !assigned.includes(category))}
                installationPoint={installations[locker.serialNumber] ?? ''}
                operational={status.operational.has(locker.serialNumber)}
                pendingLabel={locker.state !== 'active' ? 'Inativo' : pending ? `Pendente: ${pending}` : 'Pendente'}
                readOnly={readOnly}
                onToggle={(categoryId) => setDrafts((current) => toggleScope(current, categoryId, locker.serialNumber))}
                onInstallationChange={(point) => setInstallations((current) => ({ ...current, [locker.serialNumber]: point }))}
              />
            )
          }}
        />
      </div>
    </>
  )

  const renderPolicies = () => (
    <div className="flex flex-col gap-3">
      <SectionTitle
        title="Políticas do condomínio"
        icon={<IconListCheck size={20} />}
        action={
          !readOnly && !dirty ? (
            <Button
              label="Nova política"
              variant="outline"
              icon={<IconPlus size={16} />}
              onClick={() => goTo(`${categoriesPath(condominiumId)}/policy/new`)}
            />
          ) : undefined
        }
      />
      {policies.length ? (
        <DataTable<RuleRow>
          columns={policiesColumns(theme, {
            policies,
            usedBy: (policyId) =>
              categories
                .filter((category) => category.state === 'active' && category.policyId === policyId)
                .map((category) => `C${category.code}`)
                .join(', '),
            rules,
            readOnly,
            editLocked: dirty,
            onChangeRules: (policyId, next) => setRules((current) => ({ ...current, [policyId]: next })),
            onEditPolicy: (policyId) => goTo(`${categoriesPath(condominiumId)}/policy/${policyId}`)
          })}
          data={RULE_ROWS}
          getRowKey={(row) => row.key}
          minWidth={260 + policies.length * 220}
        />
      ) : (
        <EmptyState message="Este condomínio ainda não tem política. Crie a primeira para atribuí-la às categorias." />
      )}
    </div>
  )

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div className="flex flex-col gap-6">
          <PageTabs<CategoriesTab>
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'policies', label: 'Políticas', icon: <IconListCheck size={15} />, count: policies.length },
              { value: 'units', label: 'Categorias', icon: <IconCategory size={15} />, count: activeCategories.length },
              { value: 'scope', label: 'Modulockers', icon: <IconLayoutGridRemove size={15} />, count: modulockers.length }
            ]}
          />

          <div className="grid grid-cols-12 items-end gap-3">
            <div className="col-span-12 md:col-span-4">
              <DatePicker
                label="Ver como estava em"
                value={at}
                maxDate={new Date()}
                disabled={dirty}
                onChange={setAt}
              />
            </div>
            <div className="col-span-12 md:col-span-8 flex flex-wrap justify-end gap-2">
              {readOnly ? (
                <Button label="Voltar ao atual" variant="outline" onClick={() => setAt('')} />
              ) : (
                <>
                  <Button label="Descartar" variant="outline" disabled={!dirty || savingCategories} onClick={handleDiscard} />
                  <Button label="Salvar" disabled={!dirty || savingCategories} onClick={() => void handleSave()} />
                </>
              )}
            </div>
          </div>
          {readOnly && <InfoBanner variant="info">Estrutura como estava no fim do dia escolhido, só para consulta.</InfoBanner>}

          {loadingCategories ? (
            <SkeletonCard mode="section" lineCount={6} />
          ) : tab === 'policies' ? (
            renderPolicies()
          ) : tab === 'units' ? (
            renderUnits()
          ) : (
            renderScope()
          )}
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export default DeliveryCategories
