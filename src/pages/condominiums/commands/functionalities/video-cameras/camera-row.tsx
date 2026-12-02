import type { FC } from 'react'
import { useTheme } from '@/theme'
import type { IVideoCamera } from '../../types'

/** Uma câmera em edição. `present` marca as que já existem no aparelho. */
export interface CameraDraft {
  position: number
  name: string
  host: string
  port: number
  path: string
  username: string
  /** Em branco mantém a senha gravada — a leitura nunca a devolve. */
  password: string
  enabled: boolean
  hasPassword: boolean
  present: boolean
}

interface CameraRowProps {
  draft: CameraDraft
  diagnostics?: IVideoCamera
  disabled: boolean
  testing: boolean
  onChange: (patch: Partial<CameraDraft>) => void
  onRemove: () => void
  onTest: () => void
}

const inputClass =
  'w-full rounded-md border px-2 py-1 text-sm outline-none disabled:opacity-40'

/**
 * Linha de uma câmera: campos de cadastro e, quando o aparelho já a conhece, o
 * estado de execução do canal.
 */
const CameraRow: FC<CameraRowProps> = ({
  draft,
  diagnostics,
  disabled,
  testing,
  onChange,
  onRemove,
  onTest
}) => {
  const { theme } = useTheme()

  const resolution =
    diagnostics?.width && diagnostics?.height
      ? `${diagnostics.width}x${diagnostics.height}`
      : '—'

  return (
    <div className="rounded-lg border p-3">
      <div className="mb-2 flex items-center justify-between">
        <div className="text-sm font-semibold">Câmera {draft.position}</div>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1 text-xs">
            <input
              type="checkbox"
              checked={draft.enabled}
              disabled={disabled}
              onChange={(e) => onChange({ enabled: e.target.checked })}
            />
            Habilitada
          </label>
          <button
            type="button"
            onClick={onTest}
            disabled={disabled || testing || !draft.present}
            className="cursor-pointer rounded-md border px-2 py-0.5 text-xs disabled:opacity-40"
            title={
              draft.present
                ? 'Faz o aperto de mão RTSP e diz a causa exata da recusa'
                : 'Salve a câmera antes de testar'
            }
          >
            {testing ? 'Testando…' : 'Testar'}
          </button>
          <button
            type="button"
            onClick={onRemove}
            disabled={disabled}
            className="cursor-pointer rounded-md border px-2 py-0.5 text-xs disabled:opacity-40"
            title="Remover do aparelho ao salvar"
          >
            Remover
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Nome">
          <input
            className={inputClass}
            value={draft.name}
            disabled={disabled}
            placeholder="Portaria"
            onChange={(e) => onChange({ name: e.target.value })}
          />
        </Field>

        <Field label="Endereço">
          <input
            className={inputClass}
            value={draft.host}
            disabled={disabled}
            placeholder="192.168.0.50"
            onChange={(e) => onChange({ host: e.target.value })}
          />
        </Field>

        <Field label="Porta">
          <input
            className={inputClass}
            type="number"
            value={draft.port}
            disabled={disabled}
            onChange={(e) => onChange({ port: Number(e.target.value) })}
          />
        </Field>

        <Field label="Caminho">
          <input
            className={inputClass}
            value={draft.path}
            disabled={disabled}
            placeholder="/stream1"
            onChange={(e) => onChange({ path: e.target.value })}
          />
        </Field>

        <Field label="Usuário">
          <input
            className={inputClass}
            value={draft.username}
            disabled={disabled}
            onChange={(e) => onChange({ username: e.target.value })}
          />
        </Field>

        <Field
          label={
            draft.hasPassword ? 'Senha (há uma gravada)' : 'Senha'
          }
        >
          <input
            className={inputClass}
            type="password"
            value={draft.password}
            disabled={disabled}
            placeholder={
              draft.hasPassword ? 'deixe em branco para manter' : ''
            }
            onChange={(e) => onChange({ password: e.target.value })}
          />
        </Field>
      </div>

      {diagnostics && (
        <div
          className="mt-2 text-xs"
          style={{ color: theme.text.secondary }}
        >
          {`estado: ${diagnostics.state ?? '—'} · ${resolution} · pacotes: ${
            diagnostics.packets ?? 0
          } · perdidas: ${diagnostics.droppedUnits ?? 0}`}
          {diagnostics.failure && (
            <span style={{ color: theme.text.primary }}>
              {` · falha: ${diagnostics.failure}`}
            </span>
          )}
          {diagnostics.lastStatus && (
            <div>{`último teste: ${diagnostics.lastStatus}`}</div>
          )}
        </div>
      )}
    </div>
  )
}

const Field: FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children
}) => {
  const { theme } = useTheme()

  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs" style={{ color: theme.text.secondary }}>
        {label}
      </span>
      {children}
    </label>
  )
}

export { CameraRow }
