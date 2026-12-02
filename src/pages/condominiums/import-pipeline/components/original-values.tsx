import type { IEditableField } from '../editor-fields'
import type { Theme } from '@/theme'

interface OriginalValuesProps {
  data: Record<string, unknown>
  /** Os campos que o operador está preenchendo — o recorte é sobre eles */
  fields: IEditableField[]
  theme: Theme
}

/**
 * O de-para do legado, como ele veio: o operador digita olhando para um campo
 * vazio, e o que responde "vazio por quê" é a linha de origem — `NR_SERIE` em
 * branco, `DS_EMAIL` truncado. Sem ela, corrigir é adivinhar.
 */
export const OriginalValues = ({ data, fields, theme }: OriginalValuesProps) => (
  <div className="mt-1.5 flex flex-col gap-1">
    <span
      className="text-[10px] font-semibold uppercase tracking-wide"
      style={{ color: theme.text.opacity }}
    >
      No legado
    </span>

    {fields.map((field) => {
      const exists = field.key in data
      const value = exists ? data[field.key] : undefined

      return (
        <div key={field.key} className="flex flex-wrap gap-2">
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            {`${field.label}:`}
          </span>
          <span
            className="break-all text-xs font-semibold"
            style={{
              color: exists ? theme.text.primary : theme.text.opacity
            }}
          >
            {!exists
              ? 'não existe essa entrada no dado original'
              : value === null || value === '' || value === undefined
                ? '(vazio)'
                : String(value)}
          </span>
        </div>
      )
    })}
  </div>
)
