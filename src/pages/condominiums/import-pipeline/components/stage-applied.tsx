import { useMemo, useState, type FC } from 'react'
import { useNavigate } from 'react-router-dom'
import { DataTable, InfoBanner, StatusBadge } from '@/components/common'
import type { DataTableColumn } from '@/components/common'
import { Button, Input } from '@/components/form'
import { useGetPipelineAppliedService } from '@/services/condominiums'
import { useTheme } from '@/theme'
import type {
  ILegacyImportPipeline,
  IResultRow,
  LegacyImportSection
} from '../../types'
import { SECTION_LABEL, deliveryProgressOf } from '../helpers'
import { describeRecord } from '../record-label'
import { OffsetPager } from './offset-pager'

const PAGE_SIZE = 50

interface StageAppliedProps {
  pipelineId: string
  kindLabels: Map<string, string>
  /** Só para a contagem de encomendas — ela já vem na pipeline, sem chamada nova */
  pipeline?: ILegacyImportPipeline
  /** As seções da etapa — o filtro vai com todas elas de uma vez */
  sections?: LegacyImportSection[]
  /** O mesmo intervalo do cabeçalho, para a lista andar junto com o contador */
  refreshInterval?: number
}

/**
 * O que uma etapa gravou no destino.
 *
 * Configurações e encomendas são gravadas **em bloco** — uma chamada para o
 * condomínio inteiro —, e por isso não recebem identificador próprio.
 * `Aplicado` com identificador vazio é estado legítimo, e a tela diz isso em
 * vez de deixar o operador achar que perdeu alguma coisa.
 */
const StageApplied: FC<StageAppliedProps> = ({
  pipelineId,
  kindLabels,
  pipeline,
  sections,
  refreshInterval = 0
}) => {
  const navigate = useNavigate()
  const { theme } = useTheme()
  const [offset, setOffset] = useState(0)
  const [search, setSearch] = useState('')

  const { data: page, isLoading } = useGetPipelineAppliedService(
    pipelineId,
    {
      offset,
      limit: PAGE_SIZE,
      section: sections?.join(',') || undefined,
      search: search.trim() || undefined
    },
    { refreshInterval }
  )

  const deliveries = deliveryProgressOf(pipeline)

  const rows = page?.data ?? []
  const total = page?.count ?? 0

  const columns: DataTableColumn<IResultRow>[] = useMemo(
    () => [
      {
        id: 'record',
        header: 'Registro',
        width: 320,
        cell: (row) => (
          <div className="min-w-0">
            <div
              className="text-sm font-semibold"
              style={{ color: theme.text.primary }}
            >
              {describeRecord(row, kindLabels).title}
            </div>
            <div className="text-xs" style={{ color: theme.text.opacity }}>
              {SECTION_LABEL[row.section] ?? row.section}
            </div>
          </div>
        )
      },
      {
        id: 'applied',
        header: 'Valor aplicado',
        width: 280,
        cellClassName: 'font-mono break-all',
        cell: (row) => row.appliedRef ?? '-'
      },
      {
        id: 'state',
        header: 'Situação',
        align: 'right',
        width: 140,
        cell: () => (
          <StatusBadge dot tone="success">
            Aplicado
          </StatusBadge>
        )
      }
    ],
    [theme, kindLabels]
  )

  return (
    <div className="flex flex-col gap-3">
      <div className="max-w-[380px]">
        <Input
          name="applied-search"
          placeholder="Pesquisar registro..."
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setOffset(0)
          }}
        />
      </div>

      <span className="text-sm" style={{ color: theme.text.opacity }}>
        {total
          ? `${total} registro(s) no destino, com o identificador de lá para conferência.`
          : 'O que já entrou no destino aparece aqui.'}
      </span>

      {!isLoading && total === 0 && (
        <InfoBanner>
          {search
            ? `Nenhum registro para "${search}".`
            : 'Nada gravado ainda nesta etapa.'}
        </InfoBanner>
      )}

      {total > 0 && (
        <>
          <DataTable<IResultRow>
            columns={columns}
            data={rows}
            loading={isLoading}
            getRowKey={(row) => row.id}
            minWidth={820}
            paginated={false}
          />

          <OffsetPager
            offset={offset}
            pageCount={rows.length}
            total={total}
            pageSize={PAGE_SIZE}
            onChange={setOffset}
          />

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              Configurações e encomendas entram em bloco e não recebem
              identificador próprio — o traço aqui é o comportamento certo, não
              dado faltando.
            </span>

            {!!deliveries && (
              <Button
                label={`Ver as ${deliveries.processed.toLocaleString('pt-BR')} encomendas`}
                size="sm"
                variant="outline"
                onClick={() => navigate('/condominiums/transactions')}
              />
            )}
          </div>
        </>
      )}
    </div>
  )
}

export { StageApplied }
