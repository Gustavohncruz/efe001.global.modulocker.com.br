import { useMemo, type FC } from 'react'
import { Accordion } from '@/components/common'
import { useGetEventSearchFilters } from '@/services/condominiums'
import {
  CATEGORY,
  CATEGORY_ORDER,
  getEventMeta
} from '@/pages/condominiums/events/meta/events-meta'
import { useTheme, withAlpha } from '@/theme'

interface EventTagsFilterProps {
  selected: string[]
  onChange: (selected: string[]) => void
}

const EventTagsFilter: FC<EventTagsFilterProps> = ({ selected, onChange }) => {
  const { theme } = useTheme()
  const { data: filtersMeta } = useGetEventSearchFilters()

  const grupos = useMemo(() => {
    const filtro = filtersMeta?.filters?.find(
      (item) => item.attribute === 'event'
    )
    const humanize = filtro?.humanize ?? {}
    const tipos = filtro?.enumValues ?? Object.keys(humanize)

    return CATEGORY_ORDER.map((categoria) => ({
      categoria,
      label: CATEGORY[categoria].label,
      tags: tipos
        .filter((tipo) => getEventMeta(tipo).category === categoria)
        .map((tipo) => ({ value: tipo, label: humanize[tipo] ?? tipo }))
        .sort((a, b) => a.label.localeCompare(b.label))
    })).filter((grupo) => grupo.tags.length > 0)
  }, [filtersMeta])

  const alternar = (tipo: string) =>
    onChange(
      selected.includes(tipo)
        ? selected.filter((item) => item !== tipo)
        : [...selected, tipo]
    )

  return (
    <Accordion
      title={
        <span
          className="text-[13px] font-semibold"
          style={{ color: theme.text.primary }}
        >
          Filtrar por tipo de evento
          {selected.length ? ` (${selected.length} selecionado(s))` : ''}
        </span>
      }
    >
      <div className="flex flex-col gap-3 pt-2">
        {grupos.map((grupo) => (
          <div key={grupo.categoria} className="flex flex-col gap-1.5">
            <span
              className="text-[11px] font-medium tracking-wide uppercase"
              style={{ color: theme.text.opacity }}
            >
              {grupo.label}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {grupo.tags.map((tag) => {
                const ativo = selected.includes(tag.value)
                return (
                  <button
                    key={tag.value}
                    type="button"
                    aria-pressed={ativo}
                    onClick={() => alternar(tag.value)}
                    className="rounded-full border px-2.5 py-1 text-xs font-medium"
                    style={{
                      borderColor: ativo
                        ? theme.decoration.main
                        : theme.border.secondary,
                      backgroundColor: ativo
                        ? withAlpha(theme.decoration.main, 0.14)
                        : 'transparent',
                      color: ativo ? theme.decoration.main : theme.text.primary
                    }}
                  >
                    {tag.label}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
        {selected.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="self-start text-xs font-medium"
            style={{ color: theme.decoration.main }}
          >
            Limpar filtro
          </button>
        )}
      </div>
    </Accordion>
  )
}

export { EventTagsFilter }
