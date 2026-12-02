import { useState, type FC } from 'react'
import { Button, Input } from '@/components/form'
import { useTheme } from '@/theme'
import type { LegacyImportSection } from '../../types'
import { editorFor } from '../editor-fields'

interface RecordEditorProps {
  itemId: string
  section: LegacyImportSection | null
  targetData?: Record<string, unknown> | null
  /** `id do tipo → nome`, para o campo se chamar "Torre" e não pelo UUID */
  kindLabels: Map<string, string>
  /** Campo específico da pendência, quando ela aponta um */
  field?: string | null
  /** `errorMessage` do item, quando ele falhou na gravação */
  errorMessage?: string | null
  onSave: (itemId: string, targetData: Record<string, unknown>) => Promise<void>
}

/**
 * Preenche o que falta num registro, sem sair da lista. Serve tanto à pendência
 * da curadoria quanto ao registro que o destino recusou: nos dois casos o gesto
 * é digitar o que falta e gravar pelo `PATCH /items/:id`, que revalida e fecha
 * a pendência quando ela deixa de valer.
 */
const RecordEditor: FC<RecordEditorProps> = ({
  itemId,
  section,
  targetData,
  kindLabels,
  field,
  errorMessage,
  onSave
}) => {
  const { theme } = useTheme()
  const { fields, build } = editorFor(
    section,
    targetData ?? {},
    kindLabels,
    field
  )
  const [typed, setTyped] = useState<Record<string, string>>(
    Object.fromEntries(fields.map((entry) => [entry.key, entry.value]))
  )
  const [saving, setSaving] = useState(false)

  /**
   * Sem `errorMessage`, é registro que o legado entregou incompleto e a
   * plataforma não sabe completar — o ajuste é mesmo na origem. Com ele, alguma
   * coisa falhou ao gravar, e a falha pode não ter nada a ver com o dado: uma
   * leitura do legado que estourou o tempo cai aqui igual, e mandar "ajustar no
   * legado" é mandar procurar conserto onde não há defeito.
   */
  if (!fields.length) {
    return (
      <span className="text-sm" style={{ color: theme.text.opacity }}>
        {errorMessage
          ? 'Este registro não tem campo para preencher: a falha foi na gravação, não no que está escrito. Use "Tentar de novo" ou, se ele não puder entrar, "Descartar".'
          : 'Este registro não tem campo editável aqui — o ajuste é na origem, no legado.'}
      </span>
    )
  }

  const dirty = fields.some((entry) => (typed[entry.key] ?? '') !== entry.value)
  const filled = fields.every(
    (entry) => (typed[entry.key] ?? '').trim().length > 0
  )

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        {fields.map((entry) => (
          <div key={entry.key} className="min-w-[160px] flex-1">
            <Input
              name={`${itemId}-${entry.key}`}
              label={entry.label}
              value={typed[entry.key] ?? ''}
              onChange={(event) =>
                setTyped({ ...typed, [entry.key]: event.target.value })
              }
            />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          label={saving ? 'Salvando...' : 'Salvar'}
          size="sm"
          disabled={!dirty || !filled || saving}
          onClick={async () => {
            setSaving(true)
            try {
              await onSave(itemId, build(typed))
            } finally {
              setSaving(false)
            }
          }}
        />
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {filled
            ? 'Depois de salvar, use "Corrigir e reaplicar" para mandar ao destino.'
            : 'Preencha todos os campos para habilitar o botão.'}
        </span>
      </div>
    </div>
  )
}

export { RecordEditor }
