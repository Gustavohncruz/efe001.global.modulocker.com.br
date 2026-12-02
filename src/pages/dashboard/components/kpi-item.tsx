import type { FC, ReactNode } from 'react'
import { IconChevronRight } from '@tabler/icons-react'
import { useTheme, withAlpha } from '@/theme'

export type KpiTone = 'neutro' | 'ok' | 'atencao' | 'critico'

interface KpiItemProps {
  label: string
  value?: ReactNode
  /** Linha de contexto abaixo do valor. */
  note?: string
  /** Substitui o rodapé automático "Ver N dispositivos". */
  hint?: string
  icon?: ReactNode
  /** `critico`/`atencao` só tingem o card quando o valor é diferente de zero. */
  tone?: KpiTone
  loading?: boolean
  onClick?: () => void
  /** Quantidade de afetados — gera o rodapé "Ver N dispositivos". */
  afetados?: number
}

/**
 * Célula de KPI.
 *
 * A severidade aparece como barra esquerda, legível na periferia sem depender
 * do ícone; e o card anuncia o próprio destino no rodapé.
 */
const KpiItem: FC<KpiItemProps> = ({
  label,
  value,
  note,
  hint,
  icon,
  tone = 'neutro',
  loading,
  onClick,
  afetados
}) => {
  const { theme } = useTheme()

  const zerado =
    value === 0 || value === undefined || value === null || value === '-'

  const cor =
    tone === 'critico' && !zerado
      ? theme.text.error
      : tone === 'atencao' && !zerado
        ? theme.text.warning
        : tone === 'ok'
          ? theme.text.success
          : theme.decoration.main

  // Sem problema não há barra colorida: um parque saudável não deve parecer
  // um painel de alarmes.
  const barra = zerado && tone !== 'ok' ? theme.border.secondary : cor

  const clicavel = !!onClick
  const rodape =
    hint ??
    (afetados
      ? `Ver ${afetados} dispositivo${afetados > 1 ? 's' : ''}`
      : undefined)

  // Valor textual longo ("Operacional") não cabe no corpo grande.
  const textoLongo = typeof value === 'string' && value.length > 6

  return (
    <div
      onClick={clicavel ? onClick : undefined}
      className="h-full flex flex-col justify-between text-left rounded-[13px] p-3 pl-2.5 border"
      style={{
        minHeight: 92,
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary,
        borderLeft: `3px solid ${barra}`,
        cursor: clicavel ? 'pointer' : 'default'
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5 min-w-0 flex-1">
          <span
            className="text-[11px] font-medium uppercase tracking-wide leading-tight"
            style={{ color: theme.text.opacity, minHeight: 28 }}
          >
            {label}
          </span>

          {loading ? (
            <div
              className="w-16 h-8 rounded animate-pulse"
              style={{ backgroundColor: theme.border.secondary }}
            />
          ) : (
            <span
              className="font-extrabold leading-tight break-words tabular-nums"
              style={{
                fontSize: textoLongo ? 22 : 34,
                color: zerado ? theme.text.primary : cor
              }}
            >
              {typeof value === 'number'
                ? value.toLocaleString('pt-BR')
                : (value ?? 0)}
            </span>
          )}
        </div>

        {icon && (
          <div
            className="grid place-items-center rounded-xl shrink-0"
            style={{
              width: 42,
              height: 42,
              color: cor,
              backgroundColor: withAlpha(cor, 0.14)
            }}
          >
            {icon}
          </div>
        )}
      </div>

      {(note || rodape) && !loading && (
        <div className="flex items-baseline justify-between gap-2 flex-wrap mt-2">
          {note && (
            <span
              className="text-[11px] leading-tight"
              style={{ color: theme.text.opacity }}
            >
              {note}
            </span>
          )}

          {rodape && (
            <span
              className="inline-flex items-center gap-0.5 text-[11px] font-medium"
              style={{ color: cor }}
            >
              {rodape}
              {clicavel && <IconChevronRight size={14} />}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

export { KpiItem }
