import { useMemo, useState, type FC } from 'react'
import { IconTrash } from '@tabler/icons-react'
import { DataTable, InfoBanner, SelectionToolbar } from '@/components/common'
import { Button, Input } from '@/components/form'
import { useTheme } from '@/theme'
import type { IPipelineIssue } from '../../types'
import { editorFor } from '../editor-fields'
import { OffsetPager } from './offset-pager'
import { pendingColumns } from './pending-columns'

interface PendingGridProps {
  issues: IPipelineIssue[]
  /** `id do tipo → nome`, para o campo se chamar "Torre" e não pelo UUID */
  kindLabels: Map<string, string>
  /**
   * Em `Applying` o backend recusa editar e decidir — a gravação está correndo,
   * e oferecer os botões nessa fase entrega um 409 na cara do operador.
   */
  editable?: boolean
  loading?: boolean
  onSave: (itemId: string, targetData: Record<string, unknown>) => Promise<void>
  /** Abre o modal de descarte — a confirmação é de quem recebe */
  onDiscard: (itemIds: string[], description: string) => void
  /** Devolve à importação um registro que foi descartado */
  onRestore?: (itemId: string) => void
  /** Quantos registros a etapa tem ao todo — o denominador da paginação */
  total?: number
  offset?: number
  pageSize?: number
  onPage?: (offset: number) => void
}

/**
 * Os registros que ainda pedem decisão, um por linha, com as duas únicas saídas
 * que existem: preencher à mão ou deixar de fora. O formulário mora **na
 * própria linha** porque a pergunta diante dos dez moradores sem endereço é
 * "qual falta o quê" — e ela se responde varrendo a listagem, não abrindo dez
 * telas.
 */
const PendingGrid: FC<PendingGridProps> = ({
  issues,
  kindLabels,
  editable = true,
  loading,
  onSave,
  onDiscard,
  onRestore,
  total,
  offset = 0,
  pageSize = 50,
  onPage
}) => {
  const { theme } = useTheme()
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [drafts, setDrafts] = useState<Record<string, Record<string, string>>>(
    {}
  )
  const [bulkValue, setBulkValue] = useState('')
  const [savingAll, setSavingAll] = useState(false)

  const rows = useMemo(() => issues.filter((issue) => !!issue.itemId), [issues])

  const editors = useMemo(
    () =>
      new Map(
        rows.map((issue) => [
          issue.id,
          editorFor(
            issue.section,
            issue.targetData ?? {},
            kindLabels,
            issue.field
          )
        ])
      ),
    [rows, kindLabels]
  )

  const marked = rows.filter((issue) => selected.has(issue.id))
  const dirty = rows.filter((issue) => !!drafts[issue.id])

  const toggle = (id: string) => {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelected(next)
  }

  const toggleAll = () =>
    setSelected(
      selected.size === rows.length
        ? new Set()
        : new Set(rows.map((row) => row.id))
    )

  /**
   * O campo que a ação em lote preenche — só existe quando toda linha marcada
   * tem **o mesmo** campo único: com duas formas diferentes na seleção, aplicar
   * o mesmo texto aos dois escreveria no lugar errado em um deles.
   */
  const bulkField = useMemo(() => {
    if (!marked.length) return null

    const first = editors.get(marked[0].id)
    if (!first || first.fields.length !== 1) return null

    const key = first.fields[0].key
    const label = first.fields[0].label

    const allSame = marked.every((issue) => {
      const editor = editors.get(issue.id)

      return editor?.fields.length === 1 && editor.fields[0].key === key
    })

    return allSame ? { key, label } : null
  }, [marked, editors])

  const applyToSelected = () => {
    if (!bulkField || !bulkValue.trim()) return

    const next = { ...drafts }
    for (const issue of marked) {
      next[issue.id] = {
        ...(next[issue.id] ?? {}),
        [bulkField.key]: bulkValue.trim()
      }
    }
    setDrafts(next)
    setBulkValue('')
  }

  /**
   * Grava em série, e não em paralelo: o backend revalida item a item e uma
   * enxurrada de gravações simultâneas embaralharia a ordem das pendências que
   * fecham. Falha numa linha não descarta as outras.
   *
   * Sem avançar a página: cada gravação fecha pendências e **encolhe** a lista,
   * então pular para o offset seguinte deixaria para trás tantas linhas quantas
   * foram resolvidas.
   */
  const saveAll = async () => {
    setSavingAll(true)
    const remaining = { ...drafts }

    try {
      for (const issue of dirty) {
        const editor = editors.get(issue.id)
        if (!editor) continue

        const typed = {
          ...Object.fromEntries(
            editor.fields.map((field) => [field.key, field.value])
          ),
          ...drafts[issue.id]
        }

        await onSave(issue.itemId as string, editor.build(typed))
        delete remaining[issue.id]
      }
    } finally {
      setDrafts(remaining)
      setSavingAll(false)
      setSelected(new Set())

      if (onPage && offset > 0 && total && offset >= total) {
        onPage(Math.max(0, offset - pageSize))
      }
    }
  }

  const columns = useMemo(
    () =>
      pendingColumns({
        theme,
        editable,
        selected,
        drafts,
        editorsOf: (issue) => editors.get(issue.id) ?? { fields: [] },
        kindLabels,
        onToggle: toggle,
        onDraft: (issueId, key, value) =>
          setDrafts({
            ...drafts,
            [issueId]: { ...(drafts[issueId] ?? {}), [key]: value }
          }),
        onDiscard,
        onRestore
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme, editable, selected, drafts, editors, kindLabels]
  )

  return (
    <div className="flex flex-col gap-3">
      {!editable && (
        <InfoBanner variant="warning">
          A gravação está correndo — editar e descartar voltam quando ela parar.
        </InfoBanner>
      )}

      {editable && !!rows.length && (
        <div className="flex flex-wrap items-center gap-3">
          <SelectionToolbar
            total={rows.length}
            selectedCount={selected.size}
            onToggleAll={toggleAll}
            actions={[
              {
                key: 'discard',
                icon: <IconTrash size={18} />,
                label: 'Descartar',
                color: 'error',
                onClick: () =>
                  onDiscard(
                    marked.map((issue) => issue.itemId as string),
                    `${marked.length} registro(s) selecionado(s)`
                  )
              }
            ]}
          />

          <span className="text-sm" style={{ color: theme.text.opacity }}>
            {rows.length} registro(s) nesta página
          </span>

          {!!bulkField && !!selected.size && (
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <div className="min-w-[150px]">
                <Input
                  name="bulk-value"
                  label={bulkField.label}
                  value={bulkValue}
                  onChange={(event) => setBulkValue(event.target.value)}
                />
              </div>
              <Button
                label={`Aplicar (${selected.size})`}
                size="sm"
                variant="outline"
                disabled={!bulkValue.trim()}
                onClick={applyToSelected}
              />
            </div>
          )}
        </div>
      )}

      <DataTable<IPipelineIssue>
        columns={columns}
        data={rows}
        loading={loading}
        getRowKey={(issue) => issue.id}
        minWidth={880}
        paginated={false}
      />

      <div
        className="flex flex-wrap items-center gap-3 rounded-lg border p-3"
        style={{ borderColor: theme.border.secondary }}
      >
        <span
          className="text-sm font-semibold"
          style={{ color: theme.text.primary }}
        >
          {total && total > rows.length
            ? `${total} registro(s) aguardando decisão`
            : `${rows.length} registro(s) aguardando decisão`}
        </span>

        {!!dirty.length && (
          <Button
            label={
              savingAll
                ? 'Salvando...'
                : `Confirmar ${dirty.length} resolvido(s)`
            }
            size="sm"
            disabled={savingAll}
            onClick={saveAll}
          />
        )}
      </div>

      {!!onPage && (
        <OffsetPager
          offset={offset}
          pageCount={rows.length}
          total={total ?? rows.length}
          pageSize={pageSize}
          onChange={onPage}
        />
      )}

      {!rows.length && !loading && (
        <InfoBanner>
          Nada pendente aqui — o que falta resolver está nas outras causas.
        </InfoBanner>
      )}
    </div>
  )
}

export { PendingGrid }
