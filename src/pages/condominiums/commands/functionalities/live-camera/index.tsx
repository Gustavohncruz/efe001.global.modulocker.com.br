import { useCallback, useEffect, useRef, useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { Select, Switch } from '@/components/form'
import { useTheme } from '@/theme'
import {
  usePostVideoCamerasRead,
  useWatchControl
} from '@/services/condominiums'
import type { IVideoCamera, IWatchView } from '../../types'
import { LivePlayer } from './live-player'
import {
  WATCH_DEFAULT_DURATION_S,
  WATCH_DURATIONS_S,
  durationLabel,
  remainingLabel
} from './helpers'

/** Intervalo do relógio da contagem regressiva. */
const CLOCK_TICK_MS = 1000

/**
 * Câmera ao vivo (Watch): o aparelho publica o vídeo de uma câmera IP no relay
 * de mídia e a tela o toca. Nada é gravado. A transmissão desliga no switch, ao
 * fechar a tela ou trocar de aparelho/câmera — e, se nada disso acontecer, o
 * próprio aparelho desliga quando o prazo vence.
 *
 * Só as câmeras que o aparelho tem cadastradas aparecem, e ele só aceita as que
 * o gravador mantém abertas.
 */
const LiveCamera: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const { theme } = useTheme()

  const { mutate: readCameras, isLoading: camerasLoading } =
    usePostVideoCamerasRead()
  const { start, stop, isLoading: controlLoading } = useWatchControl()

  const [cameras, setCameras] = useState<IVideoCamera[]>([])
  const [position, setPosition] = useState('')
  const [durationS, setDurationS] = useState(String(WATCH_DEFAULT_DURATION_S))
  const [watch, setWatch] = useState<IWatchView | null>(null)
  const [now, setNow] = useState(() => Date.now())

  // Sessão ligada, para o desligamento na desmontagem ver o valor atual.
  const activeRef = useRef<{ serialNumber: string; position: number } | null>(
    null
  )

  const turnOff = useCallback(async () => {
    const active = activeRef.current
    activeRef.current = null
    setWatch(null)
    if (active) await stop(active.serialNumber, active.position)
  }, [stop])

  useEffect(() => {
    if (!serialNumber) return

    readCameras({ serialNumber })
      .then((result) => {
        const list = result?.response?.cameras ?? []
        setCameras(list)
        setPosition(list.length > 0 ? String(list[0].position) : '')
      })
      .catch(() => toast.error('Falha ao ler as câmeras do aparelho'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialNumber])

  // Trocar de aparelho ou fechar a tela desliga a transmissão.
  useEffect(() => {
    return () => {
      void turnOff()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialNumber])

  // Contagem regressiva; no fim do prazo o aparelho já desligou sozinho.
  useEffect(() => {
    if (!watch) return
    const timer = setInterval(() => {
      const current = Date.now()
      setNow(current)
      if (current >= watch.expiresAt) {
        activeRef.current = null
        setWatch(null)
      }
    }, CLOCK_TICK_MS)
    return () => clearInterval(timer)
  }, [watch])

  const turnOn = async () => {
    const camera = Number(position)
    if (!serialNumber || !camera) return

    try {
      const result = await start(serialNumber, camera, Number(durationS))

      if (result?.code !== 'Ok' || !result.watch) {
        toast.error(
          result?.error?.message ?? 'O aparelho não ligou a câmera ao vivo'
        )
        return
      }

      activeRef.current = { serialNumber, position: camera }
      setNow(Date.now())
      setWatch(result.watch)
    } catch {
      toast.error('Falha ao ligar a câmera ao vivo')
    }
  }

  const handleToggle = () => (watch ? void turnOff() : void turnOn())

  const handleCamera = (value: string) => {
    if (watch) void turnOff()
    setPosition(value)
  }

  const cameraOptions = cameras.map((camera) => ({
    value: String(camera.position),
    label: `Câmera ${camera.position}${camera.name ? ` — ${camera.name}` : ''}`,
    description: camera.enabled ? camera.host : 'desabilitada no aparelho'
  }))

  const durationOptions = WATCH_DURATIONS_S.map((seconds) => ({
    value: String(seconds),
    label: durationLabel(seconds)
  }))

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[220px] flex-1">
          <Select
            label="Câmera"
            options={cameraOptions}
            value={position}
            onChange={handleCamera}
            loading={camerasLoading}
            disabled={!serialNumber || cameras.length === 0}
            placeholder={
              cameras.length === 0 ? 'Nenhuma câmera cadastrada' : 'Selecione'
            }
          />
        </div>
        <div className="w-[140px]">
          <Select
            label="Desligar após"
            options={durationOptions}
            value={durationS}
            onChange={setDurationS}
            disabled={!!watch}
          />
        </div>
        <Switch
          label={watch ? 'Transmissão ligada' : 'Transmissão desligada'}
          checked={!!watch}
          onCheck={handleToggle}
          disabled={!serialNumber || !position || controlLoading}
        />
        {watch && (
          <span
            className="text-[13px] tabular-nums"
            style={{ color: theme.text.secondary }}
          >
            desliga em {remainingLabel(watch.expiresAt, now)}
          </span>
        )}
      </div>

      <div className="min-h-0 flex-1">
        <LivePlayer watch={watch} />
      </div>
    </div>
  )
}

export { LiveCamera }
