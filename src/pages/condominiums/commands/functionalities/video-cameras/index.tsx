import { useCallback, useEffect, useMemo, useState, type FC } from 'react'
import toast from 'react-hot-toast'
import {
  usePostShellCommand,
  usePostVideoCamerasRead,
  usePostVideoCamerasWrite
} from '@/services/condominiums'
import {
  useGetDeviceSettings,
  usePutDeviceSettings
} from '@/services/condominiums'
import { useTheme } from '@/theme'
import { CommandPanel } from '../../components'
import type {
  ICondoDeviceSetting,
  ICondoDeviceSettingsPayload
} from '@/pages/condominiums/types'
import {
  VIDEO_CAMERAS_MAX,
  type IVideoCamera,
  type IVideoCamerasSettings
} from '../../types'
import { CameraRow, type CameraDraft } from './camera-row'
import { WindowParams, type WindowDraft } from './window-params'

/** Chaves da janela, na ordem em que aparecem na tela. */
const WINDOW_KEYS: Record<keyof WindowDraft, string> = {
  preRollSeconds: 'DELIVERY_VIDEO_PRE_ROLL_S',
  postRollSeconds: 'DELIVERY_VIDEO_POST_ROLL_S',
  maxSeconds: 'DELIVERY_VIDEO_MAX_SECONDS',
  dirMaxMb: 'DELIVERY_VIDEO_DIR_MAX_MB'
}

const emptyDraft = (position: number): CameraDraft => ({
  position,
  name: '',
  host: '',
  port: 554,
  path: '/',
  username: '',
  password: '',
  enabled: true,
  hasPassword: false,
  present: false
})

const toDraft = (camera: IVideoCamera): CameraDraft => ({
  position: camera.position,
  name: camera.name ?? '',
  host: camera.host,
  port: camera.port,
  path: camera.path,
  username: camera.username ?? '',
  password: '',
  enabled: camera.enabled,
  hasPassword: camera.hasPassword,
  present: true
})

const humanBytes = (bytes: number) => {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${Math.round(bytes / (1024 * 1024))} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
}

/**
 * Configuração das câmeras IP que gravam o vídeo da operação.
 *
 * Carrega o cadastro do aparelho (com o estado de execução de cada canal) e o
 * grava de volta. A escrita é **declarativa**: a lista que está na tela passa a
 * ser o cadastro, e câmera removida aqui sai do aparelho.
 *
 * O Salvar faz **duas** chamadas — cadastro e parâmetros da janela — porque
 * elas vivem em lugares diferentes no device (banco e LocalSettings, esta
 * última com regras próprias de trava). Elas falham de forma independente, e a
 * tela diz qual das duas não passou.
 */
const VideoCameras: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const { theme } = useTheme()

  const { mutate: readCameras } = usePostVideoCamerasRead()
  const { mutate: writeCameras } = usePostVideoCamerasWrite()
  const { mutate: runShell } = usePostShellCommand()

  const { data: settingsData, mutate: refetchSettings } =
    useGetDeviceSettings(serialNumber)
  const { mutate: putSettings } = usePutDeviceSettings()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState<number | null>(null)

  const [cameras, setCameras] = useState<IVideoCamera[]>([])
  const [drafts, setDrafts] = useState<CameraDraft[]>([])
  const [windowDraft, setWindowDraft] = useState<WindowDraft | null>(null)
  const [enabled, setEnabled] = useState(false)
  const [storage, setStorage] = useState({ sessions: 0, bytes: 0 })

  const load = useCallback(async () => {
    setLoading(true)

    try {
      const result = await readCameras({ serialNumber })
      const response = result?.response

      if (!response) {
        toast.error('O aparelho não respondeu')
        return
      }

      setEnabled(response.enabled)
      setStorage(response.storage ?? { sessions: 0, bytes: 0 })
      setCameras(response.cameras ?? [])
      setDrafts((response.cameras ?? []).map(toDraft))
      setWindowDraft(pickWindow(response.settings))
    } catch {
      toast.error('Falha ao ler a configuração das câmeras')
    } finally {
      setLoading(false)
    }
  }, [readCameras, serialNumber])

  useEffect(() => {
    if (serialNumber) void load()
  }, [serialNumber, load])

  const settingByKey = useMemo(() => {
    const map = new Map<string, ICondoDeviceSetting>()
    ;(settingsData?.settings ?? []).forEach((setting) =>
      map.set(setting.key, setting)
    )
    return map
  }, [settingsData])

  const diagnosticsOf = useCallback(
    (position: number) => cameras.find((c) => c.position === position),
    [cameras]
  )

  const addCamera = () => {
    const used = drafts.map((d) => d.position)
    const free = Array.from({ length: VIDEO_CAMERAS_MAX }, (_, i) => i + 1).find(
      (p) => !used.includes(p)
    )

    if (!free) {
      toast.error(`Limite de ${VIDEO_CAMERAS_MAX} câmeras`)
      return
    }

    setDrafts((current) => [...current, emptyDraft(free)])
  }

  const removeCamera = (position: number) =>
    setDrafts((current) => current.filter((d) => d.position !== position))

  const updateCamera = (position: number, patch: Partial<CameraDraft>) =>
    setDrafts((current) =>
      current.map((d) => (d.position === position ? { ...d, ...patch } : d))
    )

  /** Testa uma câmera pelo rtsp-probe do shell remoto. */
  const testCamera = async (position: number) => {
    setTesting(position)

    try {
      const result = await runShell({
        serialNumber,
        command: `rtsp-probe ${position}`
      })

      const output = result?.response?.stdout || result?.response?.stderr

      if (result?.response?.exitCode === 0) toast.success(output || 'Câmera OK')
      else toast.error(output || 'A câmera não respondeu')
    } catch {
      toast.error('Falha ao testar a câmera')
    } finally {
      setTesting(null)
    }
  }

  const handleSave = async () => {
    const invalid = drafts.find((d) => !d.host.trim())

    if (invalid) {
      toast.error(`Informe o endereço da câmera ${invalid.position}`)
      return
    }

    setSaving(true)

    let camerasOk = false

    try {
      await writeCameras({
        serialNumber,
        cameras: drafts.map((d) => ({
          position: d.position,
          host: d.host.trim(),
          port: d.port,
          path: d.path.trim() || '/',
          name: d.name.trim(),
          username: d.username.trim(),
          // Em branco mantém a senha gravada: a leitura nunca a devolve.
          ...(d.password ? { password: d.password } : {}),
          enabled: d.enabled
        }))
      })

      camerasOk = true
    } catch {
      toast.error('Falha ao gravar o cadastro das câmeras')
    }

    // Os parâmetros da janela vivem em LocalSettings e vão por outro endpoint.
    // As duas chamadas falham de forma independente — por isso o relato é
    // separado, em vez de um "salvo" que esconderia metade da verdade.
    if (camerasOk && windowDraft) {
      const changed = (Object.keys(WINDOW_KEYS) as (keyof WindowDraft)[])
        .map((field) => ({
          setting: settingByKey.get(WINDOW_KEYS[field]),
          value: windowDraft[field]
        }))
        .filter(
          ({ setting, value }) =>
            setting && String(setting.value) !== String(value)
        )
        .map(({ setting, value }) => ({ id: setting!.id, value }))

      if (changed.length) {
        try {
          const payload: ICondoDeviceSettingsPayload = {
            serialNumber,
            settings: changed
          }

          await putSettings(payload)
          await refetchSettings()

          toast.success('Câmeras e parâmetros salvos')
        } catch {
          toast.error(
            'Câmeras salvas, mas os parâmetros da janela não foram gravados'
          )
        }
      } else {
        toast.success('Câmeras salvas')
      }
    }

    setSaving(false)
    await load()
  }

  const headerContent = (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={addCamera}
        disabled={saving || drafts.length >= VIDEO_CAMERAS_MAX}
        className="cursor-pointer rounded-lg border px-3 py-1 text-xs disabled:opacity-40"
        style={{ color: theme.text.secondary }}
      >
        Adicionar câmera
      </button>
      <button
        type="button"
        onClick={handleSave}
        disabled={saving || loading}
        className="cursor-pointer rounded-lg border px-3 py-1 text-xs font-semibold disabled:opacity-40"
      >
        {saving ? 'Salvando…' : 'Salvar'}
      </button>
    </div>
  )

  return (
    <CommandPanel
      title="Vídeo da Entrega"
      loading={loading}
      onAction={() => void load()}
      headerContent={headerContent}
    >
      <div className="flex w-full flex-col gap-4">
        <div className="text-sm" style={{ color: theme.text.secondary }}>
          {enabled
            ? `Gravação ligada · ${storage.sessions} sessão(ões) guardadas, ${humanBytes(storage.bytes)}`
            : 'Gravação desligada no aparelho (DELIVERY_VIDEO_ENABLED)'}
        </div>

        {drafts.length === 0 && !loading && (
          <div className="text-sm" style={{ color: theme.text.secondary }}>
            Nenhuma câmera cadastrada.
          </div>
        )}

        {drafts.map((draft) => (
          <CameraRow
            key={draft.position}
            draft={draft}
            diagnostics={diagnosticsOf(draft.position)}
            disabled={saving}
            testing={testing === draft.position}
            onChange={(patch) => updateCamera(draft.position, patch)}
            onRemove={() => removeCamera(draft.position)}
            onTest={() => void testCamera(draft.position)}
          />
        ))}

        {windowDraft && (
          <WindowParams
            draft={windowDraft}
            disabled={saving}
            onChange={(patch) =>
              setWindowDraft((current) =>
                current ? { ...current, ...patch } : current
              )
            }
          />
        )}
      </div>
    </CommandPanel>
  )
}

/** Extrai da resposta só o que a tela edita. */
const pickWindow = (settings?: IVideoCamerasSettings): WindowDraft => ({
  preRollSeconds: settings?.preRollSeconds ?? 20,
  postRollSeconds: settings?.postRollSeconds ?? 15,
  maxSeconds: settings?.maxSeconds ?? 300,
  dirMaxMb: settings?.dirMaxMb ?? 1024
})

export { VideoCameras }
