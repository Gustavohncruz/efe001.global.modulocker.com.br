import { useCallback, useEffect, useRef, useState } from 'react'
import { EmulatorChannel, type IEmulatorAccess } from '../../types'
import {
  CAMERA_FRAMES_PER_SECOND,
  CAMERA_HEIGHT,
  CAMERA_MAX_QUEUED_BYTES,
  CAMERA_WIDTH,
  cameraFrame,
  emulatorChannelUrl,
  frameChunks
} from './helpers'

const RECONNECT_MS = 1000
const MS_PER_SECOND = 1000
const WS_PROTOCOLS = ['binary']

export const CameraState = {
  off: 'off',
  sending: 'sending',
  reconnecting: 'reconnecting',
  unavailable: 'unavailable'
} as const

export type CameraState = (typeof CameraState)[keyof typeof CameraState]

/**
 * @param requestAccess pede à API um bilhete novo para abrir o canal
 * @returns estado da câmera, o `start` do botão e a ref do `<video>` de prévia
 */
export const useEmulatorCamera = (
  requestAccess: () => Promise<IEmulatorAccess>
) => {
  const [state, setState] = useState<CameraState>(CameraState.off)
  const videoRef = useRef<HTMLVideoElement>(null)
  const accessRef = useRef(requestAccess)
  const session = useRef<{
    active: boolean
    socket?: WebSocket
    stream?: MediaStream
    interval?: ReturnType<typeof setInterval>
    retry?: ReturnType<typeof setTimeout>
  }>({ active: false })

  useEffect(() => {
    accessRef.current = requestAccess
  }, [requestAccess])

  const connectRef = useRef<() => Promise<void>>(async () => {})

  useEffect(() => {
    connectRef.current = async () => {
      const current = session.current
      const retry = () => {
        if (!current.active) return
        setState(CameraState.reconnecting)
        current.retry = setTimeout(() => connectRef.current(), RECONNECT_MS)
      }

      try {
        const { ticket } = await accessRef.current()
        if (!current.active) return

        const socket = new WebSocket(
          emulatorChannelUrl(ticket, EmulatorChannel.camera),
          WS_PROTOCOLS
        )
        socket.binaryType = 'arraybuffer'
        socket.onopen = () => setState(CameraState.sending)
        socket.onclose = retry
        current.socket = socket
      } catch {
        retry()
      }
    }
  }, [])

  const start = useCallback(async () => {
    const video = videoRef.current
    if (!video || session.current.active) return

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: CAMERA_WIDTH, height: CAMERA_HEIGHT },
        audio: false
      })
      video.srcObject = stream
      await video.play()

      const canvas = document.createElement('canvas')
      canvas.width = CAMERA_WIDTH
      canvas.height = CAMERA_HEIGHT
      const context = canvas.getContext('2d', { willReadFrequently: true })

      const current = session.current
      current.active = true
      current.stream = stream
      current.interval = setInterval(() => {
        const socket = current.socket
        if (
          !context ||
          !socket ||
          socket.readyState !== WebSocket.OPEN ||
          socket.bufferedAmount > CAMERA_MAX_QUEUED_BYTES
        )
          return

        context.drawImage(video, 0, 0, CAMERA_WIDTH, CAMERA_HEIGHT)
        const { data } = context.getImageData(0, 0, CAMERA_WIDTH, CAMERA_HEIGHT)
        frameChunks(cameraFrame(data, CAMERA_WIDTH, CAMERA_HEIGHT)).forEach(
          (chunk) => socket.send(chunk)
        )
      }, MS_PER_SECOND / CAMERA_FRAMES_PER_SECOND)

      setState(CameraState.reconnecting)
      connectRef.current()
    } catch {
      setState(CameraState.unavailable)
    }
  }, [])

  useEffect(() => {
    const current = session.current

    return () => {
      current.active = false
      clearInterval(current.interval)
      clearTimeout(current.retry)
      current.socket?.close()
      current.stream?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  return { state, start, videoRef }
}
