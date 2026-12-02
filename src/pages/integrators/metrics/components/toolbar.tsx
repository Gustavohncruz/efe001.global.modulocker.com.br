import type { FC } from 'react'
import { IconX } from '@tabler/icons-react'
import { Segmented, type SegOption } from '@/components/common'
import { useListingFilters } from '@/contexts/filters-context'
import { useTheme } from '@/theme'
import type { ProblemType } from '@/pages/integrators/types'
import { PROBLEM_LABELS, TIPOS_NOTIFICACAO, WINDOWS } from '../helpers'
import { SearchField } from './search-field'

/**
 * Sentinela do "sem filtro". O controle segmentado precisa de um valor próprio
 * para a opção neutra — que nunca chega aos filtros ativos.
 */
const TODOS = 'todos'

const JANELA_ITEMS = WINDOWS.map((janela) => ({
  value: janela,
  label: janela.toUpperCase()
})) as SegOption<string>[]

const TIPO_ITEMS = [
  { value: TODOS, label: 'Todos' },
  ...TIPOS_NOTIFICACAO.map((tipo) => ({
    value: tipo,
    label: PROBLEM_LABELS[tipo].label
  }))
] as SegOption<string>[]

const ORIGEM_ITEMS = [
  { value: TODOS, label: 'Todas' },
  { value: 'outbound', label: 'Enviadas (callback)' },
  { value: 'inbound', label: 'Recebidas (API)' }
] as SegOption<string>[]

const SITUACAO_ITEMS = [
  { value: TODOS, label: 'Todas' },
  { value: 'true', label: 'Ativos' },
  { value: 'false', label: 'Inativos' }
] as SegOption<string>[]

/** Abas em que a busca textual faz parte do recorte. */
const ABAS_COM_BUSCA = ['rastro', 'condos']

interface IntegratorsToolbarProps {
  /** Aba corrente — define quais filtros aparecem ao lado da janela. */
  aba: string
  /** Resumo dos KPIs da janela, exibido à direita. */
  resumo?: string
  /** Texto de apoio do campo de busca da aba corrente. */
  placeholderBusca?: string
}

/**
 * Barra de filtros da tela.
 *
 * A janela vale para todas as abas; os demais controles são da aba corrente.
 * Tudo mora nos filtros ativos — e, por consequência, na URL —, então o link
 * continua valendo depois de um refresh ou colado para outra pessoa.
 */
const IntegratorsToolbar: FC<IntegratorsToolbarProps> = ({
  aba,
  resumo,
  placeholderBusca
}) => {
  const { theme } = useTheme()
  const { activeFilters, setActiveFilters } = useListingFilters()

  const janela = (activeFilters.janela as string) || '24h'
  const tipo = (activeFilters.tipo as string) ?? ''
  const origem = (activeFilters.origem as string) ?? ''
  const ativos = (activeFilters.ativos as string) ?? ''

  const temBusca = ABAS_COM_BUSCA.includes(aba)

  // Trocar de recorte volta para a primeira página: o offset anterior pode nem
  // existir no novo resultado.
  const aplicar = (chave: string, valor: string) =>
    setActiveFilters((anterior: Record<string, unknown>) => {
      const proximo: Record<string, unknown> = { ...anterior, offset: 0 }

      if (valor && valor !== TODOS) proximo[chave] = valor
      else delete proximo[chave]

      return proximo
    })

  // Recortes ativos da aba, para poderem ser removidos um a um sem caçar o
  // controle que os ligou — a janela fica de fora: ela nunca é "sem filtro".
  const chips: { label: string; onRemove: () => void }[] = []

  if (tipo) {
    chips.push({
      label: PROBLEM_LABELS[tipo as ProblemType]?.label ?? tipo,
      onRemove: () => aplicar('tipo', '')
    })
  }

  if (origem) {
    chips.push({
      label: origem === 'inbound' ? 'Recebidas (API)' : 'Enviadas (callback)',
      onRemove: () => aplicar('origem', '')
    })
  }

  if (ativos) {
    chips.push({
      label: ativos === 'true' ? 'Ativos' : 'Inativos',
      onRemove: () => aplicar('ativos', '')
    })
  }

  if (temBusca && activeFilters.search) {
    chips.push({
      label: `Busca: ${activeFilters.search}`,
      onRemove: () => aplicar('search', '')
    })
  }

  return (
    <div
      className="flex flex-col gap-3 rounded-xl border p-3"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      <div className="flex flex-row flex-wrap items-center gap-3">
        <Segmented
          value={janela}
          options={JANELA_ITEMS}
          onChange={(valor) => aplicar('janela', valor)}
        />

        {temBusca && <SearchField key={aba} placeholder={placeholderBusca} />}

        {aba === 'problemas' && (
          <Segmented
            value={tipo || TODOS}
            options={TIPO_ITEMS}
            onChange={(valor) => aplicar('tipo', valor)}
          />
        )}

        {aba === 'falhas' && (
          <Segmented
            value={origem || TODOS}
            options={ORIGEM_ITEMS}
            onChange={(valor) => aplicar('origem', valor)}
          />
        )}

        {aba === 'condos' && (
          <Segmented
            value={ativos || TODOS}
            options={SITUACAO_ITEMS}
            onChange={(valor) => aplicar('ativos', valor)}
          />
        )}

        <div className="flex-1" style={{ minWidth: 8 }} />

        {!!resumo && (
          <span
            className="text-xs font-medium"
            style={{ color: theme.text.opacity }}
          >
            {resumo}
          </span>
        )}
      </div>

      {chips.length > 0 && (
        <div
          className="flex flex-row flex-wrap items-center gap-2 pt-3"
          style={{ borderTop: `1px solid ${theme.border.secondary}` }}
        >
          {chips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.onRemove}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium"
              style={{
                backgroundColor: theme.background.primary,
                borderColor: theme.border.secondary,
                color: theme.text.primary
              }}
            >
              {chip.label}
              <IconX size={12} color={theme.text.opacity} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export { IntegratorsToolbar }
