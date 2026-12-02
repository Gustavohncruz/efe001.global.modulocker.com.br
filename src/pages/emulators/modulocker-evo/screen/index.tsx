import { useEffect, useRef, useState } from 'react'
import type RFB from '@novnc/novnc'
import { Button } from '@/components/form'
import { StatusBadge, type StatTone } from '@/components/common'
import {
  EmulatorChannel,
  emulatorHasCamera,
  type IEmulatorInstance
} from '../../types'
import { useServicesEmulatorAccess } from '../services'
import { emulatorChannelUrl } from './helpers'
import { CameraState, useEmulatorCamera } from './use-emulator-camera'

const RECONNECT_MS = 2000
const WS_PROTOCOLS = ['binary']

const ScreenState = {
  connecting: 'connecting',
  connected: 'connected',
  reconnecting: 'reconnecting',
  failed: 'failed'
} as const

type ScreenState = (typeof ScreenState)[keyof typeof ScreenState]

const SCREEN_BADGE: Record<ScreenState, { label: string; tone: StatTone }> = {
  [ScreenState.connecting]: { label: 'Conectando…', tone: 'default' },
  [ScreenState.connected]: { label: 'Conectado', tone: 'success' },
  [ScreenState.reconnecting]: { label: 'Reconectando…', tone: 'warning' },
  [ScreenState.failed]: { label: 'Não foi possível abrir a tela', tone: 'error' }
}

const CAMERA_BADGE: Record<CameraState, { label: string; tone: StatTone }> = {
  [CameraState.off]: { label: 'Câmera desligada', tone: 'default' },
  [CameraState.sending]: { label: 'Câmera enviando ao app', tone: 'success' },
  [CameraState.reconnecting]: { label: 'Conectando a câmera…', tone: 'warning' },
  [CameraState.unavailable]: { label: 'Câmera indisponível', tone: 'error' }
}

interface EmulatorScreenProps {
  instance: IEmulatorInstance
}

/**
 * @param instance instância cuja tela é desenhada e que recebe a câmera
 */
const EmulatorScreen = ({ instance }: EmulatorScreenProps) => {
  const targetRef = useRef<HTMLDivElement>(null)
  const [screenState, setScreenState] = useState<ScreenState>(
    ScreenState.connecting
  )
  const [attempt, setAttempt] = useState(0)

  const { requestAccess } = useServicesEmulatorAccess(instance.id)
  const accessRef = useRef(requestAccess)
  useEffect(() => {
    accessRef.current = requestAccess
  }, [requestAccess])

  const camera = useEmulatorCamera(requestAccess)

  useEffect(() => {
    let active = true
    let rfb: RFB | undefined
    let retry: ReturnType<typeof setTimeout> | undefined

    const connect = async () => {
      try {
        const [{ default: Rfb }, { ticket }] = await Promise.all([
          import('@novnc/novnc'),
          accessRef.current()
        ])
        if (!active || !targetRef.current) return

        rfb = new Rfb(
          targetRef.current,
          emulatorChannelUrl(ticket, EmulatorChannel.screen),
          { wsProtocols: WS_PROTOCOLS }
        )
        rfb.scaleViewport = true
        rfb.addEventListener('connect', () => {
          if (active) setScreenState(ScreenState.connected)
        })
        rfb.addEventListener('disconnect', () => {
          if (!active) return
          setScreenState(ScreenState.reconnecting)
          retry = setTimeout(connect, RECONNECT_MS)
        })
      } catch {
        if (active) setScreenState(ScreenState.failed)
      }
    }

    connect()

    return () => {
      active = false
      clearTimeout(retry)
      rfb?.disconnect()
    }
  }, [attempt])

  const screenBadge = SCREEN_BADGE[screenState]
  const cameraBadge = CAMERA_BADGE[camera.state]
  const hasCamera = emulatorHasCamera(instance.kind)

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge dot tone={screenBadge.tone}>
          {screenBadge.label}
        </StatusBadge>

        {screenState === ScreenState.failed && (
          <Button
            label="Tentar de novo"
            variant="outline"
            onClick={() => {
              setScreenState(ScreenState.connecting)
              setAttempt((value) => value + 1)
            }}
          />
        )}

        {hasCamera && (
          <div className="ml-auto flex items-center gap-3">
            <StatusBadge dot tone={cameraBadge.tone}>
              {cameraBadge.label}
            </StatusBadge>

            {camera.state === CameraState.off && (
              <Button label="Ligar câmera" onClick={camera.start} />
            )}

            <video
              ref={camera.videoRef}
              muted
              playsInline
              aria-label="Imagem da câmera enviada ao app"
              className="h-[54px] w-[72px] rounded bg-black object-cover"
            />
          </div>
        )}
      </div>

      <div
        ref={targetRef}
        data-testid="emulator-screen"
        className="min-h-0 flex-1 overflow-hidden rounded bg-black"
      />
    </div>
  )
}

export { EmulatorScreen }
