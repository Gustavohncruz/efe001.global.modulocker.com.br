import type { FC } from 'react'
import { useTheme } from '@/theme'

/** Parâmetros da janela que a tela edita. */
export interface WindowDraft {
  preRollSeconds: number
  postRollSeconds: number
  maxSeconds: number
  dirMaxMb: number
}

interface WindowParamsProps {
  draft: WindowDraft
  disabled: boolean
  onChange: (patch: Partial<WindowDraft>) => void
}

const FIELDS: { key: keyof WindowDraft; label: string; hint: string }[] = [
  {
    key: 'preRollSeconds',
    label: 'Antes (s)',
    hint: 'Quanto entra no arquivo antes do toque no botão'
  },
  {
    key: 'postRollSeconds',
    label: 'Depois (s)',
    hint: 'Quanto continua gravando depois de a porta fechar'
  },
  {
    key: 'maxSeconds',
    label: 'Máximo (s)',
    hint: 'Corte duro: operação abandonada não grava sem fim'
  },
  {
    key: 'dirMaxMb',
    label: 'Disco (MB)',
    hint: 'Teto do diretório; sessões antigas são descartadas inteiras'
  }
]

/**
 * Parâmetros da janela de gravação.
 *
 * Vivem em LocalSettings, e não no cadastro das câmeras — por isso o Salvar da
 * tela faz duas chamadas e relata as duas separadamente.
 */
const WindowParams: FC<WindowParamsProps> = ({
  draft,
  disabled,
  onChange
}) => {
  const { theme } = useTheme()

  return (
    <div className="rounded-lg border p-3">
      <div className="mb-2 text-sm font-semibold">Janela de gravação</div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {FIELDS.map((field) => (
          <label key={field.key} className="flex flex-col gap-1">
            <span className="text-xs" style={{ color: theme.text.secondary }}>
              {field.label}
            </span>
            <input
              className="w-full rounded-md border px-2 py-1 text-sm outline-none disabled:opacity-40"
              type="number"
              value={draft[field.key]}
              disabled={disabled}
              onChange={(e) =>
                onChange({ [field.key]: Number(e.target.value) } as Partial<WindowDraft>)
              }
            />
            <span className="text-[11px]" style={{ color: theme.text.secondary }}>
              {field.hint}
            </span>
          </label>
        ))}
      </div>
    </div>
  )
}

export { WindowParams }
